import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  canMeasure,
  preferenceName,
  readPreference,
  startPixel,
} from "../src/marketing.js";
import { handle } from "../cloudflare/entry.js";
import { contact, networks } from "../src/content.js";

test("Só há medição no domínio da INUNDE com ID e consentimento explícito", () => {
  const config = {
    id: "123456789",
    consent: "marketing",
    host: "inunde.app",
    production: true,
    protocol: "https:",
  };
  for (const diff of [
    { id: "" },
    { id: "undefined" },
    { id: "not-an-id" },
    { protocol: "http:" },
    { host: "127.0.0.1" },
    { host: "example.org" },
    { production: false },
    { consent: null },
    { consent: "essential" },
  ]) {
    assert.equal(canMeasure({ ...config, ...diff }), false);
  }
  assert.equal(canMeasure(config), true);
  assert.equal(
    readPreference("abc=1; " + preferenceName + "=marketing"),
    "marketing",
  );
  assert.equal(readPreference(preferenceName + "=true"), null);
  assert.equal(readPreference(preferenceName + "=essential"), "essential");
});

test("O Pixel só é carregado uma vez após aceitar e não regista vendas ou instalações", () => {
  const scripts = [];
  const doc = {
    cookie: "",
    createElement: () => ({}),
    head: { appendChild: (s) => scripts.push(s) },
  };
  const win = { location: new URL("https://inunde.app/") };
  const run = () => startPixel(win, doc, "123456789", true);
  run();
  doc.cookie = preferenceName + "=essential";
  run();
  assert.equal(scripts.length, 0);
  doc.cookie = preferenceName + "=marketing";
  run();
  run();
  assert.equal(scripts.length, 1);
  assert.equal(
    scripts[0].src,
    "https://connect.facebook.net/en_US/fbevents.js",
  );
  assert.deepEqual(
    win.fbq.queue.filter((c) => c[0] === "track"),
    [["track", "PageView"]],
  );
});

test("As páginas de informação são autónomas e não carregam o Pixel", async () => {
  for (const name of ["privacidade", "termos", "acessibilidade"]) {
    const html = await readFile(
      new URL("../dist/client/" + name + "/index.html", import.meta.url),
      "utf8",
    );
    assert.match(html, /<h1>/);
    assert.doesNotMatch(html, /fbevents|facebook\.com\/tr|<script/);
    assert.ok(html.includes("/#cookies"));
  }
  assert.equal(
    contact.whatsapp,
    "https://wa.me/" + contact.phone.replace("tel:+", ""),
  );
  assert.equal(Object.keys(networks).length, 5);
  for (const url of Object.values(networks))
    assert.equal(new URL(url).protocol, "https:");
});

const origin = "https://inunde.app";
const headers = { "CF-Connecting-IP": "192.0.2.12", "User-Agent": "Test" };
const env = {
  HOSTS: "inunde.app,www.inunde.app",
  TURNSTILE_SITE_KEY: "test_public_value",
  TURNSTILE_SECRET: "simulated",
  ACCESS_SIGNING_KEY: "a".repeat(32),
  ASSETS: { fetch: async () => new Response("INUNDE") },
  VISITS: { limit: async () => ({ success: true }) },
};
const burst = { ...env, VISITS: { limit: async () => ({ success: false }) } };
const challenge = () => new Request(origin + "/", { headers });
const submit = () =>
  new Request(origin + "/verificar-acesso", {
    method: "POST",
    headers: {
      ...headers,
      Origin: origin,
      "Content-Type": "application/x-www-form-urlencoded",
      "Content-Length": "25",
    },
    body: "cf-turnstile-response=abc",
  });
const valid = { success: true, hostname: "inunde.app", action: "inunde_home" };
const mock = async () => Response.json(valid);

test("Visitantes normais e recursos estáticos não recebem desafios", async () => {
  const normal = await handle(challenge(), env);
  assert.equal(await normal.text(), "INUNDE");
  assert.equal(normal.headers.get("set-cookie"), null);
  assert.match(
    normal.headers.get("Content-Security-Policy"),
    /frame-ancestors 'none'/,
  );
  for (const path of [
    "/privacidade/",
    "/acessibilidade/",
    "/termos/",
    "/app/inunde.mp4",
    "/inunde.png",
  ]) {
    assert.equal((await handle(new Request(origin + path), burst)).status, 200);
  }
});

test("Pedidos suspeitos são verificados, excepto robôs verificados", async () => {
  const req = challenge();
  req.cf = { botManagement: { score: 9 } };
  assert.equal((await handle(req, env)).status, 403);
  req.cf.botManagement.verifiedBot = true;
  assert.equal((await handle(req, burst)).status, 200);
  const screen = await handle(challenge(), burst);
  assert.match(await screen.text(), /cf-turnstile/);
  assert.equal(screen.status, 403);
  assert.equal(
    (await handle(challenge(), { ...burst, TURNSTILE_SECRET: "" })).status,
    503,
  );
});

test("A aprovação no servidor é temporária e exige assinatura válida", async () => {
  const ok = await handle(submit(), env, mock);
  assert.equal(ok.status, 303);
  const saved = ok.headers.get("Set-Cookie");
  assert.match(saved, /HttpOnly; SameSite=Lax; Secure; Max-Age=1800/);
  const req = challenge();
  req.headers.set("Cookie", saved.split(";")[0]);
  assert.equal((await handle(req, burst)).status, 200);
  req.headers.set("Cookie", saved.split(";")[0].replace(/.{5}$/, "12345"));
  assert.equal((await handle(req, burst)).status, 403);
});

test("Recusa token inválido, origem incorrecta, acção diferente e falha no serviço", async () => {
  for (const diff of [
    { success: false },
    { action: "outro" },
    { hostname: "example.org" },
  ]) {
    const invalid = await handle(submit(), env, async () =>
      Response.json({ ...valid, ...diff }),
    );
    assert.equal(invalid.status, 403);
    assert.equal(invalid.headers.get("set-cookie"), null);
  }
  const wrong = submit();
  wrong.headers.set("origin", "https://example.org");
  assert.equal((await handle(wrong, env, mock)).status, 403);
  const error = await handle(submit(), env, async () => {
    throw new Error("timeout");
  });
  assert.equal(error.status, 403);
});
