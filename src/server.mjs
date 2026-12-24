// İki kapı: okur (yalnız yayın kopyaları) ve yazı masası (yalnız sahibi). Tünel açılırsa YALNIZ okur kapısı bağlanır.
import http from "node:http";
import { pipeline } from "node:stream/promises";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { depo, Hata, sha } from "./depo.mjs";
import { yol, yok, yaziSayfasi, atom, jsonFeed, denemeUret } from "./sayfalar.mjs";
import { tasarim, hedef, degiskenler, farkMetni, gorunen, sade } from "./tasarim.mjs";
import { ajanaVer, ajanKomutu } from "./ajan.mjs";
import { _, cevir, dil, dilSec, NOT_TURLERI } from "./dil.mjs";
import { figurler, slugYap, baglar, notlariSil, kelime } from "./metin.mjs";

const E = process.env, KOK = path.resolve(E.BAHCE_KOK || "."), VARLIK = path.join(import.meta.dirname, "varlik");
const ADRESLER = (E.BAHCE_BAGLAN || "127.0.0.1").split(","), OKUR = Number(E.BAHCE_OKUR || 8791), MASA = Number(E.BAHCE_MASA || 8793);
const HOSTLAR = new Set(["127.0.0.1", "localhost", ...ADRESLER, ...(E.BAHCE_HOSTLAR || "").split(",").filter(Boolean)]);
const d = depo(KOK), SURUM = sha(fs.readdirSync(VARLIK).map((f) => { const s = fs.statSync(path.join(VARLIK, f)); return f + s.size + s.mtimeMs; }).join());
const T = tasarim(d, (ust) => denemeUret(T, d)(ust)); T.tohumla(path.join(import.meta.dirname, "tohum"), E.BAHCE_DIL);
const TIP = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif", ".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".wav": "audio/wav", ".flac": "audio/flac", ".txt": "text/plain; charset=utf-8", ".csv": "text/csv; charset=utf-8", ".zip": "application/zip", ".pdf": "application/pdf" };
const guvenliHost = (q) => (/^[\w.:-]+$/.test(q.headers.host ?? "") ? q.headers.host : "localhost");
const FIGUR_CSP = (h) => `sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' http://${h} https://${h}; img-src data: blob:; font-src data: http://${h} https://${h}; media-src data:`;
const SAYFA_CSP = (h) => `script-src http://${h} https://${h}; object-src 'none'; base-uri 'none'; form-action 'self'`;

