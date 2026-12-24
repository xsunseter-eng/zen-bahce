// Static export: starts the readers' garden on a private port, walks every link a reader can reach, writes plain files.
// Drafts and notes cannot leak, because that garden never knew them.
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { depo } from "../src/depo.mjs";
import { tasarim } from "../src/tasarim.mjs";
import { dilSec, _ } from "../src/dil.mjs";

const secenek = (ad) => { const i = process.argv.indexOf(`--${ad}`); return i > 0 ? process.argv[i + 1] : undefined; };
const dur = (m) => { console.error(m); process.exit(1); };
const KOD = path.join(import.meta.dirname, ".."), KOK = path.resolve(process.env.BAHCE_KOK || KOD), CIKTI = path.resolve(secenek("out") || path.join(KOK, "site")), IZ = ".zen-bahce-export";
const T = tasarim(depo(KOK)); T.tohumla(path.join(KOD, "tohum"), process.env.BAHCE_DIL); const site = T.site(); dilSec(site.dil);
const adres = (secenek("url") || site.adres || "").replace(/\/+$/, "");
if (adres && !/^https?:\/\/[^\s"'<>?#]+$/.test(adres)) dur(_`The address must start with http:// or https://`);
const taban = adres ? new URL(adres).pathname.replace(/\/$/, "") : "";
if (fs.existsSync(CIKTI) && (!fs.statSync(CIKTI).isDirectory() || (fs.readdirSync(CIKTI).length && !fs.existsSync(path.join(CIKTI, IZ))))) dur(_`${CIKTI} is not empty and was not made by this command. Pick another folder with --out.`);

const bosKapi = () => new Promise((c, x) => { const s = net.createServer().once("error", x).listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => c(port)); }); });
const O = await bosKapi(), M = await bosKapi(), KAYNAK = `http://127.0.0.1:${O}`;
const env = { ...process.env, BAHCE_KOK: KOK, BAHCE_BAGLAN: "127.0.0.1", BAHCE_OKUR: O, BAHCE_MASA: M }; delete env.BAHCE_MASA_HERKESE;
const sunucu = spawn(process.execPath, [path.join(KOD, "dist/server.mjs")], { env, stdio: ["ignore", "ignore", "inherit"] }); process.on("exit", () => sunucu.kill());
for (let i = 0; ; i++) try { await fetch(`${KAYNAK}/saglik`); break; } catch { if (i > 100 || sunucu.exitCode !== null) dur(_`The garden did not start`); await new Promise((r) => setTimeout(r, 100)); }

const OZNITELIK = /(\s(?:href|src|poster)=")(\/(?!\/)[^"]*)(")/g, VERI = /("(?:url|kapak)":")(\/(?!\/)[^"]*)(")/g, CSS_URL = /url\((["']?)(?!data:|https?:|#)([^"')]+)\1\)/g;
/** Path in its encoded form, the same however the link was written. */
const yalin = (u) => new URL(u.replace(/&amp;/g, "&"), KAYNAK).pathname, sayfaMi = (s) => s?.tip.startsWith("text/html");
const bulunan = new Map(), kirik = new Map(), sira = [["/", "/"], ["/feed.xml", "/"], ["/feed.json", "/"]];
const ekle = (u, nereden) => { try { sira.push([yalin(u), nereden]); } catch { kirik.set(u, nereden); } };
/** Keeps an answer and queues everything it points to. */
const al = async (p, r) => {
  const s = { tip: r.headers.get("content-type"), csp: r.headers.get("content-security-policy") ?? "", govde: Buffer.from(await r.arrayBuffer()) }; bulunan.set(p, s);
  if (sayfaMi(s)) { const h = s.govde.toString(); for (const k of [OZNITELIK, VERI]) for (const m of h.matchAll(k)) ekle(m[2], p); }
  else if (s.tip.startsWith("text/css")) for (const m of s.govde.toString().matchAll(CSS_URL)) ekle(new URL(m[2], KAYNAK + p).pathname, p);
};
await al("/404.html", await fetch(`${KAYNAK}/--`));
while (sira.length) {
  const [p, nereden] = sira.shift(); if (bulunan.has(p) || kirik.has(p)) continue;
  const r = await fetch(KAYNAK + p, { redirect: "manual" });
  if (r.status === 301) { const h = r.headers.get("location"); bulunan.set(p, { git: yalin(h) }); ekle(h, nereden); continue; }
  if (r.status !== 200) { await r.arrayBuffer(); kirik.set(p, nereden); continue; }
  await al(p, r);
}
sunucu.kill();

/** /post → <base>/post/ ; files keep their name. Query and #part stay. */
const tasi = (u) => { let p; try { p = yalin(u); } catch { return u; } const s = bulunan.get(p), k = s?.git ? bulunan.get(s.git) : s, [yol, ek = ""] = u.split(/(?=[?#])([\s\S]*)/); return taban + (sayfaMi(k) && !yol.endsWith("/") ? `${yol}/` : yol) + ek; };
const kaynaklar = [KAYNAK, ...(site.adres && site.adres.replace(/\/$/, "") !== adres ? [site.adres.replace(/\/$/, "")] : [])], adresle = (s) => kaynaklar.reduce((a, k) => a.replaceAll(k, adres), s);
fs.rmSync(CIKTI, { recursive: true, force: true }); fs.mkdirSync(CIKTI, { recursive: true }); fs.writeFileSync(path.join(CIKTI, IZ), ""); fs.writeFileSync(path.join(CIKTI, ".nojekyll"), "");
let sayfa = 0, bayt = 0;
for (const [p, s] of bulunan) {
  if (s.git) continue; let g = s.govde;
  if (sayfaMi(s)) {
    // No server, no headers: the same content policy travels inside the page. The figure frame keeps its own sandbox attribute.
    const csp = s.csp.replace(/sandbox [^;]*;\s*/, "").replaceAll(`http://127.0.0.1:${O} https://127.0.0.1:${O}`, `'self'${adres ? ` ${new URL(adres).origin}` : ""}`);
    g = adresle(g.toString().replace(OZNITELIK, (_x, a, u, b) => a + tasi(u) + b).replace(VERI, (_x, a, u, b) => a + tasi(u) + b)).replace(/<head[^>]*>/i, (m) => (csp ? `${m}<meta http-equiv="Content-Security-Policy" content="${csp.replace(/"/g, "&quot;")}">` : m)); if (!p.startsWith("/figur/")) sayfa++;
  } else if (s.tip.startsWith("text/css")) g = g.toString().replace(CSS_URL, (m, t, u) => (u.startsWith("/") ? `url(${t}${taban}${u}${t})` : m));
  else if (/atom|feed/.test(s.tip)) g = adresle(g.toString());
  let ad; try { ad = p.split("/").map((x) => decodeURIComponent(x).replaceAll("/", "%2F")).join("/"); } catch { ad = p; }
  const f = path.join(CIKTI, ad, sayfaMi(s) && p !== "/404.html" ? "index.html" : ""); if (!f.startsWith(CIKTI + path.sep)) continue;
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, g); bayt += Buffer.byteLength(g);
}
console.log(_`Exported ${sayfa} pages, ${(bayt / 1048576).toFixed(1)} MB: ${CIKTI}`);
if (!adres) console.log(_`No address is known, so feeds have no full links. Add --url https://blog.example.com`);
if (kirik.size) { console.log(_`Links that lead nowhere:`); for (const [u, n] of kirik) console.log(`  ${u}  ←  ${n}`); }
process.exit(0);
