// Örnek bahçeyi kurar: altı yayımlanmış yazı, notlu bir taslak, üç figür. Var olan hiçbir dosyanın üstüne yazmaz.
import fs from "node:fs";
import path from "node:path";
import { depo } from "../src/depo.mjs";
import { tasarim } from "../src/tasarim.mjs";

const kok = path.resolve(process.env.BAHCE_KOK || path.join(import.meta.dirname, "..")), d = depo(kok), kaynak = path.join(import.meta.dirname, "../ornek");
const T = tasarim(d); T.tohumla(path.join(import.meta.dirname, "../tohum"));
const varolan = new Set(d.taslaklar().map((z) => z.slug));
const figurVardi = new Set(fs.readdirSync(d.D.figur));
for (const k of ["medya", "figurler", "tarifler", "yazilar"]) fs.cpSync(path.join(kaynak, k), path.join(kok, "icerik", k), { recursive: true, force: false });
const yeniFigur = fs.readdirSync(path.join(kaynak, "figurler")).filter((f) => !figurVardi.has(f)); for (const f of yeniFigur) T.kilitle(`figur:${f}`);
let n = 0;
for (const f of fs.readdirSync(path.join(kaynak, "yazilar"))) {
  const slug = f.slice(0, -3); if (varolan.has(slug)) continue;
  n++; if (!d.yazi(slug).govde.includes("%%")) d.yayinla(slug);
}
console.log(n ? `${n} örnek yazı eklendi. Sunucu açıksa yeniden başlat.` : "Örnek yazılar zaten yerinde.");