let onbellek;
const yayin = () => (onbellek ??= d.yayindakiler());
const gonder = (r, kod, tip, govde, ek = {}) => { r.writeHead(kod, { "content-type": tip, "x-content-type-options": "nosniff", "referrer-policy": "same-origin", ...ek }); r.end(govde); };
const json = (r, v, kod = 200) => gonder(r, kod, "application/json; charset=utf-8", JSON.stringify(v), { "cache-control": "no-store" });
function dosya(q, r, kokDizin, ad, ek = {}) {
  const f = path.join(kokDizin, ad);
  let s;
  if (!f.startsWith(kokDizin + path.sep) || path.basename(f).startsWith(".")) return false;
  try { s = fs.lstatSync(f); } catch { return false; }
  if (!s.isFile()) return false;
  const tip = TIP[path.extname(f).toLowerCase()] || "application/octet-stream", b = { "cache-control": "public, max-age=3600", "accept-ranges": "bytes", ...ek };
  if (/svg/.test(tip) && !ek["content-security-policy"]) b["content-security-policy"] = "default-src 'none'; style-src 'unsafe-inline'";
  const a = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? "");
  if (a && Number(a[1]) < s.size) {
    const bas = Number(a[1]), son = Math.min(a[2] ? Number(a[2]) : s.size - 1, s.size - 1);
    if (son >= bas) { r.writeHead(206, { "content-type": tip, "x-content-type-options": "nosniff", ...b, "content-range": `bytes ${bas}-${son}/${s.size}`, "content-length": son - bas + 1 }); fs.createReadStream(f, { start: bas, end: son }).pipe(r); return true; }
  }
  r.writeHead(200, { "content-type": tip, "x-content-type-options": "nosniff", "content-length": s.size, ...b });
  if (q.method === "HEAD") r.end(); else fs.createReadStream(f).pipe(r);
  return true;
}
/** anatomy takımının tonlarını her kıyafette sitenin renklerinden üretir. */
const anatomiKopru = (l) => l.map(({ id, koyu }) => {
  const k = (a, n, b) => `color-mix(in oklab,var(--${a}) ${n}%,${b})`, y = "var(--yuzey)", yuz = koyu ? [k("metin", 5, y), k("metin", 7, y), k("metin", 13, y), k("metin", 9, y)] : [k("yuzey", 45, "#fff"), k("yuzey", 25, "#fff"), "#fff", k("yuzey", 70, "#fff")];
  const golge = koyu ? [36, 27, 18, 8].map((n) => `color-mix(in oklab,#000 ${n}%,${y})`) : [22, 16, 10, 5].map((n) => k("ikincil", n, y));
  const o = { page: "transparent", card: y, paper: y, text: "var(--ikincil)", strong: "var(--metin)", muted: "var(--ikincil)", face: yuz[0], top: yuz[1], "lit-top": yuz[2], "lit-shade": yuz[3], hi: k("metin", 88, y), mid: k("metin", 55, y), lo: k("metin", 34, y), faint: k("metin", 18, y), lit: "var(--metin)", dot: "var(--metin)", halo: koyu ? "#000" : "var(--golge)", red: "var(--seri-1)", blue: "var(--seri-2)", green: "var(--vurgu)", mono: "var(--yt-baslik)", lift: "none" }; golge.forEach((g, i) => { o[`shade-${i}`] = g; });
  return `html[data-kiyafet="${id}"] .iso.iso.iso{${Object.entries(o).map(([a, b]) => `--anatomy-${a}:${b}`).join(";")}}`;
}).join("") + "html .iso.iso{color-scheme:inherit;background:transparent;font-family:var(--yt-baslik)}html .iso .iso-page.iso-page{min-height:0;padding:0;margin:0;width:100%;max-width:none;display:block}html .iso .iso-figure.iso-figure{margin:0}html .iso .iso-plate.iso-plate{box-shadow:none}html .iso .iso-plate-corner.iso-plate-corner{font-size:13px;font-variant-numeric:normal;letter-spacing:0;text-transform:none}";
/** Figüre sitenin canlı renklerini, yazı tipini ve yükseklik bildirimini ekler. Kendi paletini taşıyan eski figürlere dokunmaz. */
function figurSun(q, r, p, { ust = [], onek = "", kiyafet } = {}) {
  const ad = /^\/figur\/([a-z0-9-]+)\/$/.exec(p)?.[1], ham = ad && T.metin(`figurler/${ad}/index.html`, ust); if (!ham) return false;
  let h = ham;
  const anatomi = /var\(\s*--anatomy-/.test(ham); if (anatomi || /var\(\s*--(zemin|yuzey|metin|seri-\d)/.test(ham)) {
    const css = T.metin("kod/site/degiskenler.css", ust) ?? "", kl = degiskenler(css), koyu = kl.find((x) => x.koyu)?.id ?? "varsayilan";
    const ek = `<link rel="stylesheet" href="${onek}/varlik/yazi-tipi.css"><style>${css.replace(/<\//g, "<\\/")}\nhtml{background:transparent;color:var(--metin);font:16px/1.5 var(--yt-baslik)}body{margin:0}button,input,select{font:inherit;color:inherit}input{accent-color:var(--vurgu)}button{background:none;border:1px solid var(--ikincil);border-radius:var(--kose);padding:.5rem .9rem;cursor:pointer}:focus-visible{outline:2px solid var(--vurgu);outline-offset:2px}${anatomi ? anatomiKopru(kl) : ""}</style><script>(()=>{const k=document.documentElement,K=${JSON.stringify(kl.filter((x) => x.koyu).map((x) => x.id))},t=()=>{for(const e of document.querySelectorAll(".iso[data-theme]"))e.dataset.theme=K.includes(k.dataset.kiyafet)?"dark":"light"},u=v=>{if(k.dataset.kiyafet!==v){k.dataset.kiyafet=v;t();dispatchEvent(new Event("kiyafet"))}};addEventListener("DOMContentLoaded",t);k.dataset.kiyafet=${kiyafet ? JSON.stringify(kiyafet) : `matchMedia("(prefers-color-scheme: dark)").matches?${JSON.stringify(koyu)}:"varsayilan"`};addEventListener("message",e=>{if(e.source===parent&&typeof e.data?.kiyafet==="string")u(e.data.kiyafet)});addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.defaultPrevented)parent.postMessage({figur:${JSON.stringify(ad)},kac:1},"*")});const b=()=>parent.postMessage({figur:${JSON.stringify(ad)},boy:k.getBoundingClientRect().height},"*");addEventListener("load",()=>{new ResizeObserver(b).observe(k);b()})})()</script>`;
    h = /<head[^>]*>/i.test(ham) ? ham.replace(/<head[^>]*>/i, (m) => m + ek) : ham.replace(/^(\s*<!doctype[^>]*>)?/i, (m) => m + ek);
  }
  gonder(r, 200, TIP[".html"], q.method === "HEAD" ? "" : h, { "content-security-policy": FIGUR_CSP(guvenliHost(q)), "cache-control": "no-cache" }); return true;
}
function kodSun(q, r, p, { ust = [] } = {}) {
  const m = /^\/kod\/((?:site|ana|liste|yazi|yok|(?:yazilar|sayfalar)\/[a-z0-9-]+)\/[\w-]+\.(?:css|js|woff2|svg))$/.exec(p), f = m && T.bul(`kod/${m[1]}`, ust);
  return !!f && dosya(q, r, path.dirname(f), path.basename(f), { "cache-control": "no-cache", ...(f.endsWith("woff2") ? { "access-control-allow-origin": "*" } : {}) });
}
const acikKaynak = (p) => (/\.(woff2|css)$/.test(p) ? { "access-control-allow-origin": "*" } : {});

function okur(q, r) {
  const u = new URL(q.url, "http://x"), site = T.site(); dilSec(site.dil);
  let p; try { p = decodeURIComponent(u.pathname); } catch { p = "/?"; }
  if (!["GET", "HEAD"].includes(q.method)) return gonder(r, 405, "text/plain", _`Read only`);
  if (p === "/saglik") return json(r, { tamam: true });
  if (p.startsWith("/varlik/") && !/(yaz\.(js|css|html)|heic\.js)$/.test(p) && dosya(q, r, VARLIK, p.slice(8), acikKaynak(p))) return;
  if (p.startsWith("/kod/")) { const oz = /^\/kod\/yazilar\/([^/]+)/.exec(p)?.[1]; if ((!oz || yayin().some((y) => y.slug === oz)) && kodSun(q, r, p)) return; }
  if (p.startsWith("/medya/")) { const ad = p.slice(7); if (ad && yayin().some((y) => y.govde.includes(ad) || y.govde.includes(encodeURIComponent(ad))) && dosya(q, r, d.D.medya, ad)) return; }
  if (p.startsWith("/figur/")) { const ad = p.split("/")[2]; if (yayin().some((y) => figurler(y.govde).includes(ad)) && figurSun(q, r, p)) return; }
  const adres = (site.adres || `http://${guvenliHost(q)}`).replace(/\/$/, "");
  if (p === "/feed.xml") return gonder(r, 200, "application/atom+xml; charset=utf-8", atom(site, yayin(), adres));
  if (p === "/feed.json") return gonder(r, 200, "application/feed+json; charset=utf-8", jsonFeed(site, yayin(), adres));
  if (p.length > 1 && p.endsWith("/") && !/^\/(figur|medya|varlik|kod|api)\//.test(p)) return gonder(r, 301, "text/plain", "", { location: "/" + encodeURI(p.replace(/^\/+|\/+$/g, "")) });
  const o = { T, surum: SURUM }, h = yol(o, yayin(), p);
  gonder(r, h ? 200 : 404, TIP[".html"], h || yok(o), { "cache-control": "no-cache", "content-security-policy": SAYFA_CSP(guvenliHost(q)) });
}
const taslakGibi = (z) => ({ ...z, meta: { ...z.meta, yayin: z.meta.yayin ?? new Date().toISOString() }, govde: notlariSil(z.govde), baglar: baglar(z.govde), kelime: kelime(z.govde) });
/** /gor/<canli|atolye|aday kimliği>/<kıyafet>/<yol>: sitenin o katmanla nasıl görüneceği. Kum havuzunda; taslaklar da açılır. */
function gor(q, r, p) {
  const m = /^\/gor\/([a-z0-9]+)\/([\p{L}\w-]+)(\/.*)$/u.exec(p); if (!m) throw new Hata(404, _`Not found here`);
  const ust = m[1] === "canli" ? [] : m[1] === "atolye" ? [T.A] : [path.join(T.adayDizin(m[1]), "icerik")], onek = `/gor/${m[1]}/${encodeURIComponent(m[2])}`, y = m[3], ek = { ust, onek, kiyafet: m[2] };
  if (y.startsWith("/varlik/") && dosya(q, r, VARLIK, y.slice(8), acikKaynak(y))) return;
  if (y.startsWith("/medya/") && dosya(q, r, d.D.medya, y.slice(7))) return;
  if (y.startsWith("/kod/") && kodSun(q, r, y, ek)) return; if (y.startsWith("/figur/") && figurSun(q, r, y, ek)) return;
  const o = { T, surum: SURUM, ...ek }, l = [...yayin()], s = y.slice(1); if (/^[a-z0-9-]+$/.test(s) && !l.some((x) => x.slug === s)) try { l.push(taslakGibi(d.yazi(s))); } catch { /* taslak değil */ }
  const h = yol(o, l, y) ?? yok(o); dilSec(T.site().dil);
  gonder(r, 200, TIP[".html"], h, { "cache-control": "no-store", "content-security-policy": `sandbox allow-scripts; ${SAYFA_CSP(guvenliHost(q))}` });
}
/** Telefon videolarındaki konum etiketini (+41.01+028.97/) dosya boyunu bozmadan sıfırlar. */
function konumSil(f) {
  const h = fs.openSync(f, "r+"), n = 1 << 20, ort = 64, b = Buffer.alloc(n + ort);
  try { for (let p = 0, k; (k = fs.readSync(h, b, 0, b.length, p)) > 0; p += n) for (const m of b.toString("latin1", 0, k).matchAll(/[+-]\d{2}\.\d{2,}[+-]\d{3}\.\d{2,}(?:[+-]\d+(?:\.\d+)?)?\//g)) fs.writeSync(h, m[0].replace(/\d/g, "0"), p + m.index, "latin1"); } finally { fs.closeSync(h); }
}
async function medyaAl(q, u) {
  const asil = u.searchParams.get("ad") || "dosya", uz = path.extname(asil).toLowerCase(), en = Number(u.searchParams.get("en")), boy = Number(u.searchParams.get("boy"));
  if (!TIP[uz] || [".html", ".js", ".css", ".woff2"].includes(uz)) throw new Hata(415, uz ? _`${uz} files are not supported` : _`This file type is not supported`);
  const g = path.join(d.D.medya, `.${process.pid}-${Date.now()}.yukleniyor`), oz = createHash("sha256"), y = fs.createWriteStream(g); let n = 0;
  try {
    await pipeline(q, async function* (s) { for await (const b of s) { n += b.length; if (n > 5e8) throw new Hata(413, _`The file is over the 500 MB limit`); oz.update(b); yield b; } }, y); if (!n) throw new Hata(400, _`The file is empty`);
    if ([".mp4", ".mov", ".m4v"].includes(uz)) konumSil(g);
    const ad = `${slugYap(path.basename(asil, path.extname(asil))).slice(0, 32) || "medya"}-${oz.digest("hex").slice(0, 8)}${en > 0 && boy > 0 ? `-${Math.round(en)}x${Math.round(boy)}` : ""}${uz}`;
    fs.renameSync(g, path.join(d.D.medya, ad)); return { ad };
  } catch (e) { fs.rmSync(g, { force: true }); throw e; }
}

// --- yazı masası ---
const kimlik = new Map();
function sahipMi(q) {
  const ip = (q.socket.remoteAddress || "").replace(/^::ffff:/, "");
  if (Object.keys(q.headers).some((h) => /^(cf-|x-forwarded|forwarded)/.test(h))) return Promise.resolve(false);
  if (ip === "127.0.0.1" || ip === "::1") return Promise.resolve(true);
  if (!E.BAHCE_SAHIP) return Promise.resolve(E.BAHCE_MASA_HERKESE === "1"); // sahip tanımlı değilse masa yalnız bu bilgisayardan açılır
  const k = kimlik.get(ip);
  if (k && k.son > Date.now()) return Promise.resolve(k.v);
  return new Promise((c) => execFile("tailscale", ["whois", "--json", ip], { timeout: 4000 }, (e, o) => {
    let v = false; try { v = !e && JSON.parse(o).UserProfile.LoginName === E.BAHCE_SAHIP; } catch { /* kapalı kal */ }
    kimlik.set(ip, { v, son: Date.now() + (v ? 6e5 : 5000) }); c(v);
  }));
}
const govdeOku = (q, sinir) => new Promise((c, x) => { const p = []; let n = 0; q.on("data", (b) => { n += b.length; if (n > sinir) { x(new Hata(413, _`The file is too large`)); q.destroy(); } else p.push(b); }); q.on("end", () => c(Buffer.concat(p))); q.on("error", x); });

let kirli = false, gitte = false;
function gitKaydet(mesaj) {
  if (gitte || !kirli) return; gitte = true; kirli = false;
  const c = path.join(KOK, "icerik"), g = (a) => new Promise((ok) => execFile("git", ["-C", c, "-c", "user.name=bahce", "-c", "user.email=bahce@localhost", ...a], { timeout: 30000 }, (e) => ok(e)));
  (async () => { if (!fs.existsSync(path.join(c, ".git"))) await g(["init", "-q"]); await g(["add", "-A"]); await g(["commit", "-qm", mesaj]); })().finally(() => { gitte = false; });
}
setInterval(() => gitKaydet("autosave"), 6e5).unref();

const NOT_EN = Object.fromEntries(Object.entries(NOT_TURLERI).reverse().map(([a, b]) => [b, a]));
function ajanaYolla(ad) {
  let t3; if (!E.BAHCE_AJAN_KOMUT && (E.BAHCE_AJAN || "t3") === "t3") try { t3 = JSON.parse(fs.readFileSync(path.join(KOK, "veri/t3_config.json"), "utf8")); } catch { if (E.BAHCE_AJAN) throw new Hata(503, _`No T3 chat is connected: veri/t3_config.json is missing`); }
  if (!t3) ajanKomutu(E);
  let n, m;
  if (ad.startsWith("tarif:")) {
    const h = ad.slice(6), t = T.tarif(h); if (t.yok || sade(t.metin) === sade(t.son)) throw new Hata(422, _`The recipe is the same as the compiled one. Change it or leave a %% note %% first.`); n = [1];
    m = `[garden · compile] ${gorunen(h)}\nChanged in the recipe:\n${farkMetni(t.son ?? "", t.metin).slice(0, 2500)}\nStart: ./bahce workshop ${gorunen(h)}`;
  } else {
    const z = d.yazi(ad); n = d.acikNotlar(z); if (!n.length) throw new Hata(422, _`No notes are waiting in this post`);
    m = `[garden · request] ${ad} — ${n.length} open note${n.length > 1 ? "s" : ""}\n${n.slice(0, 12).map((x) => `- ${x.id} (${NOT_EN[x.tur] ?? "free"}, line ${x.satir}): ${x.metin.replace(/\s+/g, " ").slice(0, 90)}`).join("\n")}\nContext: ./bahce job ${ad}`;
  }
  if (!t3) return ajanaVer(KOK, E, m).then(() => ({ gonderilen: n.length }));
  return new Promise((ok, x) => {
    const c = spawn(E.T3_BIN || "t3", ["thread", "send", "--base-dir", E.T3_BASE_DIR || `${E.HOME}/.t3`, t3.thread_id, "-"], { stdio: ["pipe", "ignore", "pipe"] });
    let h = ""; const s = setTimeout(() => c.kill(), 25000);
    c.stderr.on("data", (b) => { h += b; }); c.on("error", () => x(new Hata(502, _`Could not run T3`)));
    c.on("close", (k) => { clearTimeout(s); if (k === 0) ok({ gonderilen: n.length }); else { console.error("t3:", h.slice(0, 500)); x(new Hata(502, _`T3 did not take the message. Your notes are safe; try again later.`)); } });
    c.stdin.on("error", () => {}); c.stdin.end(m);
  });
}

async function masa(q, r) {
  const host = (q.headers.host || "").replace(/:\d+$/, "").toLowerCase(), u = new URL(q.url, "http://x"); dilSec(T.site().dil);
  let p; try { p = decodeURIComponent(u.pathname); } catch { throw new Hata(400, _`Malformed address`); }
  if (!HOSTLAR.has(host)) throw new Hata(421, _`Unknown address`);
  if (p === "/saglik") return json(r, { tamam: true });
  if (!(await sahipMi(q))) throw new Hata(403, _`The desk is open only to its owner`);
  if (!["GET", "HEAD"].includes(q.method) && q.headers["x-bahce"] !== "1") throw new Hata(403, _`Missing request header`);
  if (p === "/") return gonder(r, 200, TIP[".html"], fs.readFileSync(path.join(VARLIK, "yaz.html"), "utf8").replaceAll("{{s}}", SURUM).replace("{{okur}}", String(OKUR)).replace("{{dil}}", dil()).replace(/\[\[(.+?)\]\]/g, (_x, k) => cevir(k)), { "cache-control": "no-cache", "content-security-policy": (() => { const o = `'self' http://${q.headers.host}`; return `default-src 'self'; style-src ${o} 'unsafe-inline'; font-src ${o}; img-src ${o} data: blob:; media-src ${o} blob:; script-src ${o} 'wasm-unsafe-eval'; frame-src ${o} about:; frame-ancestors 'none'; base-uri 'none'`; })() });
  if (p.startsWith("/varlik/") && dosya(q, r, VARLIK, p.slice(8), acikKaynak(p))) return;
  if (p.startsWith("/medya/") && dosya(q, r, d.D.medya, p.slice(7))) return;
  if ((p.startsWith("/figur/") && figurSun(q, r, p)) || (p.startsWith("/kod/") && kodSun(q, r, p))) return;
  if (p.startsWith("/gor/")) return gor(q, r, p);
  if (!p.startsWith("/api/")) throw new Hata(404, _`Not found here`);
  const J = async () => { try { return JSON.parse((await govdeOku(q, 4e6)).toString() || "{}"); } catch (e) { if (e instanceof Hata) throw e; throw new Hata(400, _`Malformed request`); } };
  const [, , ne, ad, is] = p.split("/"), y = `${q.method} ${ne}${is ? `/${is}` : ""}`;
  switch (y) {
    case "GET yazilar": return json(r, d.taslaklar().map(({ govde, ...z }) => ({ ...z, figurler: figurler(govde), metin: u.searchParams.has("metin") ? govde : undefined })));
    case "POST yazilar": { const z = d.yeni((await J()).baslik || ""); kirli = true; return json(r, z); }
    case "GET yazi": return json(r, d.yazi(ad));
    case "PUT yazi": { const z = d.kaydet(ad, await J()); kirli = true; return json(r, z); }
    case "DELETE yazi": d.copeAt(ad); kirli = true; return json(r, {});
    case "POST yazi/yayinla": case "POST yazi/geri-cek": { const z = is === "yayinla" ? d.yayinla(ad) : d.geriCek(ad); onbellek = undefined; kirli = true; gitKaydet(`${is === "yayinla" ? "publish" : "unpublish"}: ${ad}`); return json(r, z); }
    case "GET oneriler": return json(r, d.oneriler(u.searchParams.get("slug") || undefined).filter((o) => o.durum === "bekliyor"));
    case "GET notlar": return json(r, d.acikNotlar(d.yazi(ad)));
    case "POST oneri": { const g = await J(), z = d.karar(ad, g.karar, g.neden, g.temel); kirli = true; return json(r, z); }
    case "POST ajan": return json(r, await ajanaYolla(ad));
    case "POST onizle": { const g = await J(), z = d.yazi(ad), l = yayin().filter((x) => x.slug !== ad), t = taslakGibi({ ...z, meta: { ...z.meta, baslik: String(g.baslik || z.meta.baslik) }, govde: String(g.govde ?? "") }); return gonder(r, 200, TIP[".html"], yaziSayfasi({ T, surum: SURUM, onek: `http://${guvenliHost(q)}/gor/canli/${encodeURIComponent(g.kiyafet || "varsayilan")}`, kiyafet: g.kiyafet || "varsayilan" }, t, [...l, t]), { "cache-control": "no-store" }); }
    case "GET kiyafetler": return json(r, degiskenler(T.metin("kod/site/degiskenler.css") ?? "").map(({ id, ad: a, koyu }) => ({ id, ad: a, koyu })));
    case "GET site": { const s = T.site(); return json(r, { ad: s.ad, bolumler: s.bolumler }); }
    case "GET tarifler": return json(r, T.hedefler());
    case "GET tarif": return json(r, T.tarif(ad));
    case "PUT tarif": { const g = await J(), t = T.tarifYaz(ad, g.govde, g.temel); kirli = true; return json(r, t); }
    case "POST tarif/geri-al": T.geriAl(ad); kirli = true; gitKaydet(`undo: ${ad}`); return json(r, T.tarif(ad));
    case "GET adaylar": return json(r, T.adaylar());
    case "POST aday": { const g = await J(); if (g.karar === "kabul") { T.kabul(ad); kirli = true; gitKaydet(`compile: ${T.aday(ad).hedef}`); } else if (g.karar === "ret") { if (T.aday(ad).durum !== "bekliyor") throw new Hata(404, _`This candidate is no longer waiting`); T.isaretle(ad, "ret", g.neden); } else throw new Hata(400, _`The decision must be accept or reject`); return json(r, T.aday(ad)); }
    case "POST medya": { const m = await medyaAl(q, u); kirli = true; return json(r, m); }
    default: throw new Hata(404, _`Not found here`);
  }
}

const sar = (f) => (q, r) => Promise.resolve().then(() => f(q, r)).catch((e) => {
  if (!(e instanceof Hata)) console.error(new Date().toISOString(), q.method, e);
  if (r.headersSent) r.destroy(); else json(r, { hata: e instanceof Hata ? e.message : _`Server error`, ek: e.ek }, e.kod >= 400 && e.kod < 600 ? e.kod : 500);
});
for (const [f, port, ad] of [[okur, OKUR, "garden"], [masa, MASA, "desk"]]) for (const a of ADRESLER) {
  const s = http.createServer(sar(f));
  // Tailscale arayüzü açılışta geç gelebilir: adres hazır olana kadar yeniden dene.
  s.on("error", (e) => { if (e.code === "EADDRNOTAVAIL") setTimeout(() => s.listen(port, a), 5000); else { console.error(e.code === "EADDRINUSE" ? _`${ad}: port ${port} is in use. The garden may already be running; if not, pick another port with ${ad === "garden" ? "BAHCE_OKUR" : "BAHCE_MASA"} in .env.` : `${ad}: ${e.message}`); process.exit(1); } });
  s.listen(port, a, () => console.log(`${ad}: http://${a}:${port}`));
}
process.on("SIGTERM", () => { gitKaydet("shutdown"); setTimeout(() => process.exit(0), kirli || gitte ? 2500 : 100); });
