import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { services, partners, stores } from "../src/content.js";
const asset = (path) => new URL("../public/" + path, import.meta.url);

test("O percurso tem quatro serviços, cada um com ilustração, ícone e fotografia", async () => {
  assert.deepEqual(
    services.map((s) => s.name),
    ["iComida", "iEntrega", "iLoja", "iEvento"],
  );
  await Promise.all(
    services.flatMap((s) => [
      access(asset("cidade/" + s.scene + ".webp")),
      access(asset("servicos/" + s.name + ".png")),
      access(asset("servicos/" + s.image + ".webp")),
    ]),
  );
});

test("A faixa tem 12 logótipos locais diferentes", async () => {
  assert.equal(new Set(partners.map(([file]) => file)).size, 12);
  await Promise.all(
    partners.map(([file]) => access(asset("parceiros/" + file + ".png"))),
  );
});

test("Cada botão de descarga corresponde ao destino do QR verificado", async () => {
  assert.deepEqual(
    stores.map((s) => s.url),
    [
      "https://play.google.com/store/apps/details?id=com.bigtechnologies.inunde",
      "https://apps.apple.com/gw/app/inunde/id6444089011",
    ],
  );
  await Promise.all(stores.map((s) => access(asset("qr/" + s.id + ".png"))));
});

test("A demonstração contém apenas a versão protegida do vídeo aprovado", async () => {
  const video = await readFile(asset("app/inunde.mp4"));
  // Rever a privacidade de cada nova gravação antes de actualizar este valor.
  assert.equal(
    createHash("sha256").update(video).digest("hex"),
    "2f117fb7953ef54df9f67640671dd451a141012ab1a9ee5633dc3500ad30cf80",
  );
});
