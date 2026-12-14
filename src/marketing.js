export const preferenceName = "inunde_cookies_v1";
const expiry = 180 * 86400;

export function readPreference(cookies) {
  const entry = cookies
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(preferenceName + "="));
  const value = entry?.slice(preferenceName.length + 1);
  return value === "marketing" || value === "essential" ? value : null;
}

export function savePreference(value) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    preferenceName +
    "=" +
    value +
    "; Path=/; Max-Age=" +
    expiry +
    "; SameSite=Lax" +
    secure;
  if (value === "essential") {
    for (const name of ["_fbp", "_fbc"]) {
      for (const scope of [
        "",
        "; Domain=" + location.hostname,
        ...(location.hostname.endsWith(".inunde.app")
          ? ["; Domain=inunde.app"]
          : []),
      ]) {
        document.cookie =
          name + "=; Path=/; Max-Age=0; SameSite=Lax" + scope + secure;
      }
    }
  }
}

export function canMeasure({ consent, id, host, protocol, production }) {
  return (
    consent === "marketing" &&
    production &&
    protocol === "https:" &&
    ["inunde.app", "www.inunde.app"].includes(host) &&
    /^[0-9]{5,24}$/.test(id ?? "")
  );
}

let active = false;
export function startPixel(win, doc, id, production) {
  if (
    active ||
    !canMeasure({
      consent: readPreference(doc.cookie),
      id,
      host: win.location.hostname,
      protocol: win.location.protocol,
      production,
    })
  )
    return;
  const fbq = function (...args) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  win.fbq = win._fbq = fbq;
  active = true;
  fbq("consent", "grant");
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  fbq("track", "PageView");
  const script = doc.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  script.referrerPolicy = "strict-origin";
  doc.head.appendChild(script);
}

// Recarregar remove também o código de terceiros já em memória.
export function stopPixel() {
  if (!active) return;
  active = false;
  window.fbq?.("consent", "revoke");
  window.location.reload();
}
