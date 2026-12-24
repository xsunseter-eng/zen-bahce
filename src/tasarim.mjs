// Tarif (doğal dil) → kod düzeni. Kilit, her hedefin en son hangi tariften derlendiğini tutar; yalnız farkı olan hedef derlenir.
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { Hata, SLUG, sha } from "./depo.mjs";
import { _, cevir, dil, dilSec, DILLER } from "./dil.mjs";
import { ayristir } from "./sablon.mjs";

export const SABIT = { site: "Site", ana: "Home page", liste: "List pages", yazi: "Post page", yok: "Not-found page" };
export const CEKIRDEK = ["zemin", "yuzey", "metin", "ikincil", "cizgi", "vurgu", "golge", "seri-1", "seri-2", "seri-3", "seri-4"];
const AYRILMIS_YOL = /^\/(etiket|dizi|tag|series|figur|medya|varlik|kod|gor|api|saglik|feed)$/;
const UZANTI = { site: /^(site\.json|degiskenler\.css|site\.css|site\.js|kabuk\.html|[a-z0-9-]+\.(woff2|svg))$/, sayfa: /^sayfa\.(html|css|js)$/, figur: /^(index\.html|[\w-]+\.(mjs|js|json|md|css))$/ };

/** English target names, as the agent sees them: home, list, post, missing, post:x, page:x, figure:x. */
const ESDEGER = { home: "ana", list: "liste", post: "yazi", missing: "yok", page: "sayfa", figure: "figur" }, TERS = Object.fromEntries(Object.entries(ESDEGER).map(([a, b]) => [b, a]));
const degistir = (m) => (h) => String(h ?? "").replace(/^[a-z]+/, (k) => m[k] ?? k);
export const hedefAdi = degistir(ESDEGER), gorunen = degistir(TERS);
export function hedef(h) {
  if (Object.hasOwn(SABIT, h)) return { h, tarif: `tarifler/${h}.md`, dizin: `kod/${h}`, uz: UZANTI[h === "site" ? "site" : "sayfa"], tur: h };
  const m = /^(yazi|figur|sayfa):(.+)$/.exec(h ?? "");
  if (!m || !SLUG.test(m[2])) throw new Hata(400, `Invalid target: ${h}. Targets: ${Object.keys(SABIT).map(gorunen).join(", ")}, post:<slug>, page:<name>, figure:<name>`);
  if (m[1] === "sayfa") return { h, tarif: `tarifler/sayfalar/${m[2]}.md`, dizin: `kod/sayfalar/${m[2]}`, uz: UZANTI.sayfa, tur: "eksayfa", ad: m[2] };
  return m[1] === "yazi" ? { h, tarif: `tarifler/yazilar/${m[2]}.md`, dizin: `kod/yazilar/${m[2]}`, uz: UZANTI.sayfa, tur: "tekyazi", ad: m[2] } : { h, tarif: `tarifler/figurler/${m[2]}.md`, dizin: `figurler/${m[2]}`, uz: UZANTI.figur, tur: "figur", ad: m[2] };
}
export const sade = (s) => (s ?? "").toLocaleLowerCase("tr").replace(/\.(?!\d)/g, " ").replace(/[^\p{L}\p{N}#%.]+/gu, " ").trim();

/** Satır farkı: [işaret, satır] listesi. */
export function fark(a, b) {
  const x = a ? a.replace(/\n$/, "").split("\n") : [], y = b ? b.replace(/\n$/, "").split("\n") : []; let i = 0, m = x.length, n = y.length;
  while (i < m && i < n && x[i] === y[i]) i++; while (m > i && n > i && x[m - 1] === y[n - 1]) { m--; n--; }
  const A = x.slice(i, m), B = y.slice(i, n), out = x.slice(0, i).map((s) => [" ", s]);
  if (A.length * B.length > 4e6) out.push(...A.map((s) => ["-", s]), ...B.map((s) => ["+", s]));
  else {
    const L = Array.from({ length: A.length + 1 }, () => new Uint32Array(B.length + 1));
    for (let p = A.length - 1; p >= 0; p--) for (let q = B.length - 1; q >= 0; q--) L[p][q] = A[p] === B[q] ? L[p + 1][q + 1] + 1 : Math.max(L[p + 1][q], L[p][q + 1]);
    let p = 0, q = 0; while (p < A.length || q < B.length) if (p < A.length && q < B.length && A[p] === B[q]) { out.push([" ", A[p++]]); q++; } else if (q >= B.length || (p < A.length && L[p + 1][q] >= L[p][q + 1])) out.push(["-", A[p++]]); else out.push(["+", B[q++]]);
  }
  return [...out, ...x.slice(m).map((s) => [" ", s])];
}
export const farkMetni = (a, b) => { const f = fark(a, b); let baslik = "", sonBaslik; const o = []; for (const [k, s] of f) { if (/^#{1,3} /.test(s)) baslik = s; if (k === " " || !s.trim()) continue; if (baslik !== sonBaslik && s !== baslik) o.push(`  ${baslik}`); sonBaslik = baslik; o.push(`${k} ${s}`); } return o.join("\n"); };

export function degiskenler(css) {
  const kok = {}, k = { "": kok }, sira = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const s = /\[data-kiyafet=["']?([\p{L}\w-]+)["']?\]/u.exec(m[1]), ad = s ? s[1] : /:root/.test(m[1]) ? "" : null; if (ad === null) continue;
    const v = (k[ad] ??= {}); if (s && !sira.includes(ad)) sira.push(ad);
    for (const d of m[2].matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) v[d[1].replace(/^--/, "")] = d[2].trim();
  }
  const l = [{ id: "varsayilan", v: kok }, ...sira.map((id) => ({ id, v: { ...kok, ...k[id] } }))];
  return l.map((x) => ({ ...x, ad: (x.v.ad ?? x.id).replace(/^["']|["']$/g, ""), koyu: x.v["color-scheme"] === "dark" }));
}
function isik(h) { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h ?? ""); if (!m) return null; const s = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]; const [r, g, b] = [0, 2, 4].map((i) => { const c = parseInt(s.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }
export const karsitlik = (a, b) => { const x = isik(a), y = isik(b); return x === null || y === null ? null : (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

const RENK = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(\s*[\d.]/i, ADLI = /\b(?:white|black|red|green|blue|yellow|orange|purple|pink|brown|gr[ae]y|beige|ivory|gold|navy|teal|maroon|olive|cream|crimson|tomato|coral|salmon|khaki|(?:dark|light|medium|pale|deep)[a-z]{3,})\b/i, RENKLI = /^(?:color|background(?:-color|-image)?|fill|stroke|border(?:-\w+)*|outline(?:-color)?|stop-color|box-shadow|text-shadow|fillStyle|strokeStyle|caret-color|accent-color|text-decoration(?:-color)?)$/i;
/** Renk değişkeni tanımı dışında yazılmış renkleri bulur. */
export function sabitRenkler(m) {
  const out = new Set(), t = m.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, "").replace(/(?:href|xlink:href)\s*=\s*["']#[^"']*["']|url\(["']?#[^)]*\)|(?:querySelector(?:All)?|closest|matches)\([^)]*\)|&#?\w+;/g, "");
  for (const d of t.matchAll(/(^|[;{\s"'.(,])(--)?([\w-]+)\s*[:=]\s*["'`]?([^;{}"'`<>\n]*)/g)) { if (d[2]) continue; const r = RENK.exec(d[4]) || (RENKLI.test(d[3]) && ADLI.exec(d[4].replace(/var\([^)]*\)/g, ""))); if (r) out.add(`${d[3]}: ${d[4].trim().slice(0, 50)}`); }
  for (const d of t.matchAll(/,\s*["'`](#[0-9a-f]{3,8})["'`]/gi)) out.add(d[1]);
  return [...out];
}

function bolumSorunlari(l) {
  if (!Array.isArray(l)) return ["site.json: bolumler must be a list"]; const s = [], g = new Set();
  for (const b of l) {
    if (!b?.ad?.trim() || !/^\/[a-z0-9-]+$/.test(b.yol ?? "")) { s.push(`site.json bolumler: every section needs ad and yol ("/lower-case") → ${JSON.stringify(b).slice(0, 80)}`); continue; }
    if (AYRILMIS_YOL.test(b.yol) || g.has(b.yol)) s.push(`site.json bolumler: ${b.yol} ${g.has(b.yol) ? "is listed twice" : "is reserved by the engine"}`); g.add(b.yol);
    const x = Object.keys(b).filter((k) => !["ad", "yol", "tur", "etiket", "dizi", "aciklama", "menu"].includes(k)); if (x.length) s.push(`site.json bolumler: unknown field ${x.join(", ")}`); if (b.tur && !["ders", "hobi", "not"].includes(b.tur)) s.push(`site.json bolumler: tur is ders (lesson), hobi (hobby) or not (note); use etiket (a tag) for ${b.ad}`);
  }
  return s;
}

export function tasarim(d, uret) {
  const K = d.kok, I = path.join(K, "icerik"), A = path.join(K, "veri/atolye"), AD = path.join(K, "veri/adaylar"), G = path.join(K, "veri/gecmis"), KILIT = path.join(I, "kod/kilit.json");
  for (const x of [A, AD, G, path.join(I, "kod"), path.join(I, "tarifler/yazilar"), path.join(I, "tarifler/sayfalar"), path.join(I, "tarifler/figurler")]) fs.mkdirSync(x, { recursive: true });
  const oku = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } };
  const yaz = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = `${f}.${randomBytes(3).toString("hex")}.tmp`; fs.writeFileSync(t, s); fs.renameSync(t, f); };
  const kilit = () => JSON.parse(oku(KILIT) ?? "{}"), kilitYaz = (h, v) => { const k = kilit(); k[h] = v; yaz(KILIT, JSON.stringify(k, null, 1)); };
  const dosyalar = (kok, H) => { try { return fs.readdirSync(path.join(kok, H.dizin)).filter((f) => H.uz.test(f) && fs.lstatSync(path.join(kok, H.dizin, f)).isFile()).sort(); } catch { return []; } };
  const ozut = (kok, H) => Object.fromEntries(dosyalar(kok, H).map((f) => [f, sha(fs.readFileSync(path.join(kok, H.dizin, f)))]));
  const tabanYolu = (h) => path.join(A, ".taban", `${h.replace(":", "_")}.json`);
  const adayDizin = (id) => { if (!/^[a-z0-9]+$/.test(id ?? "")) throw new Hata(400, _`Invalid candidate`); return path.join(AD, id); };
  const kopyala = (nereden, nereye, H) => { fs.rmSync(path.join(nereye, H.dizin), { recursive: true, force: true }); for (const f of dosyalar(nereden, H)) { const y = path.join(nereye, H.dizin, f); fs.mkdirSync(path.dirname(y), { recursive: true }); fs.copyFileSync(path.join(nereden, H.dizin, f), y); } };

  const T = {
    I, A, oku, adayDizin,
    /** Üst katmanlarda (atölye, aday) varsa onu, yoksa canlı dosyayı verir. */
    bul(rel, ust = []) { for (const k of [...ust, I]) { const f = path.join(k, rel); if (!f.startsWith(k + path.sep)) return null; if (fs.existsSync(f)) return f; if (k !== I && /^(kod|figurler)\//.test(rel) && fs.existsSync(path.dirname(f))) return null; } return null; },
    site(ust) { const v = { dil: null, ad: "Zen Bahçe", altbaslik: "", yazar: "", adres: "", komsular: [], baglantilar: [], bolumler: [] }; for (const r of ["site.json", "kod/site/site.json"]) try { Object.assign(v, JSON.parse(T.metin(r, ust))); } catch { /* yok ya da bozuk: denet yakalar */ } if (!Object.hasOwn(DILLER, v.dil)) v.dil = T.bul("kod/site/site.json") ? "tr" : "en"; /* dil ayarından önce kurulan bahçeler Türkçedir */ return v; },
    metin: (rel, ust) => { const f = T.bul(rel, ust); return f ? oku(f) : null; },
    hedefler() {
      const y = (k, on) => { try { return fs.readdirSync(path.join(I, k)).filter((f) => f.endsWith(".md")).map((f) => on + f.slice(0, -3)); } catch { return []; } };
      let fg = []; try { fg = fs.readdirSync(path.join(I, "figurler")).filter((x) => SLUG.test(x)).map((x) => `figur:${x}`); } catch { /* yok */ }
      const k = kilit(); return [...new Set([...Object.keys(SABIT), ...y("tarifler/sayfalar", "sayfa:"), ...y("tarifler/yazilar", "yazi:"), ...y("tarifler/figurler", "figur:"), ...fg])].map((h) => { const t = T.tarif(h); return { hedef: h, baslik: t.baslik, tarifsiz: t.yok, bayat: !t.yok && sade(t.metin) !== sade(k[h]?.tarif), elle: !!k[h]?.kod && JSON.stringify(k[h].kod) !== JSON.stringify(ozut(I, hedef(h))) }; });
    },
    tarif(h) {
      const H = hedef(h), m = oku(path.join(I, H.tarif)); let ad = SABIT[h] && cevir(SABIT[h]);
      if (!ad) { ad = H.ad; if (H.tur === "tekyazi") try { ad = _`This post only: ${d.yazi(H.ad).meta.baslik}`; } catch { /* yazı silinmiş */ } else ad = `${H.tur === "eksayfa" ? _`Page` : _`Figure`}: ${/^# (.+)/m.exec(m ?? "")?.[1] ?? H.ad}`; }
      return { hedef: h, baslik: ad, metin: m ?? "", surum: sha(m ?? ""), yok: m === null, son: kilit()[h]?.tarif ?? null };
    },
    tarifYaz(h, metin, temel) { const t = T.tarif(h); if (temel !== t.surum) throw new Hata(409, _`This recipe was changed elsewhere`, t); if (typeof metin !== "string" || metin.length > 60000) throw new Hata(400, _`The recipe is too long`); yaz(path.join(I, hedef(h).tarif), `${metin.trimEnd()}\n`); return T.tarif(h); },
    /** Yalnız yazım düzeldiyse kod aynı kalır, kilit ilerler. */
    ayni(h, neden) { const t = T.tarif(h), k = kilit()[h]; if (!k) throw new Hata(422, "This target has never been compiled"); kilitYaz(h, { ...k, tarif: t.metin, not: neden }); },
    /** Hazır gelen tarif ve kodu derlenmiş sayar (örnek bahçe). */
    kilitle(h) { kilitYaz(h, { tarif: T.tarif(h).metin, kod: ozut(I, hedef(h)), zaman: new Date().toISOString() }); },
    atolye(h, { yeni, aday } = {}) {
      const H = hedef(h), acik = fs.existsSync(tabanYolu(h));
      if (acik && !yeni && !aday) return { H, devam: true };
      kopyala(aday ? path.join(adayDizin(aday), "icerik") : I, A, H); fs.mkdirSync(path.join(A, H.dizin), { recursive: true });
      const canli = oku(path.join(I, H.tarif)); yaz(path.join(A, H.tarif), (aday && oku(path.join(adayDizin(aday), "icerik", H.tarif))) || canli || "");
      yaz(tabanYolu(h), JSON.stringify({ kod: ozut(I, H), tarif: sha(canli ?? "") })); return { H, devam: false };
    },
    atolyeSil(h) { const H = hedef(h); fs.rmSync(path.join(A, H.dizin), { recursive: true, force: true }); fs.rmSync(path.join(A, H.tarif), { force: true }); fs.rmSync(tabanYolu(h), { force: true }); },
    denet(h, ust) {
      const H = hedef(h), s = [], k = ust[0] ?? I, D = path.join(k, H.dizin), degis = degiskenler(T.metin("kod/site/degiskenler.css", ust) ?? ""), tarif = oku(path.join(k, H.tarif)) ?? "";
      let l = []; try { l = fs.readdirSync(D); } catch { /* boş */ }
      for (const f of l) if (!H.uz.test(f) && !(H.tur === "figur")) s.push(`file not allowed: ${f}`);
      const tanimli = new Set([...Object.keys(degis[0]?.v ?? {}), ...degis.flatMap((x) => Object.keys(x.v))]), hepsi = l.filter((f) => /\.(css|html|js)$/.test(f) && H.uz.test(f)).map((f) => [f, oku(path.join(D, f))]);
      if (H.tur !== "site") for (const f of ["site.css"]) for (const m of (T.metin(`kod/site/${f}`, ust) ?? "").matchAll(/--([\w-]+)\s*:/g)) tanimli.add(m[1]);
      for (const [, m] of hepsi) for (const x of m.matchAll(/--([\w-]+)\s*:|setProperty\(\s*["'`]--([\w-]+)/g)) tanimli.add(x[1] ?? x[2]);
      for (const [f, m] of hepsi) {
        if (m.length > 4e6) s.push(`${f}: is over the 4 MB limit`);
        if (f !== "degiskenler.css") { const r = sabitRenkler(m); if (r.length) s.push(`${f}: fixed colour; use a variable → ${r.slice(0, 5).join(" | ")}`); }
        const yok = [...new Set([...m.matchAll(/var\(\s*--([\w-]+)\s*\)/g)].map((x) => x[1]).filter((v) => !tanimli.has(v)))]; if (yok.length) s.push(`${f}: undefined variable → ${yok.slice(0, 6).join(", ")}`);
        const dis = [...m.matchAll(/<(?:script|link|img|iframe|source|video|audio)\b[^>]*\b(?:src|href)\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)|(?:url\(\s*["']?|@import\s+["'])((?:https?:)?\/\/[^"')]+)/gi)].map((x) => x[1] ?? x[2]); if (dis.length) s.push(`${f}: external resources are not loaded → ${dis.slice(0, 3).join(", ")}`);
        if (/@keyframes|animation\s*:|requestAnimationFrame/.test(m) && !hepsi.some(([, x]) => /prefers-reduced-motion/.test(x)) && !(H.tur !== "site" && /prefers-reduced-motion/.test(T.metin("kod/site/site.css", ust) ?? "") && f.endsWith(".css"))) s.push(`${f}: it moves but does not support prefers-reduced-motion`);
      }
      if (H.tur === "figur") {
        const m = oku(path.join(D, "index.html")); if (!m) return [...s, "index.html is missing"];
        if (!/<title>[^<]+/.test(m)) s.push("<title> is missing"); if (!/name=["']?viewport/.test(m)) s.push("viewport meta is missing");
        const n = new Set([...m.matchAll(/var\(\s*--(zemin|yuzey|metin|ikincil|cizgi|vurgu|seri-\d)/g)].map((x) => x[1])).size; if (n < 3 && !/var\(--anatomy-paper/.test(m)) s.push("it does not use the site colours; at least three are needed (--zemin --yuzey --metin --ikincil --cizgi --vurgu --seri-1…4)");
        if (/@font-face/.test(m)) s.push("a figure must not load its own font; var(--yt-baslik) and var(--yt-metin) are ready");
        if (/\b(?:min-)?height\s*:\s*[\d.]+[sdl]?vh/.test(m.replace(/\.iso-page\s*\{[^}]*\}/g, ""))) s.push("do not use vh heights: the frame follows the content height");
        if (/\b(fetch\(|XMLHttpRequest|localStorage|sessionStorage)/.test(m)) s.push("fetch and localStorage do not work in the sandbox");
        return s;
      }
      if (H.tur === "site") {
        const kabuk = oku(path.join(D, "kabuk.html")) ?? ""; for (const g of ["bas", "icerik"]) if (!new RegExp(`\\{\\{\\{\\s*${g}\\s*\\}\\}\\}`).test(kabuk)) s.push(`kabuk.html: {{{${g}}}} is required`);
        if (/@media|@supports/.test(oku(path.join(D, "degiskenler.css")) ?? "")) s.push("degiskenler.css: only :root and [data-kiyafet=…] blocks");
        for (const x of degis) {
          for (const c of CEKIRDEK) if (isik(x.v[c]) === null) s.push(`${x.ad}: --${c} is missing or not #rrggbb`);
          for (const [a, b, e] of [["metin", "zemin", 7], ["metin", "yuzey", 7], ["ikincil", "zemin", 4.5], ["ikincil", "yuzey", 4.5], ["vurgu", "zemin", 4.5], ["vurgu", "yuzey", 4.5], ...[1, 2, 3, 4].map((i) => [`seri-${i}`, "yuzey", 3])]) { const o = karsitlik(x.v[a], x.v[b]); if (o !== null && o < e) s.push(`${x.ad}: --${a} / --${b} contrast is ${o.toFixed(1)}, at least ${e} is needed`); }
        }
        try { const j = JSON.parse(oku(path.join(D, "site.json"))); if (!j.ad?.trim() || !Array.isArray(j.komsular) || !Array.isArray(j.baglantilar)) s.push("site.json: ad, komsular[], baglantilar[] are required"); if (j.dil !== undefined && !Object.hasOwn(DILLER, j.dil)) s.push(`site.json: dil must be one of ${Object.keys(DILLER).join(", ")}`); s.push(...bolumSorunlari(j.bolumler)); } catch { s.push("site.json is broken or missing"); }
        const css = (oku(path.join(D, "degiskenler.css")) ?? "").toLowerCase(), eksik = [...new Set([...tarif.matchAll(/#[0-9a-f]{6}\b/gi)].map((x) => x[0].toLowerCase()))].filter((x) => !css.includes(x)); if (eksik.length) s.push(`a colour in the recipe is not in degiskenler.css: ${eksik.join(", ")}`);
      }
      const gerek = { ana: [/\{\{\s*#\s*(tum_)?yazilar/, "{{#yazilar}} or {{#tum_yazilar}}, which show the posts,"], liste: [/\{\{\s*#\s*(yazilar|yillar)/, "{{#yazilar}} or {{#yillar}}"], eksayfa: [/\S/, "some content"], yazi: [/\{\{\{\s*govde\s*\}\}\}/, "{{{govde}}}"] }[H.tur === "tekyazi" ? "yazi" : H.tur], sh = oku(path.join(D, "sayfa.html"));
      if (gerek && !(H.tur === "tekyazi" && sh === null) && !gerek[0].test(sh ?? "")) s.push(`sayfa.html: ${gerek[1]} is required`);
      for (const [f, m] of hepsi) if (f.endsWith(".html")) try { ayristir(m); } catch (e) { s.push(`${f}: ${e.message}`); }
      if (!s.length && uret) s.push(...uret(ust));
      return s;
    },
    adayYap(h, { ozet, genis, onarim }) {
      const H = hedef(h), t = JSON.parse(oku(tabanYolu(h)) ?? "null"); if (!t) throw new Hata(422, `First: ./bahce workshop ${gorunen(h)}`);
      if (!ozet?.trim()) throw new Hata(400, "--summary is required");
      const simdi = ozut(I, H), yeni = ozut(A, H), tarif = oku(path.join(A, H.tarif)) ?? "", son = kilit()[h]?.tarif ?? "";
      if (JSON.stringify(simdi) !== JSON.stringify(t.kod)) throw new Hata(409, `The live code changed meanwhile. Start over with ./bahce workshop ${gorunen(h)} --new`);
      const degisen = [...new Set([...Object.keys(simdi), ...Object.keys(yeni)])].filter((f) => simdi[f] !== yeni[f]);
      if (!degisen.length) throw new Hata(422, `The code is the same. If the recipe change does not affect it: ./bahce same ${gorunen(h)} --reason "…"`);
      if (!tarif.trim()) throw new Hata(422, `The recipe is empty. First describe the result in plain language in veri/atolye/${H.tarif}`);
      if (tarif.includes("%%")) throw new Hata(422, "A %% note is left in the recipe: do what it asks, delete it, and write a sentence describing the result in its place");
      const tf = fark(son, tarif).filter(([k, s]) => k !== " " && s.trim()).length;
      if (sade(tarif) === sade(son) && !onarim) throw new Hata(422, `Code cannot change without the recipe. Write the request into veri/atolye/${H.tarif}; if you are only repairing a bug, use --repair "why"`);
      const olcu = degisen.map((f) => { if (/woff2$/.test(f)) return { f, art: 0, eks: 0 }; const e = oku(path.join(I, H.dizin, f)) ?? "", y = fark(e, oku(path.join(A, H.dizin, f)) ?? ""), n = e ? e.split("\n").length : 0; return { f, art: y.filter((x) => x[0] === "+").length, eks: y.filter((x) => x[0] === "-").length, n }; });
      const uretilmis = H.tur === "figur" && Object.hasOwn(yeni, "kaynak.mjs"); // index.html betikten çıkıyorsa ölçü betiktir
      const buyuk = olcu.filter((x) => !(uretilmis && x.f === "index.html") && x.n > 20 && x.eks / x.n > .35); if (buyuk.length && tf <= 6 && !genis) throw new Hata(422, `${tf} recipe lines changed, but ${buyuk.map((x) => `${Math.round((x.eks / x.n) * 100)}% of ${x.f}`).join(", ")} was rewritten. Change only the lines you need (if it is necessary, --broad "why")`);
      const s = T.denet(h, [A]); if (s.length) throw new Hata(422, `The checks failed:\n- ${s.join("\n- ")}`);
      for (const x of T.adaylar(h)) T.isaretle(x.id, "eskidi");
      const id = `${Date.now().toString(36)}${randomBytes(2).toString("hex")}`, D = path.join(adayDizin(id), "icerik"); kopyala(A, D, H); yaz(path.join(D, H.tarif), tarif);
      const o = { id, hedef: h, baslik: T.tarif(h).baslik, ozet: ozet.trim().slice(0, 400), genis: genis || null, onarim: onarim || null, taban: t, olcu, tarifDegisti: sha(tarif) !== t.tarif, tarifFarki: farkMetni(son, tarif).slice(0, 4000), durum: "bekliyor", zaman: new Date().toISOString() };
      yaz(path.join(adayDizin(id), "aday.json"), JSON.stringify(o, null, 1)); T.atolyeSil(h); return o;
    },
    aday(id) { const o = JSON.parse(oku(path.join(adayDizin(id), "aday.json")) ?? "null"); if (!o) throw new Hata(404, _`No such candidate`); return o; },
    adaylar(h, durum = "bekliyor") { return fs.readdirSync(AD).flatMap((id) => { try { return [T.aday(id)]; } catch { return []; } }).filter((o) => (!h || o.hedef === h) && (!durum || o.durum === durum)).sort((a, b) => a.zaman.localeCompare(b.zaman)); },
    isaretle(id, durum, neden = "") { yaz(path.join(adayDizin(id), "aday.json"), JSON.stringify({ ...T.aday(id), durum, neden: String(neden).slice(0, 500) }, null, 1)); },
    kabul(id) {
      const o = T.aday(id), H = hedef(o.hedef), D = path.join(adayDizin(id), "icerik"); if (o.durum !== "bekliyor") throw new Hata(404, _`This candidate is no longer waiting`);
      if (JSON.stringify(ozut(I, H)) !== JSON.stringify(o.taban.kod)) throw new Hata(409, _`This page's code changed while the candidate was being made; reject it and ask again`);
      const canli = oku(path.join(I, H.tarif)); if (o.tarifDegisti && sha(canli ?? "") !== o.taban.tarif) throw new Hata(409, _`You changed the recipe too; reject this and ask again`);
      const s = T.denet(o.hedef, [D]); if (s.length) throw new Hata(422, _`The candidate no longer passes the checks: ${s[0]}`);
      const g = path.join(G, o.hedef.replace(":", "_"), String(Date.now())); kopyala(I, path.join(g, "icerik"), H); yaz(path.join(g, "bilgi.json"), JSON.stringify({ tarif: canli, kilit: kilit()[o.hedef] ?? null }));
      kopyala(D, I, H); const tarif = oku(path.join(D, H.tarif)); if (o.tarifDegisti) yaz(path.join(I, H.tarif), tarif);
      kilitYaz(o.hedef, { tarif, kod: ozut(I, H), zaman: new Date().toISOString() }); T.isaretle(id, "kabul"); return o;
    },
    geriAl(h) {
      const H = hedef(h), k = path.join(G, h.replace(":", "_")); let l = []; try { l = fs.readdirSync(k).sort(); } catch { /* geçmiş yok */ } if (!l.length) throw new Hata(404, _`There is no earlier version to go back to`);
      const g = path.join(k, l.at(-1)), b = JSON.parse(oku(path.join(g, "bilgi.json"))); if (!dosyalar(path.join(g, "icerik"), H).length && !["tekyazi", "eksayfa"].includes(H.tur)) throw new Hata(422, _`This is the first version; there is nothing before it`);
      kopyala(path.join(g, "icerik"), I, H); if (b.tarif !== null) yaz(path.join(I, H.tarif), b.tarif); const v = kilit(); if (b.kilit) v[h] = b.kilit; else delete v[h]; yaz(KILIT, JSON.stringify(v, null, 1)); fs.rmSync(g, { recursive: true });
    },
    /** İlk kurulum: eksik tarif ve kodları tohumdan getirir, var olana dokunmaz. tohum/ İngilizcedir; tohum/tr yalnız farklı dosyaları taşır. */
    tohumla(T0, istenen) {
      const d0 = T.bul("kod/site/site.json") ? T.site().dil : Object.hasOwn(DILLER, istenen ?? "en") ? istenen ?? "en" : "en", ust = path.join(T0, d0), k = kilit(); dilSec(d0); for (const h of Object.keys(SABIT)) { const H = hedef(h); if (dosyalar(I, H).length) continue; kopyala(T0, I, H); for (const f of dosyalar(ust, H)) fs.copyFileSync(path.join(ust, H.dizin, f), path.join(I, H.dizin, f)); const m = oku(path.join(ust, H.tarif)) ?? oku(path.join(T0, H.tarif)); if (!fs.existsSync(path.join(I, H.tarif))) yaz(path.join(I, H.tarif), m); k[h] = { tarif: m, kod: ozut(I, H), zaman: new Date().toISOString() }; } yaz(KILIT, JSON.stringify(k, null, 1));
    },
    /** Dil değiştirir. Elle ya da ajanla değişmemiş başlangıç sayfaları yeni dildekiyle değişir; kendi tasarımına dokunulmaz. */
    dilDegistir(T0, yeni) {
      if (!Object.hasOwn(DILLER, yeni)) throw new Hata(400, `Languages: ${Object.keys(DILLER).join(", ")}`);
      const eski = T.site().dil, tohum = (d, H) => { const o = {}; for (const k of [T0, path.join(T0, d)]) { for (const f of dosyalar(k, H)) o[f] = fs.readFileSync(path.join(k, H.dizin, f)); o.tarif = oku(path.join(k, H.tarif)) ?? o.tarif; } return o; };
      const ayniMi = (h) => { const H = hedef(h), { tarif, ...kod } = tohum(eski, H); return tarif === oku(path.join(I, H.tarif)) && JSON.stringify(ozut(I, H)) === JSON.stringify(Object.fromEntries(Object.keys(kod).sort().map((f) => [f, sha(kod[f])]))); };
      const el = Object.keys(SABIT), degisen = ayniMi("site") ? el.filter(ayniMi) : [];
      for (const h of degisen) { const H = hedef(h), { tarif, ...kod } = tohum(yeni, H); for (const [f, v] of Object.entries(kod)) yaz(path.join(I, H.dizin, f), v); yaz(path.join(I, H.tarif), tarif); T.kilitle(h); }
      if (!degisen.length) { const f = path.join(I, "kod/site/site.json"), k = kilit().site; yaz(f, `${JSON.stringify({ dil: yeni, ...JSON.parse(oku(f)), ...{ dil: yeni } }, null, 2)}\n`); if (k) kilitYaz("site", { ...k, kod: ozut(I, hedef("site")) }); }
      dilSec(yeni); return { degisen, kalan: el.filter((h) => !degisen.includes(h)) };
    },
  };
  return T;
}
