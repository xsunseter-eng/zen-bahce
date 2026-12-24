import { EditorState, Compartment, StateField, RangeSetBuilder, Prec } from "@codemirror/state";
import { EditorView, keymap, drawSelection, Decoration, placeholder, ViewPlugin } from "@codemirror/view";
import { history, historyKeymap, defaultKeymap, indentWithTab, undo, redo } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { autocompletion, completionStatus, completionKeymap, closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { search, searchKeymap, openSearchPanel } from "@codemirror/search";
import { vim, getCM } from "@replit/codemirror-vim";
import { tags as t } from "@lezer/highlight";
import { notlariBul, kelime, TURLER, OLGUNLUK } from "../src/metin.mjs";
import { _, adi, dil, kucult } from "../src/dil.mjs";
import { D, alan, yenile, goster, hucreNo, dikey } from "./defter.js";
import { ipucuKur } from "./ipucu.js";

const ADSIZ = ["Untitled", "Adsız"];
const $ = (s) => document.querySelector(s), S = { slug: null, surum: null, meta: {}, kirli: false, yazilar: [], oneriler: [], adaylar: [], tarif: null };
const el = (ad, oz = {}, ...c) => { const e = document.createElement(ad); for (const [k, v] of Object.entries(oz)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k in e && k !== "list" ? (e[k] = v) : e.setAttribute(k, v); e.append(...c.filter((x) => x != null)); return e; };
const ayar = (k, v) => { const a = JSON.parse(localStorage.getItem("masa:ayar") || "{}"); if (v === undefined) return a[k]; a[k] = v; localStorage.setItem("masa:ayar", JSON.stringify(a)); };
let durumZ;
const soyle = (m, kal) => { $("#durum").textContent = m; clearTimeout(durumZ); if (!kal) durumZ = setTimeout(() => { $("#durum").textContent = ""; }, 4500); };
async function api(yol, oz = {}) {
  const r = await fetch(`/api/${yol}`, { ...oz, headers: { "x-bahce": "1" }, body: oz.body === undefined || oz.body instanceof Blob ? oz.body : JSON.stringify(oz.body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.hata || _`Could not reach the server`), { kod: r.status, ek: j.ek }); return j;
}
const dene = (f) => async (...a) => { try { return await f(...a); } catch (e) { soyle(e.message); } };

// --- düzenleyici ---
const notIsaret = StateField.define({ create: (s) => isaretle(s), update: (v, tr) => (tr.docChanged ? isaretle(tr.state) : v), provide: (f) => EditorView.decorations.from(f) });
function isaretle(s) { const b = new RangeSetBuilder(); for (const n of notlariBul(s.doc.toString())) b.add(n.bas, n.son, Decoration.mark({ class: !n.kapali ? "cm-acik" : n.ozel ? "cm-ozel" : "cm-not" })); return b.finish(); }
const odakEklenti = ViewPlugin.fromClass(class {
  constructor(v) { this.yap(v); } update(u) { if (u.docChanged || u.selectionSet || u.viewportChanged) this.yap(u.view); }
  yap(v) {
    const d = v.state.doc, h = d.lineAt(v.state.selection.main.head); let a = h.number, z = h.number;
    while (a > 1 && d.line(a - 1).text.trim()) a--; while (z < d.lines && d.line(z + 1).text.trim()) z++;
    const b = new RangeSetBuilder();
    for (const r of v.visibleRanges) for (let p = r.from; p <= r.to;) { const l = d.lineAt(p); if (l.number < a || l.number > z) b.add(l.from, l.from, Decoration.line({ class: "cm-sonuk" })); p = l.to + 1; }
    this.decorations = b.finish();
  }
}, { decorations: (x) => x.decorations });
const renk = HighlightStyle.define([
  { tag: t.heading1, fontSize: "1.5em", fontWeight: "650" }, { tag: t.heading2, fontSize: "1.28em", fontWeight: "650" }, { tag: t.heading, fontWeight: "650" },
  { tag: t.strong, fontWeight: "700" }, { tag: t.emphasis, fontStyle: "italic" }, { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: [t.processingInstruction, t.url, t.contentSeparator], color: "var(--silik)" }, { tag: t.monospace, fontFamily: "ui-monospace, monospace", fontSize: ".88em" }, { tag: t.link, color: "var(--yosun)" }, { tag: t.quote, color: "var(--ikincil)" }]);
const odakK = new Compartment(), vimK = new Compartment();
const NOTLAR = [[_`chart: `, _`ask for a chart of data or a function`], [_`figure: `, _`ask for an interactive figure or drawing`], [_`style: `, _`change how this post looks`], [_`expand: `, _`develop this idea`], [_`fix: `, _`correct language or logic`], [_`source: `, _`find a source in your files`], [_`link: `, _`link related posts`], [_`question: `, _`ask the agent`], ["! ", _`a note to yourself, the agent skips it`]];
function tamamla(c) {
  let m = c.matchBefore(/\[\[[^\]\n]*/);
  if (m) return { from: m.from + 2, options: S.yazilar.filter((y) => y.slug !== S.slug).map((y) => ({ label: y.meta.baslik, detail: y.yayinda ? "" : _`draft`, apply: (v, _, a, b) => { const x = v.state.sliceDoc(b, b + 2) === "]]" ? 2 : 0, s = `${y.slug}|${y.meta.baslik}]]`; v.dispatch({ changes: { from: a, to: b + x, insert: s }, selection: { anchor: a + s.length } }); } })), validFor: /^[^\]\n]*$/ };
  m = c.matchBefore(/%%[\p{L}!]*/u);
  if (m && notlariBul(c.state.doc.toString()).some((n) => n.bas === m.from)) return { from: m.from + 2, options: NOTLAR.map(([label, detail], i) => ({ label: label.trim(), detail, apply: label, boost: -i })), validFor: /^[\p{L}!]*$/u };
  return null;
}
const sarmala = (a, b = a) => (v) => { const s = v.state.selection.main, m = v.state.sliceDoc(s.from, s.to); v.dispatch({ changes: { from: s.from, to: s.to, insert: a + m + b }, selection: { anchor: s.from + a.length, head: s.from + a.length + m.length }, scrollIntoView: true }); return true; };
const FOTO = /\.(jpe?g|png|webp|avif|heic|heif|bmp|tiff?)$/i, betik = (u) => new Promise((c, x) => document.head.append(el("script", { src: u, onload: c, onerror: () => x(new Error(_`Could not load the decoder`)) })));
/** Fotoğrafı yönüne göre çevirir, en çok 2400 piksele indirir ve konum dahil bütün üst bilgisini atar. */
async function hazirla(f) {
  const ad = f.name || "yapistirilan.png"; if (/\.svg$|\.gif$/i.test(ad)) return { ad, f };
  if (/\.(mp4|m4v|mov|webm)$/i.test(ad)) { const v = el("video", { preload: "metadata", src: URL.createObjectURL(f) }), o = await new Promise((c) => { v.onloadedmetadata = () => c([v.videoWidth, v.videoHeight]); v.onerror = () => c([0, 0]); setTimeout(() => c([0, 0]), 6000); }); URL.revokeObjectURL(v.src); return { ad, f, en: o[0], boy: o[1], uyari: o[0] ? "" : _`The browser could not open this video, so some readers may not either. MP4 (H.264) is safe.` }; }
  if (!FOTO.test(ad)) return { ad, f };
  let g; try { g = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch { if (!/\.hei[cf]$/i.test(ad)) throw new Error(_`Could not open ${ad}`); if (!window.heicCoz) { soyle(_`Decoding the iPhone photo…`, true); await betik("/varlik/heic.js"); } g = await window.heicCoz(f); }
  const o = Math.min(1, 2400 / Math.max(g.width, g.height)), t = el("canvas", { width: Math.round(g.width * o), height: Math.round(g.height * o) }), c = t.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(g, 0, 0, t.width, t.height);
  const ekran = /\.png$/i.test(ad), b = await new Promise((q) => t.toBlob(q, ekran ? "image/png" : "image/webp", .86)), k = ekran && b.size > 1.5e6 ? await new Promise((q) => t.toBlob(q, "image/webp", .9)) : b;
  return { ad: ad.replace(/\.\w+$/, k.type === "image/png" ? ".png" : k.type === "image/webp" ? ".webp" : ".jpg"), f: k, en: t.width, boy: t.height };
}
const yukle = dene(async (dosyalar, konum) => {
  if (!S.slug) return; if (S.tarif) throw new Error(_`Photos go into posts, not recipes`); const l = [], slug = S.slug; let uyari = "";
  for (const [i, f] of dosyalar.entries()) { soyle(_`Uploading… ${i + 1}/${dosyalar.length}`, true); const h = await hazirla(f), r = await api(`medya?ad=${encodeURIComponent(h.ad)}${h.en ? `&en=${h.en}&boy=${h.boy}` : ""}`, { method: "POST", body: h.f }); l.push(`![[${r.ad}|]]`); uyari ||= h.uyari; }
  if (S.slug !== slug) throw new Error(_`Uploaded, but you switched posts; drop the file again`); komutBitir(); if (D.acik) { const c = hepsi()[hucreNo(ed.state, Math.min(konum ?? ed.state.selection.main.head, ed.state.doc.length))], k = konum ?? ed.state.selection.main.head; if (c && c.bas <= k && c.son >= k) konum = c.son; } const d = ed.state.doc, p = Math.min(konum ?? ed.state.selection.main.head, d.length), q = d.lineAt(p), bos = !q.length, a = bos ? q.from : q.to;
  const on = bos ? (q.number > 1 && d.line(q.number - 1).length ? "\n" : "") : "\n\n", s = l.join("\n"), arka = q.number < d.lines && d.line(q.number + 1).length ? "\n" : "";
  ed.dispatch({ changes: { from: a, insert: on + s + arka }, selection: { anchor: a + on.length + l[0].length - 2 }, scrollIntoView: true }); ed.focus(); soyle(uyari || (l.length > 1 ? _`Added as a row. The cursor is in the first caption.` : _`Added. The cursor is in the caption.`), !!uyari);
});
const dosyaSec = () => { const i = el("input", { type: "file", multiple: true, accept: "image/*,.heic,.heif,video/*,audio/*,.pdf,.csv,.txt,.zip" }); i.onchange = () => yukle([...i.files]); i.click(); };
const oto = (v) => ayar("vim") || completionStatus(v.state) === "active";
const ed = new EditorView({ parent: $("#metin") });
const eklentiler = [
  vimK.of(ayar("vim") ? vim() : []), history(), drawSelection(), EditorView.lineWrapping, closeBrackets(), search({ top: false }), markdown({ base: markdownLanguage }), syntaxHighlighting(renk), notIsaret,
  alan, Prec.highest(keymap.of([{ key: "ArrowUp", run: (v) => !oto(v) && dikey(-1)(v) }, { key: "ArrowDown", run: (v) => !oto(v) && dikey(1)(v) }, { key: "Shift-Enter", run: () => { ilerle(); return true; } }])),
  odakK.of(ayar("odak") === false ? [] : odakEklenti), placeholder(_`Write…`), autocompletion({ override: [tamamla], icons: false }),
  Prec.high(keymap.of([{ key: "Mod-b", run: sarmala("**") }, { key: "Mod-i", run: sarmala("*") }, { key: "Mod-m", run: sarmala("%% ", " %%") }, { key: "Mod-e", run: sarmala("$") }])),
  keymap.of([...closeBracketsKeymap, ...completionKeymap, ...searchKeymap, ...historyKeymap, ...defaultKeymap, indentWithTab]),
  EditorView.contentAttributes.of({ "aria-label": _`Post`, spellcheck: "true", lang: dil() }),
  EditorView.domEventHandlers({ beforeinput: (e, v) => { /* çok satırlı giriş (dikte, IME, otomatik doldurma): tarayıcı hücre bileşenlerinin arasını bozmasın */ if (!/^insert(Text|ReplacementText|FromYank)$/.test(e.inputType) || !/\n/.test(e.data ?? "")) return false; e.preventDefault(); v.dispatch(v.state.replaceSelection(e.data.replace(/\r\n?/g, "\n")), { userEvent: "input.type", scrollIntoView: true }); return true; }, paste: (e) => { const f = [...e.clipboardData.files]; if (!f.length) return false; e.preventDefault(); yukle(f); return true; }, drop: (e, v) => { const f = [...e.dataTransfer.files]; if (!f.length) return false; e.preventDefault(); yukle(f, v.posAtCoords({ x: e.clientX, y: e.clientY })); return true; } }),
  EditorView.updateListener.of((u) => {
    if (u.docChanged && !u.transactions.some((x) => x.isUserEvent("sunucu"))) degisti();
    if ((u.docChanged || u.selectionSet) && ayar("daktilo") !== false && !u.transactions.some((x) => x.isUserEvent("select.pointer") || x.isUserEvent("sunucu"))) requestAnimationFrame(ortala);
  })];
function ortala() { const k = ed.coordsAtPos(ed.state.selection.main.head), m = $("#masa"); if (k && !D.komut) m.scrollTop += (k.top + k.bottom) / 2 - innerHeight * .46; }
const metin = () => ed.state.doc.toString();
function metniKoy(s) { // yalnız değişen aralığı değiştir: imleç ve geri alma geçmişi yaşasın
  const e = metin(); if (e === s) return; let a = 0, x = e.length, y = s.length;
  while (a < x && a < y && e[a] === s[a]) a++; while (x > a && y > a && e[x - 1] === s[y - 1]) { x--; y--; }
  ed.dispatch({ changes: { from: a, to: x, insert: s.slice(a, y) }, userEvent: "sunucu" });
}

// --- kayıt: 700 ms sonra sunucuya, her tuşta yerel kopyaya ---
let zam, sirada = Promise.resolve();
const yerel = () => `masa:yedek:${S.slug}`;
const taslak = () => S.tarif ? { govde: metin(), temel: S.surum, meta: S.meta } : ({ meta: { ...S.meta, baslik: $("#baslik").value.replace(/\n/g, " ") }, govde: metin(), temel: S.surum });
function degisti() { if (!S.slug) return; S.kirli = true; try { localStorage.setItem(yerel(), JSON.stringify(taslak())); } catch { /* alan dolu olabilir */ } clearTimeout(zam); zam = setTimeout(kaydet, 700); }
const kaydet = () => (sirada = sirada.then(async () => {
  clearTimeout(zam); if (!S.kirli || S.catisma) return !S.catisma;
  const g = taslak(), slug = S.slug, anahtar = yerel(); S.kirli = false;
  try { const z = await api(slug.startsWith("tarif:") ? `tarif/${slug.slice(6)}` : `yazi/${slug}`, { method: "PUT", body: g }); if (S.slug === slug) { S.surum = z.surum; S.yayinda = z.yayinda; if (!S.kirli) localStorage.removeItem(anahtar); } document.body.classList.remove("cevrimdisi"); return true; } catch (e) {
    S.kirli = true;
    if (e.kod === 409) { S.catisma = slug.startsWith("tarif:") ? tarifYazi(e.ek) : e.ek; catisma(); } else { document.body.classList.add("cevrimdisi"); soyle(_`Could not reach the server. Your text is safe in this browser.`, true); zam = setTimeout(kaydet, 5000); }
    return false;
  }
}));
function catisma() {
  kutu(_`This post was also changed elsewhere`, el("p", {}, _`Which version should stay? The other may not be in the saved history yet; if you are not sure, copy your text first.`),
    el("div", { className: "dugmeler" }, el("button", { onclick: () => { S.surum = S.catisma.surum; S.catisma = null; S.kirli = true; kapat(); kaydet(); } }, _`Keep mine`),
      el("button", { onclick: () => { const z = S.catisma; S.catisma = null; localStorage.removeItem(yerel()); koy(z); kapat(); } }, _`Take the server's`), el("button", { onclick: () => navigator.clipboard?.writeText(metin()).then(() => soyle(_`Copied`)) ?? soyle(_`Select the text and copy it with Ctrl+C`) }, _`Copy mine`)));
}
const tarifYazi = (t) => ({ slug: `tarif:${t.hedef}`, surum: t.surum, meta: { baslik: t.baslik }, govde: t.metin, yayinda: false });
function koy(z) {
  D.komut = false; D.oneriler = []; S.oneriler = []; S.tarif = z.slug.startsWith("tarif:") ? z.slug.slice(6) : null; D.tarif = !!S.tarif; $("#baslik").readOnly = !!S.tarif; document.body.classList.toggle("tarifte", !!S.tarif);
  Object.assign(S, { slug: z.slug, surum: z.surum, meta: z.meta, yayinda: z.yayinda, kirli: false, catisma: null });
  $("#baslik").value = ADSIZ.includes(z.meta.baslik) ? "" : z.meta.baslik; boyla();
  ed.setState(EditorState.create({ doc: z.govde, extensions: eklentiler, selection: { anchor: z.govde.trimEnd().length } })); document.title = z.meta.baslik; location.hash = z.slug; ayar("son", z.slug);
}
const ac = dene(async (slug) => {
  if (!(await kaydet()) && S.slug) return;
  const z = slug.startsWith("tarif:") ? tarifYazi(await api(`tarif/${slug.slice(6)}`)) : await api(`yazi/${slug}`); koy(z);
  const y = JSON.parse(localStorage.getItem(yerel()) || "null");
  if (y && (y.govde !== z.govde || y.meta.baslik !== z.meta.baslik)) { metniKoy(y.govde); $("#baslik").value = y.meta.baslik; S.meta = y.meta; S.surum = y.temel; S.kirli = true; soyle(_`Your unsaved text is back`); kaydet(); }
  if (!$("#gor").hidden) gorKapat(); await tazele(); (ADSIZ.includes(S.meta.baslik) ? $("#baslik") : ed).focus(); requestAnimationFrame(ortala);
});
const yeni = dene(async () => { if (!(await kaydet()) && S.slug) return; kutu(_`New post`, form([["baslik", _`Title`, ""]], async (g) => { const z = await api("yazilar", { method: "POST", body: g }); kapat(); await ac(z.slug); ed.focus(); }, _`Start writing`)); });

// --- kutular ---
let geriOdak;
function kutu(ad, ...c) { if ($("#perde").hidden) geriOdak = document.activeElement; $("#kutu").replaceChildren(el("h2", { id: "kutu-ad" }, ad), ...c); $("#kutu").setAttribute("aria-labelledby", "kutu-ad"); $("#perde").hidden = false; ($("#kutu input, #kutu select, #kutu button"))?.focus(); }
function kapat() { $("#perde").hidden = true; (geriOdak?.isConnected && geriOdak !== document.body ? geriOdak : ed).focus(); }
function form(alanlar, bitti, dugme = _`Save`) {
  return el("form", { onsubmit: dene(async (e) => { e.preventDefault(); await bitti(Object.fromEntries(new FormData(e.target))); }) },
    ...alanlar.map(([ad, etiket, deger, secenek]) => el("label", {}, el("span", {}, etiket), secenek ? el("select", { name: ad }, ...secenek.map((o) => el("option", { value: o, selected: o === deger }, adi(o)))) : el("input", { name: ad, value: deger ?? "", autocomplete: "off" }))), el("div", { className: "dugmeler" }, el("button", { type: "submit" }, dugme)));
}
const yazida = (f) => (...a) => (S.tarif ? soyle(_`This is a recipe. Press Ctrl+O to go back to a post.`) : f(...a));
const bilgiler = yazida(() => kutu(_`Post details`, form([["tur", _`Type`, S.meta.tur, TURLER], ["olgunluk", _`Maturity`, S.meta.olgunluk, OLGUNLUK], ["etiketler", _`Tags, separated by commas`, (S.meta.etiketler || []).join(", ")], ["dizi", _`Series`, S.meta.dizi], ["sira", _`Place in the series`, S.meta.sira], ["ozet", _`Summary`, S.meta.ozet]], async (g) => { S.meta = { ...S.meta, ...g, etiketler: g.etiketler.split(",").map((x) => x.trim()).filter(Boolean) }; S.kirli = true; await kaydet(); kapat(); soyle(_`Details saved`); })));
const okurAdres = (y) => `http://${location.hostname}:${document.body.dataset.okur}/${y}`;
const yayinla = yazida(dene(async () => { if (!(await kaydet())) return; const z = await api(`yazi/${S.slug}/yayinla`, { method: "POST" }); S.surum = z.surum; S.meta = z.meta; S.yayinda = true; soyle(_`Published`); tazele(); }));
const geriCek = yazida(dene(async () => { await api(`yazi/${S.slug}/geri-cek`, { method: "POST" }); S.yayinda = false; soyle(_`Unpublished. Your draft is still here.`); }));
const sil = yazida(() => kutu(_`Move to the bin?`, el("p", {}, _`“${S.meta.baslik}” moves to the icerik/cop folder on the server.`), el("div", { className: "dugmeler" }, el("button", { onclick: dene(async () => { await kaydet(); await api(`yazi/${S.slug}`, { method: "DELETE" }); localStorage.removeItem(yerel()); S.slug = null; S.kirli = false; kapat(); await basla(); }) }, _`Move to bin`), el("button", { onclick: kapat }, _`Cancel`))));
async function tamEkran() { if (document.fullscreenElement) { navigator.keyboard?.unlock?.(); return document.exitFullscreen(); } await document.documentElement.requestFullscreen({ navigationUI: "hide" }); await navigator.keyboard?.lock?.().catch(() => {}); ed.focus(); }
const cevir = (k, ad, uygula) => () => { const v = ayar(k) === false; ayar(k, v); uygula?.(v); soyle(v ? _`${ad}: on` : _`${ad}: off`); };

// --- defter: komut kipi ve hücre işleri ---
const hepsi = () => ed.state.field(alan).h, tazeleDefter = () => { ed.dispatch({ effects: yenile.of(null) }); $("#kip").textContent = D.komut ? _`Cell mode: Enter edit, A/B add, M note, ? keys` : ""; };
function komutaGec(i = hucreNo(ed.state)) { if (!D.acik) return; D.komut = true; D.secili = i; $("#masa").focus({ preventScroll: true }); tazeleDefter(); gorunur(); }
function komutBitir() { if (!D.komut) return; D.komut = false; tazeleDefter(); }
const gorunur = () => requestAnimationFrame(() => $(".hucre.secili")?.scrollIntoView({ block: "nearest" }));
const sec = (i) => { D.secili = Math.max(0, Math.min(hepsi().length - 1, i)); tazeleDefter(); gorunur(); };
function duzenle(i = D.secili, son = false) { const c = hepsi()[i]; D.komut = false; ed.dispatch({ effects: yenile.of(null), ...(c ? { selection: { anchor: son ? c.son : c.bas } } : {}), scrollIntoView: true }); tazeleDefter(); ed.focus(); }
function ekle(i, metinYeni = "", ic = 0) { // i. hücreden önce yeni hücre; i = hücre sayısı ise sona
  const h = hepsi(), c = h[i], d = ed.state.doc; D.komut = false;
  if (c) ed.dispatch({ changes: { from: c.bas, insert: `${metinYeni}\n\n` }, selection: { anchor: c.bas + ic }, scrollIntoView: true });
  else { const p = h.at(-1)?.son ?? 0, on = p ? "\n\n" : ""; ed.dispatch({ changes: { from: p, to: d.length, insert: on + metinYeni }, selection: { anchor: p + on.length + ic }, scrollIntoView: true }); }
  tazeleDefter(); ed.focus();
}
const ilerle = () => { const i = hucreNo(ed.state); if (!D.acik) return; if (i + 1 < hepsi().length) duzenle(i + 1); else if (metin().trim()) ekle(hepsi().length); };
function hucreSil(i) { const h = hepsi(), c = h[i]; if (!c) return; const n = h[i + 1], a = n ? c.bas : h[i - 1]?.son ?? 0; ed.dispatch({ changes: { from: a, to: n ? n.bas : ed.state.doc.length } }); sec(Math.min(i, hepsi().length - 1)); soyle(_`Cell deleted. Z brings it back.`); }
function tasi(i, y) { const h = hepsi(), a = h[Math.min(i, i + y)], b = h[Math.max(i, i + y)]; if (!a || !b || a === b || !h[i + y]) return; const m = metin(); ed.dispatch({ changes: { from: a.bas, to: b.son, insert: m.slice(b.bas, b.son) + m.slice(a.son, b.bas) + m.slice(a.bas, a.son) } }); sec(i + y); }
D.tiklandi = (v, dom, yer) => {
  const p = v.posAtDOM(dom), i = Math.max(0, hepsi().findIndex((c) => c.bas === p)), c = hepsi()[i]; if (!c) return; let x = c.bas;
  if (yer?.offsetNode?.nodeType === 3) { const t = yer.offsetNode.data, b = Math.max(0, yer.offset - 14), q = metin().slice(c.bas, c.son).indexOf(t.slice(b, yer.offset + 6)); if (q >= 0) x = c.bas + q + yer.offset - b; }
  D.komut = false; v.dispatch({ selection: { anchor: x }, effects: yenile.of(null), userEvent: "select.pointer" }); tazeleDefter(); v.focus();
};
D.bag = (a) => { const m = /^\/([a-z0-9-]+)$/.exec(a.getAttribute("href")); if (m) ac(m[1]); else window.open(a.href, "_blank", "noopener"); };
const GRAFIK = dil() === "tr" ? '```grafik\nbaşlık: \nx: zaman (s) 0..10\ny: konum (m)\nçizgi "ad": 2x\n```' : '```chart\ntitle: \nx: time (s) 0..10\ny: position (m)\nline "name": 2x\n```', TUSLAR = [["Enter", _`Edit the cell`], ["Esc", _`From editing to cell mode`], ["Shift+Enter", _`Render, go to the next`], [_`↑ ↓ or K J`, _`Move between cells`], ["A / B", _`Cell above / below`], ["M", _`Note to the agent`], ["G", _`Ask the agent for a chart`], ["F", _`Photo or file`], ["Y / N", _`Accept / reject the proposal below`], ["Alt+↑ ↓", _`Move the cell`], ["D D", _`Delete the cell`], ["Z", _`Undo`], ["Ctrl+J", _`Next proposal`], ["Ctrl+Enter", _`Send notes to the agent`]];
const tuslar = () => kutu(_`Cell keys`, el("ul", { className: "tuslar" }, ...TUSLAR.map(([k, a]) => el("li", {}, el("span", {}, a), el("kbd", {}, k)))), el("div", { className: "dugmeler" }, el("button", { onclick: kapat }, _`OK`)));
const seciliOneri = () => { const h = hepsi(), c = h[D.secili]; return D.oneriler.find((o) => { const p = metin().indexOf(o.eski); return p >= 0 && h.findLast((x) => x.bas <= p) === c; }); };
let sonD = 0;
function komutTusu(e) {
  if (e.ctrlKey || e.metaKey) return false; const k = e.key.toLowerCase(), i = D.secili, n = hepsi().length;
  if (e.altKey) { if (k === "arrowup" || k === "arrowdown") { tasi(i, k === "arrowup" ? -1 : 1); return true; } return false; }
  const o = { arrowdown: () => sec(i + 1), j: () => sec(i + 1), arrowup: () => (i ? sec(i - 1) : (komutBitir(), $("#baslik").focus())), k: () => sec(i - 1), home: () => sec(0), end: () => sec(n - 1), enter: () => (e.shiftKey ? (i + 1 < n ? sec(i + 1) : ekle(n)) : n ? duzenle(i, true) : ekle(0)), i: () => duzenle(i, true), a: () => ekle(i), b: () => ekle(i + 1), m: () => ekle(i + 1, "%%  %%", 3), g: () => { const s = `%% ${adi("grafik")}:  %%`; ekle(i + 1, s, s.length - 3); }, f: dosyaSec, z: () => { undo(ed); sec(i); },
    d: () => { if (Date.now() - sonD < 700) { sonD = 0; hucreSil(i); } else sonD = Date.now(); }, delete: () => hucreSil(i), y: () => { const x = seciliOneri(); if (x) karar(x, "kabul"); else soyle(_`No proposal in this cell`); }, n: () => { const x = seciliOneri(); if (x) reddet(x); else soyle(_`No proposal in this cell`); }, "?": tuslar, escape: () => {} }[k];
  if (!o) return k.length === 1; o(); return true;
}

// --- sayfa görünümü: önizleme, şimdiki hal ve aday ---
const gece = matchMedia("(prefers-color-scheme: dark)"); let G = {}, KIYAFET = [{ id: "varsayilan", ad: "", koyu: false }];
const seciciler = (...l) => l.map(([etiket, deger, sec, degis]) => el("select", { "aria-label": etiket, onchange: (e) => { degis(e.target.value); gorCiz(); } }, ...sec.map(([v, a]) => el("option", { value: v, selected: v === deger }, a))));
let SITE = { bolumler: [] }; const arsiv = () => (SITE.bolumler.find((b) => !b.tur && !b.etiket && !b.dizi) ?? SITE.bolumler[0])?.yol ?? "/";
const varsayilanYol = (h) => ({ site: "/", ana: "/", liste: arsiv(), yok: "/olmayan/sayfa" })[h] ?? (h === "yazi" ? `/${(S.yazilar.find((y) => y.yayinda) ?? S.yazilar[0])?.slug ?? ""}` : h.startsWith("yazi:") ? `/${h.slice(5)}` : h.startsWith("sayfa:") ? `/${h.slice(6)}` : `/${S.yazilar.find((y) => y.figurler?.includes(h.slice(6)))?.slug ?? `figur/${h.slice(6)}/`}`);
const gorCiz = dene(async () => {
  const eskiF = $("#onizleme"), f = eskiF.cloneNode(false), a = G.aday; f.removeAttribute("src"); f.removeAttribute("srcdoc"); f.title = a ? _`Page candidate` : _`Preview`; f.classList.toggle("dar", !!G.dar);
  $("#gor-ust").replaceChildren(el("strong", {}, a ? a.baslik : G.yazi ? _`Preview` : _`Page`), a ? el("span", { className: "ozet" }, a.ozet) : el("span", { className: "ozet" }),
    ...(a ? [el("button", { "aria-pressed": String(G.kat === "canli"), onclick: () => { G.kat = "canli"; gorCiz(); } }, _`Current`), el("button", { "aria-pressed": String(G.kat !== "canli"), onclick: () => { G.kat = a.id; gorCiz(); } }, _`Candidate`)] : []),
    ...(G.yazi ? [] : seciciler([_`Page`, G.yol, [["/", _`Home page`], ...SITE.bolumler.map((b) => [b.yol, b.ad]), ["/olmayan/sayfa", _`Not found`], ...S.yazilar.map((y) => [`/${y.slug}`, y.meta.baslik]), ...(/^\/figur/.test(G.yol) ? [[G.yol, _`Figure only`]] : [])], (v) => { G.yol = v; }])),
    ...seciciler([_`Look`, G.kiyafet, KIYAFET.map((k) => [k.id, k.ad]), (v) => { G.kiyafet = v; }]), el("button", { "aria-pressed": String(!!G.dar), onclick: () => { G.dar = !G.dar; gorCiz(); } }, _`Phone`),
    ...(a ? [el("button", { className: "asil", onclick: () => adayKarar(a, "kabul") }, _`Accept`), el("button", { onclick: () => adayReddet(a) }, _`Reject`)] : []), el("button", { onclick: gorKapat }, _`Close`));
  if (G.yazi) { const r = await fetch(`/api/onizle/${S.slug}`, { method: "POST", headers: { "x-bahce": "1" }, body: JSON.stringify({ govde: metin(), baslik: $("#baslik").value, kiyafet: G.kiyafet }) }); f.srcdoc = await r.text(); }
  else { f.src = `/gor/${G.kat}/${encodeURIComponent(G.kiyafet)}${encodeURI(G.yol)}`; }
  eskiF.replaceWith(f);
});
const gorAc = (g) => { G = { kiyafet: D.kiyafet, kat: "canli", ...g }; $("#gor").hidden = false; $("#gor").focus(); return gorCiz(); };
const gorKapat = () => { $("#gor").hidden = true; $("#onizleme").replaceWith(Object.assign($("#onizleme").cloneNode(false), { srcdoc: "" })); (D.komut ? $("#masa") : ed).focus(); };
const onizle = () => (!$("#gor").hidden ? gorKapat() : S.tarif ? (() => { const a = S.adaylar.find((x) => x.hedef === S.tarif); return gorAc(a ? { aday: a, kat: a.id, yol: varsayilanYol(S.tarif) } : { yol: varsayilanYol(S.tarif) }); })() : gorAc({ yazi: true }));
const adayAc = (a = S.adaylar[0]) => a ? gorAc({ aday: a, kat: a.id, yol: varsayilanYol(a.hedef) }) : soyle(_`No page candidate is waiting`);
const adayKarar = dene(async (a, k, neden) => { await api(`aday/${a.id}`, { method: "POST", body: { karar: k, neden } }); if (k === "kabul") { await giysi(); if (S.tarif === a.hedef) { const t = await api(`tarif/${a.hedef}`); S.surum = t.surum; metniKoy(t.metin); } document.querySelectorAll(".hucre iframe").forEach((f) => { f.src += ""; }); } gorKapat(); await tazele(); if (!$("#ara").hidden) araCiz(); soyle(k === "kabul" ? _`It is live. With the recipe open, “Go back to the previous version” undoes it.` : _`Rejected. The agent will see why.`); });
const adayReddet = (a) => kutu(_`What was wrong?`, form([["neden", _`The agent reads this before the next try`, ""]], async (g) => { kapat(); await adayKarar(a, "ret", g.neden); }, _`Reject`));
const derlemeGeri = dene(async () => { if (!S.tarif) return soyle(_`Open the recipe first`); await api(`tarif/${S.tarif}/geri-al`, { method: "POST" }); const t = await api(`tarif/${S.tarif}`); S.surum = t.surum; metniKoy(t.metin); await giysi(); soyle(_`Back to the previous version`); });
/** Masadaki grafik ve figürler sitenin canlı renklerini kullanır. */
const giysi = async () => { [KIYAFET, SITE] = await Promise.all([api("kiyafetler"), api("site")]); const c = await (await fetch("/kod/site/degiskenler.css", { cache: "no-store" })).text(); D.kiyafet = (gece.matches && KIYAFET.find((k) => k.koyu)?.id) || "varsayilan"; ($("#giysi") ?? document.head.appendChild(el("style", { id: "giysi" }))).textContent = c.replace(/:root/g, ".hucre-ic").replace(/\[data-kiyafet=/g, ".hucre-ic[data-kiyafet="); document.querySelectorAll(".hucre-ic").forEach((x) => { x.dataset.kiyafet = D.kiyafet; }); figurlereYolla(); };
const figurlereYolla = () => document.querySelectorAll(".hucre-ic iframe").forEach((f) => f.contentWindow?.postMessage({ kiyafet: D.kiyafet }, "*"));
gece.addEventListener("change", () => giysi());
addEventListener("message", (e) => { if (!e.data?.figur) return; const f = [...document.querySelectorAll(".hucre-ic iframe")].find((x) => x.contentWindow === e.source); if (!f) return; if (e.data.kac) return (D.komut ? $("#masa") : ed).focus(); e.source.postMessage({ kiyafet: D.kiyafet }, "*"); if (e.data.boy > 60) f.style.height = `${Math.min(2400, Math.ceil(e.data.boy))}px`; });

// --- öneriler ve ara alan ---
let sonOneri = "";
const tazele = dene(async () => {
  [S.yazilar, S.adaylar] = await Promise.all([api("yazilar"), api("adaylar")]); D.cozumle = (s) => S.yazilar.find((y) => y.slug === s)?.meta.baslik; if (!S.slug) return; const slug = S.slug;
  const l = S.tarif ? [] : await api(`oneriler?slug=${slug}`); if (S.slug !== slug) return; S.oneriler = l;
  const b = $("#oneri-say"), a = $("#aday-say"); b.hidden = !l.length; b.textContent = l.length === 1 ? _`1 proposal` : _`${l.length} proposals`; a.hidden = !S.adaylar.length; a.textContent = S.adaylar.length === 1 ? _`1 page candidate` : _`${S.adaylar.length} page candidates`;
  const iz = S.slug + l.map((o) => o.id) + S.adaylar.map((x) => x.id); if (iz !== sonOneri) { sonOneri = iz; D.oneriler = l; tazeleDefter(); if (!$("#ara").hidden) araCiz(); }
});
const karar = dene(async (o, k, neden) => { if (!(await kaydet())) return; const z = await api(`oneri/${o.id}`, { method: "POST", body: { karar: k, neden, temel: S.surum } }); if (z.slug === S.slug) { S.surum = z.surum; if (!S.kirli) metniKoy(z.govde); } await tazele(); if (!$("#ara").hidden) await araCiz(); const n = $(".oneri"); if (n) n.focus(); else (D.komut ? $("#masa") : ed).focus(); soyle(k === "kabul" ? _`Added to your text. Ctrl+Z undoes it.` : _`Rejected. The note is open again.`); });
const git = (s) => { const i = metin().indexOf(s); if (i >= 0) { ed.dispatch({ selection: { anchor: i, head: i + s.length } }); ortala(); } };
function oneriKart(o, panel) {
  const ic = o.yeni !== null ? goster(o.yeni, el("div", { className: "hucre-ic yazi" })) : null; if (ic) ic.dataset.kiyafet = D.kiyafet;
  return el("article", { className: "oneri", tabIndex: 0, "aria-label": _`Proposal: ${o.ozet}`, onfocus: () => panel && git(o.eski), onkeydown: (e) => {
    if (e.target !== e.currentTarget) return; const l = [...document.querySelectorAll(".oneri")], i = l.indexOf(e.currentTarget), f = { Enter: () => karar(o, "kabul"), y: () => karar(o, "kabul"), Delete: () => reddet(o), Backspace: () => reddet(o), n: () => reddet(o), ArrowDown: () => l[i + 1]?.focus(), ArrowUp: () => l[i - 1]?.focus(), Escape: () => (panel ? araAc() : (D.komut ? $("#masa") : ed).focus()) }[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } } },
    el("h3", {}, o.ozet), ic, o.cevap ? el("p", { className: "cevap" }, o.cevap) : null, o.yeni !== null ? el("details", {}, el("summary", {}, _`Change in the text`), el("del", {}, o.eski), el("ins", {}, o.yeni)) : null,
    el("div", { className: "dugmeler" }, el("button", { onclick: () => karar(o, "kabul") }, o.yeni === null ? _`Read it, delete the note` : _`Accept`), el("button", { onclick: () => reddet(o) }, _`Reject`)));
}
D.kart = (o) => oneriKart(o, false);
const siradaki = () => { const l = [...document.querySelectorAll("#metin .oneri")]; if (!l.length) return araAc(); const n = l[(l.indexOf(document.activeElement) + 1) % l.length]; n.focus({ preventScroll: true }); n.scrollIntoView({ block: "center" }); };
const araCiz = dene(async () => {
  const notlar = S.tarif ? [] : await api(`notlar/${S.slug}`), a = $("#ara"), l = D.acik ? ed.state.field(alan).dayanaksiz : S.oneriler;
  a.replaceChildren(el("h2", {}, _`Side panel`), ...S.adaylar.map((x) => el("article", { className: "adayk" }, el("h3", {}, x.baslik), el("p", {}, x.ozet), el("p", { className: "ipucu" }, x.olcu.map((o) => `${o.f} +${o.art} −${o.eks}`).join(", ")), x.tarifFarki ? el("details", {}, el("summary", {}, _`Changed in the recipe`), el("ins", {}, x.tarifFarki)) : null, el("div", { className: "dugmeler" }, el("button", { onclick: () => adayAc(x) }, _`Compare`)))),
    ...l.map((o) => oneriKart(o, true)), D.acik && S.oneriler.length > l.length ? el("button", { className: "bekleyen", onclick: siradaki }, _`${S.oneriler.length - l.length} in the text, below their cells`) : null,
    el("h3", { className: "ayrac" }, notlar.length ? _`Notes waiting for the agent` : _`No notes waiting`),
    ...notlar.map((n) => el("button", { className: "bekleyen", onclick: () => { komutBitir(); git(n.ham); ed.focus(); } }, n.metin)),
    notlar.length ? el("button", { className: "asil", onclick: () => ajana() }, _`Send to the agent`) : el("p", { className: "ipucu" }, S.tarif ? _`Change the recipe or leave a %% note %% in it, then press Ctrl+Enter to compile.` : _`Leave a note with Ctrl+M while you write. Example: %% chart: compare y = x² and y = 2x %%`));
});
const reddet = (o) => kutu(_`What was wrong?`, form([["neden", _`The agent reads this before the next try`, ""]], async (g) => { kapat(); await karar(o, "ret", g.neden); }, _`Reject`));
const araAc = async () => { const a = $("#ara"); if (!a.hidden) { a.hidden = true; document.body.classList.remove("yanli"); ed.focus(); return; } await kaydet(); await tazele(); a.hidden = false; document.body.classList.add("yanli"); await araCiz(); (a.querySelector(".oneri, .adayk button") ?? a).focus(); };
const ajana = dene(async () => { if (!(await kaydet())) return; soyle(_`Sending…`, true); const r = await api(`ajan/${S.slug}`, { method: "POST" }); soyle(S.tarif ? _`The recipe went to the agent. The candidate will appear below when it is ready.` : _`Notes sent: ${r.gonderilen}. Proposals will appear below their cells.`); });

// --- komutlar ---
const K = [
  [_`New post`, "Alt+N", yeni], [_`Open post`, "Ctrl+O", () => palet(true)], [_`Leave a note to the agent`, "Ctrl+M", () => { sarmala("%% ", " %%")(ed); }], [_`Send notes to the agent`, "Ctrl+Enter", ajana], [_`Next proposal`, "Ctrl+J", siradaki], [_`Side panel`, "Ctrl+Shift+J", araAc], [_`Page design: open a recipe`, "Ctrl+Shift+O", () => palet("tarif")], [_`Compare the page candidate`, "", () => adayAc()], [_`A design for this post only`, "", yazida(() => ac(`tarif:yazi:${S.slug}`))], [_`Recipe of the figure in this cell`, "", () => { const c = hepsi()[D.komut ? D.secili : hucreNo(ed.state)], m = c && /figure?:([a-z0-9-]+)/.exec(metin().slice(c.bas, c.son)); if (m) ac(`tarif:figur:${m[1]}`); else soyle(_`No figure in this cell`); }], [_`Go back to the previous version`, "", derlemeGeri],
  [_`Add a photo, video or file`, "Ctrl+Shift+F", dosyaSec], [_`Add a chart cell`, "", yazida(() => ekle(hucreNo(ed.state) + 1, GRAFIK, GRAFIK.indexOf("\nx:")))], [_`Cell mode`, "Esc", () => komutaGec()], [_`Cell keys`, "?", tuslar], [_`Notebook view`, "", () => { D.acik = ayar("defter") === false; ayar("defter", D.acik); D.komut = false; tazeleDefter(); soyle(D.acik ? _`Notebook view` : _`Plain text view`); }],
  [_`Preview`, "Ctrl+P", onizle], [_`Publish`, "Ctrl+Shift+Enter", yayinla], [_`Post details`, "Ctrl+,", bilgiler], [_`Full screen`, "F11", dene(tamEkran)], [_`Find in the text`, "Ctrl+F", () => openSearchPanel(ed)],
  [_`Word count`, "", () => soyle(_`Words: ${kelime(metin())}`)], [_`Focus: only this paragraph`, "", cevir("odak", _`Focus`, (v) => ed.dispatch({ effects: odakK.reconfigure(v ? odakEklenti : []) }))], [_`Typewriter: keep the line centred`, "", cevir("daktilo", _`Typewriter`)],
  [_`Vim keys`, "", () => { const v = !ayar("vim"); ayar("vim", v); ed.dispatch({ effects: vimK.reconfigure(v ? vim() : []) }); soyle(v ? _`${"Vim"}: on` : _`${"Vim"}: off`); }],
  [_`Open the published post`, "", () => (S.yayinda ? window.open(okurAdres(S.slug), "_blank", "noopener") : soyle(_`This post is not published yet`))], [_`Open the garden`, "", () => window.open(okurAdres(""), "_blank", "noopener")], [_`Unpublish`, "", geriCek], [_`Move to bin`, "", sil], [_`Undo`, "Ctrl+Z", () => undo(ed)], [_`Redo`, "Ctrl+Y", () => redo(ed)]];
async function palet(yalnizYazi) {
  const TR = yalnizYazi === "tarif" ? await api("tarifler").catch(() => []) : null; if (yalnizYazi) S.yazilar = await api("yazilar").catch(() => S.yazilar);
  const i = el("input", { placeholder: TR ? _`Which page?` : yalnizYazi ? _`Which post?` : _`Search commands and posts`, autocomplete: "off", role: "combobox", "aria-controls": "sonuc", "aria-expanded": "true" }), u = el("ul", { id: "sonuc", role: "listbox" }); let sec = 0, l = [];
  const k = (s) => kucult(s), calistir = (x) => { kapat(); x?.[2](); };
  const ciz = () => {
    const q = k(i.value).split(/\s+/).filter(Boolean), y = TR ? TR.map((t) => [t.baslik, t.bayat ? _`not compiled` : t.tarifsiz ? _`no recipe` : "", () => ac(`tarif:${t.hedef}`)]) : S.yazilar.map((z) => [z.meta.baslik, z.slug === S.slug ? _`open` : z.yayinda ? _`published` : _`draft`, () => ac(z.slug)]);
    l = [...(yalnizYazi ? [] : K), ...(yalnizYazi || q.length ? y : [])].filter((x) => q.every((w) => k(x[0]).includes(w))).slice(0, 40); sec = Math.min(sec, Math.max(0, l.length - 1));
    u.replaceChildren(...l.map((x, n) => el("li", { role: "option", id: `s${n}`, "aria-selected": String(n === sec), onclick: () => calistir(x) }, el("span", {}, x[0]), el("kbd", {}, x[1])))); if (!l.length) u.append(el("li", {}, _`No match`));
    i.setAttribute("aria-activedescendant", `s${sec}`); u.children[sec]?.scrollIntoView({ block: "nearest" });
  };
  i.oninput = () => { sec = 0; ciz(); }; i.onkeydown = (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sec = (sec + (e.key === "ArrowDown" ? 1 : -1) + l.length) % (l.length || 1); ciz(); } if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); calistir(l[sec]); } };
  kutu(TR ? _`Page design` : yalnizYazi ? _`Open post` : _`Commands`, i, u); ciz(); i.focus();
}
const kisayol = (e) => {
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(); if (e.getModifierState("AltGraph")) return null;
  if (c && !e.altKey) { if (k === "enter") return e.shiftKey ? yayinla : ajana; if (e.shiftKey) return { j: araAc, o: () => palet("tarif"), f: dosyaSec }[k]; if (!e.shiftKey) return { k: () => palet(), o: () => palet(true), j: siradaki, p: onizle, ",": bilgiler, s: async () => { if (await kaydet()) soyle(_`Saved`); }, n: yeni, w: () => soyle(_`Press Alt+F4 to close`), t: () => {} }[k]; }
  if (e.altKey && !c && e.code === "KeyN") return yeni; if (e.key === "F1") return () => palet(); if (e.key === "F11") return dene(tamEkran); return null;
};
addEventListener("keydown", (e) => {
  if (e.key === "Tab" && !$("#perde").hidden) { const o = [...$("#kutu").querySelectorAll("input,select,button")], i = o.indexOf(document.activeElement); if ((e.shiftKey && i <= 0) || (!e.shiftKey && i === o.length - 1)) { e.preventDefault(); o.at(e.shiftKey ? -1 : 0)?.focus(); } return; }
  if (e.key === "Escape") { if (!$("#perde").hidden) { if (S.catisma) return; e.preventDefault(); e.stopPropagation(); kapat(); } else if (!$("#gor").hidden) { e.preventDefault(); gorKapat(); } else if (!$("#ara").hidden && $("#ara").contains(document.activeElement)) { e.preventDefault(); araAc(); } else if (ed.hasFocus && D.acik && completionStatus(ed.state) !== "active" && (!ayar("vim") || (() => { const v = getCM(ed)?.state.vim; return v && !v.insertMode && !v.visualMode && !v.inputState?.keyBuffer?.length; })())) { e.preventDefault(); e.stopPropagation(); komutaGec(); } return; }
  if (!$("#gor").hidden && $("#perde").hidden && G.aday && !e.ctrlKey && !["SELECT", "BUTTON"].includes(e.target.tagName)) { const f = { Enter: () => adayKarar(G.aday, "kabul"), Delete: () => adayReddet(G.aday), " ": () => { G.kat = G.kat === "canli" ? G.aday.id : "canli"; gorCiz(); } }[e.key]; if (f) { e.preventDefault(); f(); return; } }
  if (D.komut && document.activeElement === $("#masa") && $("#perde").hidden && $("#gor").hidden && komutTusu(e)) { e.preventDefault(); e.stopPropagation(); return; }
  const f = kisayol(e); if (f) { e.preventDefault(); e.stopPropagation(); if ($("#perde").hidden) f(); }
}, true);
$("#perde").addEventListener("mousedown", (e) => { if (e.target === e.currentTarget && !S.catisma) kapat(); });
$("#ac").onclick = () => palet(); $("#oneri-say").onclick = siradaki; $("#aday-say").onclick = () => adayAc(); ipucuKur($("#yaprak")); D.acik = ayar("defter") !== false; $("#metin").addEventListener("focusin", (e) => { if (e.target.closest(".cm-content") === e.target) komutBitir(); });
const boyla = () => { const b = $("#baslik"); b.style.height = "auto"; b.style.height = `${b.scrollHeight}px`; };
$("#baslik").addEventListener("input", () => { boyla(); degisti(); }); $("#baslik").addEventListener("keydown", (e) => { if ((e.key === "Enter" && !e.ctrlKey) || e.key === "ArrowDown") { e.preventDefault(); ed.focus(); } });
addEventListener("beforeunload", (e) => { if (S.kirli) { kaydet(); e.preventDefault(); } }); document.addEventListener("visibilitychange", () => { if (document.hidden) kaydet(); else tazele(); });
setInterval(() => { if (!document.hidden && S.slug) tazele(); }, 10000);
async function basla() { S.yazilar = await api("yazilar"); D.cozumle = (s) => S.yazilar.find((y) => y.slug === s)?.meta.baslik; await giysi().catch(() => {}); const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith("tarif:")) return ac(h); const v = [h, ayar("son")].find((s) => S.yazilar.some((y) => y.slug === s)) ?? S.yazilar[0]?.slug; if (v) await ac(v); else yeni(); }
document.fonts?.ready.then(boyla); basla().catch((e) => soyle(e.message, true));
