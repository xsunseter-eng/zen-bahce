// Builds the public demo from the sample garden, in both languages: npm run demo -- --url https://user.github.io/repo
// Works in a throwaway folder (.demo) and never reads your own garden.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { depo } from "../src/depo.mjs";

const KOD = path.join(import.meta.dirname, ".."), CALISMA = path.join(KOD, ".demo"), u = process.argv.indexOf("--url"), adres = (u > 0 ? process.argv[u + 1] : "http://127.0.0.1:8080").replace(/\/+$/, "");
const REPO = "https://github.com/xsunseter-eng/zen-bahce", DILLER = {
  en: { yol: "", yazi: "how-this-garden-was-made", menu: "How it was made", alt: "This garden was designed with sentences.", baglantilar: [{ ad: "GitHub", url: REPO }, { ad: "Türkçe", url: `${adres}/tr/` }] },
  tr: { yol: "/tr", yazi: "bu-bahce-nasil-yapildi", menu: "Nasıl yapıldı?", alt: "Bu bahçe cümlelerle tasarlandı.", baglantilar: [{ ad: "GitHub", url: `${REPO}/blob/main/README.tr.md` }, { ad: "English", url: `${adres}/` }] } };
fs.rmSync(CALISMA, { recursive: true, force: true });
for (const [dil, x] of Object.entries(DILLER)) {
  const kok = path.join(CALISMA, dil), ek = dil === "en" ? "" : dil, env = { ...process.env, BAHCE_KOK: kok, BAHCE_DIL: dil }, calis = (a) => { if (spawnSync(process.execPath, a, { env, stdio: "inherit" }).status) process.exit(1); };
  fs.mkdirSync(kok, { recursive: true }); calis([path.join(KOD, "araclar/ornek.mjs")]);
  // Two desk pictures; the size in the name keeps the page from jumping.
  let metin = fs.readFileSync(path.join(KOD, "ornek/demo", ek, `${x.yazi}.md`), "utf8");
  for (const [yer, kaynak] of [["desk-candidate", "m-aday2"], ["desk-proposal", "m-oneri1"]]) metin = metin.replace(new RegExp(`${yer}-[A-Z]+\\d`), () => { const f = path.join(KOD, "belgeler/gorsel", ek, `${kaynak}.jpg`), [en, boy] = jpegBoyu(fs.readFileSync(f)), ad = `${yer}-${en}x${boy}.jpg`; fs.copyFileSync(f, path.join(kok, "icerik/medya", ad)); return ad; });
  fs.writeFileSync(path.join(kok, "icerik/yazilar", `${x.yazi}.md`), metin); depo(kok).yayinla(x.yazi);
  const f = path.join(kok, "icerik/kod/site/site.json"), s = JSON.parse(fs.readFileSync(f, "utf8")); s.bolumler.push({ ad: x.menu, yol: `/${x.yazi}` }); s.baglantilar = x.baglantilar; s.adres = adres + x.yol; s.altbaslik = x.alt; fs.writeFileSync(f, JSON.stringify(s, null, 2));
  calis([path.join(KOD, "araclar/disa-aktar.mjs"), "--out", path.join(CALISMA, "site", ek)]);
}
/** Width and height from a JPEG's frame header. */
function jpegBoyu(b) { for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i] === 0xff && b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; throw new Error("JPEG?"); }
