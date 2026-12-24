// Builds the public demo from the sample garden, in both languages: npm run demo -- --url https://user.github.io/repo
// Works in a throwaway folder (.demo) and never reads your own garden.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { depo } from "../src/depo.mjs";
import { tasarim } from "../src/tasarim.mjs";
import { denemeUret } from "../src/sayfalar.mjs";
import cumleler from "../ornek/demo/cumleler.mjs";

const KOD = path.join(import.meta.dirname, ".."), DEMO = path.join(KOD, "ornek/demo"), CALISMA = path.join(KOD, ".demo"), u = process.argv.indexOf("--url"), adres = (u > 0 ? process.argv[u + 1] : "http://127.0.0.1:8080").replace(/\/+$/, "");
const REPO = "https://github.com/xsunseter-eng/zen-bahce", DILLER = {
  en: { yol: "", yazi: "how-this-garden-was-made", menu: "How it was made", alt: "This garden was designed with sentences.", baglantilar: [{ ad: "GitHub", url: REPO }, { ad: "Türkçe", url: `${adres}/tr/` }],
    dene: { slug: "change-a-sentence", ad: "Change a sentence", h1: "Change a sentence, and the garden changes", giris: "Pick a sentence. The posts and the engine stay the same; only the recipe changes, and the page code that follows from it.", once: "Before", sonra: "After", onceBaslik: "The garden as it was", sonraBaslik: "The garden after the sentence", ne: "What changed", tarif: "Recipe", kod: "Code", satir: (a, b) => `${a} lines added, ${b} removed`,
      nasil: `<b>Is this live?</b> No. Claude Code made these pages beforehand, following <a href="${REPO}/blob/main/AGENTS.md">this garden's own rules</a>: recipe, code, check, candidate. Nothing is generated while you click. In your own garden you write any sentence you like, your agent does the work, and you accept or reject the result. Another agent, or another day, will give a different pond.` } },
  tr: { yol: "/tr", yazi: "bu-bahce-nasil-yapildi", menu: "Nasıl yapıldı?", alt: "Bu bahçe cümlelerle tasarlandı.", baglantilar: [{ ad: "GitHub", url: `${REPO}/blob/main/README.tr.md` }, { ad: "English", url: `${adres}/` }],
    dene: { slug: "cumleyi-degistir", ad: "Cümleyi değiştir", h1: "Cümleyi değiştir, bahçe değişsin", giris: "Bir cümle seç. Yazılar ve motor aynı kalır; yalnız tarif ve ondan çıkan sayfa kodu değişir.", once: "Önce", sonra: "Sonra", onceBaslik: "Bahçenin eski hali", sonraBaslik: "Cümleden sonraki bahçe", ne: "Ne değişti?", tarif: "Tarif", kod: "Kod", satir: (a, b) => `${a} satır eklendi, ${b} satır çıktı`,
      nasil: `<b>Bu canlı mı?</b> Hayır. Bu sayfaları Claude Code önceden, <a href="${REPO}/blob/main/AGENTS.md">bahçenin kendi kurallarıyla</a> yaptı: tarif, kod, denetim, aday. Sen tıklarken hiçbir şey üretilmiyor. Kendi bahçende istediğin cümleyi yazarsın, işi ajanın yapar, sonucu sen kabul eder ya da reddedersin. Başka bir ajan ya da başka bir gün, başka bir gölet çizer.` } } };

