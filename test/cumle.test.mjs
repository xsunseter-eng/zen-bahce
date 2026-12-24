// Every sentence of the demo page must still fit the seed garden, in both languages: workshop → check → candidate → accept.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import cumleler from "../ornek/demo/cumleler.mjs";
import { cumleUygula, yamala } from "../araclar/demo.mjs";

const KOD = path.join(import.meta.dirname, "..");
for (const dil of ["en", "tr"]) test(`demo sentences compile (${dil})`, async (t) => {
  const kok = fs.mkdtempSync(path.join(os.tmpdir(), "zen-cumle-")); t.after(() => fs.rmSync(kok, { recursive: true, force: true }));
  const sablon = path.join(kok, "sablon"); fs.mkdirSync(sablon); execFileSync(process.execPath, [path.join(KOD, "araclar/ornek.mjs")], { env: { ...process.env, BAHCE_KOK: sablon, BAHCE_DIL: dil } });
  await Promise.all(cumleler.map(async (c) => {
    const k = path.join(kok, c.id); fs.cpSync(sablon, k, { recursive: true }); await cumleUygula(k, dil, c);
    const tarif = fs.readFileSync(path.join(k, "icerik/tarifler", c.hedef === "site" ? "site.md" : "ana.md"), "utf8");
    for (const [eski, yeni] of c[dil].tarif) { assert.ok(tarif.includes(yeni), c.id); assert.ok(!tarif.includes(eski), c.id); }
  }));
});
test("a patch that does not fit is refused", (t) => {
  const k = fs.mkdtempSync(path.join(os.tmpdir(), "zen-yama-")); t.after(() => fs.rmSync(k, { recursive: true, force: true })); fs.writeFileSync(path.join(k, "a.css"), "x\ny\n");
  const y = (s) => `--- a.css\n+++ a.css\n@@ -1 +1 @@\n${s}`;
  assert.throws(() => yamala(k, y("-z\n+q\n")), /does not fit/); yamala(k, y(" x\n-y\n+$&\n")); assert.equal(fs.readFileSync(path.join(k, "a.css"), "utf8"), "x\n$&\n");
});
