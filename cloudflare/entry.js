const cookie = "__Host-inunde_check";
const validSeconds = 1800;
const verificationPath = "/verificar-acesso";
const endpoint = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const action = "inunde_home";
const encoder = new TextEncoder();
const seconds = () => Math.floor(Date.now() / 1000);
const bytes = (text) => encoder.encode(text);

function secure(response, privatePage = false) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("X-Frame-Options", "DENY");
  headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'none'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "form-action 'self'",
      "script-src 'self' https://challenges.cloudflare.com https://connect.facebook.net",
      "frame-src https://challenges.cloudflare.com https://www.facebook.com",
      "connect-src 'self' https://www.facebook.com https://connect.facebook.net https://challenges.cloudflare.com",
      "img-src 'self' data: https://www.facebook.com https://www.facebook.net",
    ].join("; "),
  );
  if (privatePage) headers.set("Cache-Control", "private, no-store");
  return new Response(response.body, { status: response.status, headers });
}

function verificationScreen(siteKey, retry = false) {
  const enabled = /^[A-Za-z0-9_-]{10,100}$/.test(siteKey || "");
  const body =
    '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verificar acesso | INUNDE</title>' +
    (enabled
      ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>'
      : "") +
    "<style>body{background:#000;color:#fff;font:17px/1.5 system-ui;margin:0;padding:8vh 5%}main{max-width:460px;margin:auto}a{color:#74dfae}button{background:#44b57c;color:black;padding:14px 22px;border:0;border-radius:40px;font:inherit;font-weight:bold;cursor:pointer}p{color:#ddd}h1{line-height:1.1}form{margin:28px 0}button{margin-top:16px}</style></head><body><main>" +
    '<img alt="INUNDE" src="/inunde.png" width="125"><h1>Verificação de segurança</h1>' +
    (enabled
      ? "<p>" +
        (retry
          ? "Não foi possível validar o acesso. Repete a verificação."
          : "Detectámos vários acessos ou sinais de automatização. Conclui a verificação para entrar no site.") +
        "</p>" +
        '<form action="' +
        verificationPath +
        '" method="post"><div class="cf-turnstile" data-sitekey="' +
        siteKey +
        '" data-action="' +
        action +
        '" data-size="flexible" data-language="pt" data-theme="dark"></div><noscript>Para esta verificação, activa o JavaScript.</noscript><button>Continuar</button></form>'
      : '<p>Não foi possível verificar o acesso. Tenta novamente dentro de instantes.</p><a href="/">Tentar novamente</a>') +
    '<p>Precisas de ajuda? <a href="tel:+245956919090">+245 956 919 090</a></p><a href="/privacidade/">Privacidade</a> · <a href="/acessibilidade/">Acessibilidade</a></main></body></html>';
  return secure(
    new Response(body, {
      status: enabled ? 403 : 503,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }),
    true,
  );
}

async function signature(secret, value, encoded) {
  const key = await crypto.subtle.importKey(
    "raw",
    bytes(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  if (encoded) {
    const signature = Uint8Array.from(encoded.match(/../g), (hex) =>
      parseInt(hex, 16),
    );
    return crypto.subtle.verify("HMAC", key, signature, bytes(value));
  }
  const signed = await crypto.subtle.sign("HMAC", key, bytes(value));
  return Array.from(new Uint8Array(signed), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function fingerprint(request) {
  return (request.headers.get("User-Agent") || "").slice(0, 256);
}

async function cleared(request, url, env) {
  const stored = request.headers
    .get("Cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(cookie + "="));
  const match = stored
    ?.slice(cookie.length + 1)
    .match(/^([0-9]{10})\.([a-f0-9]{64})$/);
  if (
    !match ||
    Number(match[1]) <= seconds() ||
    Number(match[1]) > seconds() + validSeconds
  )
    return false;
  return signature(
    env.ACCESS_SIGNING_KEY,
    [url.hostname, match[1], fingerprint(request)].join("|"),
    match[2],
  );
}

function configured(env) {
  return !!(
    env.TURNSTILE_SITE_KEY &&
    env.TURNSTILE_SECRET &&
    env.ACCESS_SIGNING_KEY?.length >= 32
  );
}

async function confirm(request, env, url, verify) {
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (!configured(env)) return verificationScreen(null);
  if (
    request.headers.get("Origin") !== url.origin ||
    request.headers.get("Content-Type")?.split(";")[0] !==
      "application/x-www-form-urlencoded"
  )
    return new Response(null, { status: 403 });
  const length = Number(request.headers.get("Content-Length"));
  if (!length || length > 8192) return new Response(null, { status: 413 });
  const token = new URLSearchParams(await request.text()).get(
    "cf-turnstile-response",
  );
  if (!token || token.length > 2048)
    return verificationScreen(env.TURNSTILE_SITE_KEY, true);
  let result;
  try {
    const res = await verify(endpoint, {
      method: "POST",
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
      }),
      signal: AbortSignal.timeout(8500),
    });
    if (!res.ok) throw new Error("Siteverify");
    result = await res.json();
  } catch {
    return verificationScreen(env.TURNSTILE_SITE_KEY, true);
  }
  if (
    result?.success !== true ||
    result.hostname !== url.hostname ||
    result.action !== action
  )
    return verificationScreen(env.TURNSTILE_SITE_KEY, true);
  const until = seconds() + validSeconds;
  const signed = await signature(
    env.ACCESS_SIGNING_KEY,
    [url.hostname, until, fingerprint(request)].join("|"),
  );
  return secure(
    new Response(null, {
      status: 303,
      headers: {
        Location: "/",
        "Set-Cookie":
          cookie +
          "=" +
          until +
          "." +
          signed +
          "; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=" +
          validSeconds,
      },
    }),
    true,
  );
}

export async function handle(request, env, verify = fetch) {
  const url = new URL(request.url);
  if (
    !env.HOSTS?.split(",")
      .map((s) => s.trim())
      .includes(url.hostname)
  )
    return new Response(null, { status: 404 });
  if (url.pathname === verificationPath)
    return confirm(request, env, url, verify);
  if (!["GET", "HEAD"].includes(request.method))
    return new Response(null, { status: 405 });
  const path = url.pathname;
  if (path !== "/" && path !== "/index.html") {
    // Só há três páginas públicas além da página inicial. Nunca remeter um caminho desconhecido para a raiz.
    const asset = await env.ASSETS.fetch(request);
    return secure(asset);
  }
  const bot = request.cf?.botManagement;
  if (!bot?.verifiedBot && !request.cf?.verifiedBotCategory) {
    const score = bot?.score;
    const suspect = Number.isFinite(score) && score > 0 && score < 30;
    const ip = request.headers.get("CF-Connecting-IP");
    let rapid = false;
    if (ip && env.VISITS) {
      const key = await crypto.subtle.digest(
        "SHA-256",
        bytes(ip + "|" + fingerprint(request)),
      );
      const rate = await env.VISITS.limit({
        key: Array.from(new Uint8Array(key)).join("-"),
      });
      rapid = !rate.success;
    }
    if (rapid || suspect) {
      if (!configured(env)) return verificationScreen(null);
      if (!(await cleared(request, url, env)))
        return verificationScreen(env.TURNSTILE_SITE_KEY);
    }
  }
  return secure(await env.ASSETS.fetch(request), true);
}
export default {
  fetch(request, env) {
    return handle(request, env);
  },
};