const ISARET = { "&": "amp", "<": "lt", ">": "gt", '"': "quot", "{": "lbrace", "}": "rbrace", "#": "num" }, kac = (s) => s.replace(/[&<>"{}#]/g, (c) => `&${ISARET[c]};`); // braces: the page is a template; #: shown colours are text, not style
const oku = (f) => fs.readFileSync(f, "utf8"), yaz = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const kos = (a, env) => new Promise((c, x) => { const p = spawn(process.execPath, a, { env, stdio: ["ignore", "pipe", "pipe"] }); let o = "", h = ""; p.stdout.on("data", (b) => { o += b; }); p.stderr.on("data", (b) => { h += b; }); p.on("close", (k) => (k ? x(new Error(`${a.slice(1).join(" ")}: ${h || o}`)) : c(o))); });
/** Applies a unified diff by its text, not its line numbers. Every piece must fit exactly once. */
export function yamala(dizin, yama) {
  for (const b of yama.split(/^--- .*\n(?=\+\+\+ )/m).slice(1)) {
    const f = path.join(dizin, /^\+\+\+ (\S+)/.exec(b)[1]); let s = oku(f);
    for (const p of b.split(/^@@ .*\n/m).slice(1)) { const l = p.split("\n").slice(0, -1), taraf = (k) => l.filter((x) => x[0] !== k).map((x) => `${x.slice(1)}\n`).join(""), eski = taraf("+"); if (s.split(eski).length !== 2) throw new Error(`${f}: patch does not fit\n${eski}`); s = s.replace(eski, () => taraf("-")); }
    fs.writeFileSync(f, s);
  }
}
const yamaOku = (c, dil) => oku(path.join(DEMO, "cumleler", `${c.id}${c.ayri && dil === "tr" ? ".tr" : ""}.patch`));
/** The same road an agent takes: workshop → change → check → candidate → accept. */
export async function adaydanGecir(kok, dil, hedef, ozet, degistir) {
  const env = { ...process.env, BAHCE_KOK: kok, BAHCE_DIL: dil }, cli = (...a) => kos([path.join(KOD, "dist/bahce.mjs"), ...a], env);
  await cli("workshop", hedef); degistir(path.join(kok, "veri/atolye")); await cli("check", hedef);
  const id = /Candidate left: (\S+)/.exec(await cli("candidate", hedef, "--summary", ozet))[1], d = depo(kok), T = tasarim(d, (ust) => denemeUret(T, d)(ust)); T.kabul(id);
}
export const cumleUygula = (kok, dil, c) => adaydanGecir(kok, dil, c.hedef, c[dil].soz, (atolye) => {
  const f = path.join(atolye, "tarifler", c.hedef === "site" ? "site.md" : "ana.md"); let s = oku(f);
  for (const [a, b] of c[dil].tarif) { if (s.split(a).length !== 2) throw new Error(`${c.id} (${dil}): recipe sentence not found once: ${a}`); s = s.replace(a, () => b); }
  fs.writeFileSync(f, s); yamala(atolye, yamaOku(c, dil));
});
const kalin = (s) => kac(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
function cumleMadde(c, dil, t) {
  const yama = yamaOku(c, dil), say = (k) => yama.split("\n").filter((x) => x[0] === k && !/^(\+\+\+|---) /.test(x)).length;
  return `      <li><a class="cumle" data-id="${c.id}" href="/try/${c.id}/">“${kac(c[dil].soz)}”</a>
        <p class="olcu">${t.satir(say("+"), say("-"))}</p>
        <details><summary>${t.ne}</summary><h2>${t.tarif}</h2>${c[dil].tarif.map(([a, b]) => `<del>${kalin(a)}</del><ins>${kalin(b)}</ins>`).join("")}<h2>${t.kod}</h2><pre tabindex="0"><code>${kac(yama)}</code></pre></details></li>`;
}
/** Width and height from a JPEG's frame header. */
function jpegBoyu(b) { for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i] === 0xff && b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; throw new Error("JPEG?"); }

async function kur(dil) {
  const x = DILLER[dil], t = x.dene, kok = path.join(CALISMA, dil), ek = dil === "en" ? "" : dil, cikti = path.join(CALISMA, "site", ek), env = { ...process.env, BAHCE_KOK: kok, BAHCE_DIL: dil };
  fs.mkdirSync(kok, { recursive: true }); await kos([path.join(KOD, "araclar/ornek.mjs")], env);
  // Two desk pictures; the size in the name keeps the page from jumping.
  let metin = oku(path.join(DEMO, ek, `${x.yazi}.md`));
  for (const [yer, kaynak] of [["desk-candidate", "m-aday2"], ["desk-proposal", "m-oneri1"]]) metin = metin.replace(new RegExp(`${yer}-[A-Z]+\\d`), () => { const f = path.join(KOD, "belgeler/gorsel", ek, `${kaynak}.jpg`), [en, boy] = jpegBoyu(fs.readFileSync(f)), ad = `${yer}-${en}x${boy}.jpg`; fs.copyFileSync(f, path.join(kok, "icerik/medya", ad)); return ad; });
  yaz(path.join(kok, "icerik/yazilar", `${x.yazi}.md`), metin); depo(kok).yayinla(x.yazi);
  await adaydanGecir(kok, dil, `page:${t.slug}`, t.ad, (a) => {
    yaz(path.join(a, "tarifler/sayfalar", `${t.slug}.md`), oku(path.join(DEMO, "sayfa", `${dil}.md`))); const k = path.join(a, "kod/sayfalar", t.slug);
    yaz(path.join(k, "sayfa.html"), oku(path.join(DEMO, "sayfa/sayfa.html")).replace(/\[\[(\w+)\]\]/g, (_x, ad) => (ad === "cumleler" ? cumleler.map((c) => cumleMadde(c, dil, t)).join("\n") : t[ad])));
    for (const f of ["sayfa.css", "sayfa.js"]) yaz(path.join(k, f), oku(path.join(DEMO, "sayfa", f)));
  });
  const kopya = path.join(CALISMA, "kopya", dil); fs.cpSync(kok, kopya, { recursive: true });
  const ayarla = (k) => { const f = path.join(k, "icerik/kod/site/site.json"), s = JSON.parse(oku(f)); s.bolumler.push({ ad: t.ad, yol: `/${t.slug}` }, { ad: x.menu, yol: `/${x.yazi}` }); s.baglantilar = x.baglantilar; s.adres = adres + x.yol; s.altbaslik = x.alt; yaz(f, JSON.stringify(s, null, 2)); };
  const disa = (k, nereye) => kos([path.join(KOD, "araclar/disa-aktar.mjs"), "--out", nereye], { ...env, BAHCE_KOK: k });
  ayarla(kok); const denemeler = Promise.all(cumleler.map(async (c) => {
    const k = path.join(CALISMA, "dene", dil, c.id), s = path.join(k, "site"); fs.cpSync(kopya, k, { recursive: true }); await cumleUygula(k, dil, c); ayarla(k); await disa(k, s); return [c.id, s];
  }));
  console.log((await disa(kok, cikti)).split("\n")[0]);
  // Only the home page and its code differ; everything else is shared with the main garden.
  const taban = new URL(adres + x.yol).pathname.replace(/\/$/, "");
  for (const [id, s] of await denemeler) {
    const k = path.join(cikti, "try", id); for (const b of ["ana", "site"]) fs.cpSync(path.join(s, "kod", b), path.join(k, "kod", b), { recursive: true });
    yaz(path.join(k, "index.html"), oku(path.join(s, "index.html")).replaceAll(`"${taban}/kod/`, `"${taban}/try/${id}/kod/`).replace(/<head[^>]*>/, (m) => `${m}<base target="_top">`));
  }
}
if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  fs.rmSync(CALISMA, { recursive: true, force: true });
  await kur("en"); await kur("tr"); // the Turkish one lives inside the English folder, which export empties first
  console.log(`${cumleler.length} sentences in each language: ${path.join(CALISMA, "site")}`);
}
