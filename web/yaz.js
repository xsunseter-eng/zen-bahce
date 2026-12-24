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
import { D, alan, yenile, goster, hucreNo, dikey } from "./defter.js";
import { ipucuKur } from "./ipucu.js";

const $ = (s) => document.querySelector(s), S = { slug: null, surum: null, meta: {}, kirli: false, yazilar: [], oneriler: [], adaylar: [], tarif: null };
const el = (ad, oz = {}, ...c) => { const e = document.createElement(ad); for (const [k, v] of Object.entries(oz)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k in e && k !== "list" ? (e[k] = v) : e.setAttribute(k, v); e.append(...c.filter((x) => x != null)); return e; };
const ayar = (k, v) => { const a = JSON.parse(localStorage.getItem("masa:ayar") || "{}"); if (v === undefined) return a[k]; a[k] = v; localStorage.setItem("masa:ayar", JSON.stringify(a)); };
let durumZ;
const soyle = (m, kal) => { $("#durum").textContent = m; clearTimeout(durumZ); if (!kal) durumZ = setTimeout(() => { $("#durum").textContent = ""; }, 4500); };
async function api(yol, oz = {}) {
  const r = await fetch(`/api/${yol}`, { ...oz, headers: { "x-bahce": "1" }, body: oz.body === undefined || oz.body instanceof Blob ? oz.body : JSON.stringify(oz.body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.hata || "Sunucuya ulaşılamadı"), { kod: r.status, ek: j.ek }); return j;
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
const NOTLAR = [["grafik: ", "veri ya da fonksiyon grafiği iste"], ["görsel: ", "etkileşimli figür ya da çizim iste"], ["stil: ", "bu yazının görünüşünü değiştirt"], ["genişlet: ", "bu fikri açtır"], ["düzelt: ", "dil ya da mantık düzelttir"], ["kaynak: ", "veritabanından kaynak buldur"], ["bağla: ", "ilgili yazıları bağlat"], ["soru: ", "ajana sor"], ["! ", "yalnız sana not, ajan görmez"]];
function tamamla(c) {
  let m = c.matchBefore(/\[\[[^\]\n]*/);
  if (m) return { from: m.from + 2, options: S.yazilar.filter((y) => y.slug !== S.slug).map((y) => ({ label: y.meta.baslik, detail: y.yayinda ? "" : "taslak", apply: (v, _, a, b) => { const x = v.state.sliceDoc(b, b + 2) === "]]" ? 2 : 0, s = `${y.slug}|${y.meta.baslik}]]`; v.dispatch({ changes: { from: a, to: b + x, insert: s }, selection: { anchor: a + s.length } }); } })), validFor: /^[^\]\n]*$/ };
  m = c.matchBefore(/%%[\p{L}!]*/u);
  if (m && notlariBul(c.state.doc.toString()).some((n) => n.bas === m.from)) return { from: m.from + 2, options: NOTLAR.map(([label, detail], i) => ({ label: label.trim(), detail, apply: label, boost: -i })), validFor: /^[\p{L}!]*$/u };
  return null;
}
const sarmala = (a, b = a) => (v) => { const s = v.state.selection.main, m = v.state.sliceDoc(s.from, s.to); v.dispatch({ changes: { from: s.from, to: s.to, insert: a + m + b }, selection: { anchor: s.from + a.length, head: s.from + a.length + m.length }, scrollIntoView: true }); return true; };
const FOTO = /\.(jpe?g|png|webp|avif|heic|heif|bmp|tiff?)$/i, betik = (u) => new Promise((c, x) => document.head.append(el("script", { src: u, onload: c, onerror: () => x(new Error("Çözücü yüklenemedi")) })));
/** Fotoğrafı yönüne göre çevirir, en çok 2400 piksele indirir ve konum dahil bütün üst bilgisini atar. */
async function hazirla(f) {
  const ad = f.name || "yapistirilan.png"; if (/\.svg$|\.gif$/i.test(ad)) return { ad, f };
  if (/\.(mp4|m4v|mov|webm)$/i.test(ad)) { const v = el("video", { preload: "metadata", src: URL.createObjectURL(f) }), o = await new Promise((c) => { v.onloadedmetadata = () => c([v.videoWidth, v.videoHeight]); v.onerror = () => c([0, 0]); setTimeout(() => c([0, 0]), 6000); }); URL.revokeObjectURL(v.src); return { ad, f, en: o[0], boy: o[1], uyari: o[0] ? "" : "Bu videoyu tarayıcı açamadı; okurların bir kısmı da açamayabilir. MP4 (H.264) güvenlidir." }; }
  if (!FOTO.test(ad)) return { ad, f };
  let g; try { g = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch { if (!/\.hei[cf]$/i.test(ad)) throw new Error(`${ad} açılamadı`); if (!window.heicCoz) { soyle("iPhone fotoğrafı çözülüyor…", true); await betik("/varlik/heic.js"); } g = await window.heicCoz(f); }
  const o = Math.min(1, 2400 / Math.max(g.width, g.height)), t = el("canvas", { width: Math.round(g.width * o), height: Math.round(g.height * o) }), c = t.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(g, 0, 0, t.width, t.height);
  const ekran = /\.png$/i.test(ad), b = await new Promise((q) => t.toBlob(q, ekran ? "image/png" : "image/webp", .86)), k = ekran && b.size > 1.5e6 ? await new Promise((q) => t.toBlob(q, "image/webp", .9)) : b;
  return { ad: ad.replace(/\.\w+$/, k.type === "image/png" ? ".png" : k.type === "image/webp" ? ".webp" : ".jpg"), f: k, en: t.width, boy: t.height };
}
const yukle = dene(async (dosyalar, konum) => {
  if (!S.slug) return; if (S.tarif) throw new Error("Fotoğraf tarife değil, yazıya eklenir"); const l = [], slug = S.slug; let uyari = "";
  for (const [i, f] of dosyalar.entries()) { soyle(`Yükleniyor… ${i + 1}/${dosyalar.length}`, true); const h = await hazirla(f), r = await api(`medya?ad=${encodeURIComponent(h.ad)}${h.en ? `&en=${h.en}&boy=${h.boy}` : ""}`, { method: "POST", body: h.f }); l.push(`![[${r.ad}|]]`); uyari ||= h.uyari; }
  if (S.slug !== slug) throw new Error("Yüklendi ama yazı değişti; dosyayı yeniden bırak"); komutBitir(); if (D.acik) { const c = hepsi()[hucreNo(ed.state, Math.min(konum ?? ed.state.selection.main.head, ed.state.doc.length))], k = konum ?? ed.state.selection.main.head; if (c && c.bas <= k && c.son >= k) konum = c.son; } const d = ed.state.doc, p = Math.min(konum ?? ed.state.selection.main.head, d.length), q = d.lineAt(p), bos = !q.length, a = bos ? q.from : q.to;
  const on = bos ? (q.number > 1 && d.line(q.number - 1).length ? "\n" : "") : "\n\n", s = l.join("\n"), arka = q.number < d.lines && d.line(q.number + 1).length ? "\n" : "";
  ed.dispatch({ changes: { from: a, insert: on + s + arka }, selection: { anchor: a + on.length + l[0].length - 2 }, scrollIntoView: true }); ed.focus(); soyle(uyari || (l.length > 1 ? "Yan yana sıra olarak eklendi. İmleç ilk açıklamada." : "Eklendi. İmleç açıklama yerinde."), !!uyari);
});
const dosyaSec = () => { const i = el("input", { type: "file", multiple: true, accept: "image/*,.heic,.heif,video/*,audio/*,.pdf,.csv,.txt,.zip" }); i.onchange = () => yukle([...i.files]); i.click(); };
const oto = (v) => ayar("vim") || completionStatus(v.state) === "active";
const ed = new EditorView({ parent: $("#metin") });
const eklentiler = [
  vimK.of(ayar("vim") ? vim() : []), history(), drawSelection(), EditorView.lineWrapping, closeBrackets(), search({ top: false }), markdown({ base: markdownLanguage }), syntaxHighlighting(renk), notIsaret,
  alan, Prec.highest(keymap.of([{ key: "ArrowUp", run: (v) => !oto(v) && dikey(-1)(v) }, { key: "ArrowDown", run: (v) => !oto(v) && dikey(1)(v) }, { key: "Shift-Enter", run: () => { ilerle(); return true; } }])),
  odakK.of(ayar("odak") === false ? [] : odakEklenti), placeholder("Yaz…"), autocompletion({ override: [tamamla], icons: false }),
  Prec.high(keymap.of([{ key: "Mod-b", run: sarmala("**") }, { key: "Mod-i", run: sarmala("*") }, { key: "Mod-m", run: sarmala("%% ", " %%") }, { key: "Mod-e", run: sarmala("$") }])),
  keymap.of([...closeBracketsKeymap, ...completionKeymap, ...searchKeymap, ...historyKeymap, ...defaultKeymap, indentWithTab]),
  EditorView.contentAttributes.of({ "aria-label": "Yazı", spellcheck: "true", lang: "tr" }),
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
    if (e.kod === 409) { S.catisma = slug.startsWith("tarif:") ? tarifYazi(e.ek) : e.ek; catisma(); } else { document.body.classList.add("cevrimdisi"); soyle("Sunucuya ulaşılamadı. Yazın bu tarayıcıda duruyor.", true); zam = setTimeout(kaydet, 5000); }
    return false;
  }
}));
function catisma() {
  kutu("Bu yazı başka bir yerde de değişmiş", el("p", {}, "Hangi sürüm kalsın? Diğeri düzenli geçmiş kayıtlarına girmemiş olabilir; emin değilsen önce kendi metnini kopyala."),
    el("div", { className: "dugmeler" }, el("button", { onclick: () => { S.surum = S.catisma.surum; S.catisma = null; S.kirli = true; kapat(); kaydet(); } }, "Benimkini kaydet"),
      el("button", { onclick: () => { const z = S.catisma; S.catisma = null; localStorage.removeItem(yerel()); koy(z); kapat(); } }, "Sunucudakini al"), el("button", { onclick: () => navigator.clipboard?.writeText(metin()).then(() => soyle("Kopyalandı")) ?? soyle("Metni seçip Ctrl+C ile kopyala") }, "Benimkini kopyala")));
}
const tarifYazi = (t) => ({ slug: `tarif:${t.hedef}`, surum: t.surum, meta: { baslik: t.baslik }, govde: t.metin, yayinda: false });
function koy(z) {
  D.komut = false; D.oneriler = []; S.oneriler = []; S.tarif = z.slug.startsWith("tarif:") ? z.slug.slice(6) : null; D.tarif = !!S.tarif; $("#baslik").readOnly = !!S.tarif; document.body.classList.toggle("tarifte", !!S.tarif);
  Object.assign(S, { slug: z.slug, surum: z.surum, meta: z.meta, yayinda: z.yayinda, kirli: false, catisma: null });
  $("#baslik").value = z.meta.baslik === "Adsız" ? "" : z.meta.baslik; boyla();
  ed.setState(EditorState.create({ doc: z.govde, extensions: eklentiler, selection: { anchor: z.govde.trimEnd().length } })); document.title = z.meta.baslik; location.hash = z.slug; ayar("son", z.slug);
}
const ac = dene(async (slug) => {
  if (!(await kaydet()) && S.slug) return;
  const z = slug.startsWith("tarif:") ? tarifYazi(await api(`tarif/${slug.slice(6)}`)) : await api(`yazi/${slug}`); koy(z);
  const y = JSON.parse(localStorage.getItem(yerel()) || "null");
  if (y && (y.govde !== z.govde || y.meta.baslik !== z.meta.baslik)) { metniKoy(y.govde); $("#baslik").value = y.meta.baslik; S.meta = y.meta; S.surum = y.temel; S.kirli = true; soyle("Kaydedilmemiş yazın geri geldi"); kaydet(); }
  if (!$("#gor").hidden) gorKapat(); await tazele(); (S.meta.baslik === "Adsız" ? $("#baslik") : ed).focus(); requestAnimationFrame(ortala);
});
const yeni = dene(async () => { if (!(await kaydet()) && S.slug) return; kutu("Yeni yazı", form([["baslik", "Başlık", ""]], async (g) => { const z = await api("yazilar", { method: "POST", body: g }); kapat(); await ac(z.slug); ed.focus(); }, "Yazmaya başla")); });

// --- kutular ---
let geriOdak;
function kutu(ad, ...c) { if ($("#perde").hidden) geriOdak = document.activeElement; $("#kutu").replaceChildren(el("h2", { id: "kutu-ad" }, ad), ...c); $("#kutu").setAttribute("aria-labelledby", "kutu-ad"); $("#perde").hidden = false; ($("#kutu input, #kutu select, #kutu button"))?.focus(); }
function kapat() { $("#perde").hidden = true; (geriOdak?.isConnected && geriOdak !== document.body ? geriOdak : ed).focus(); }
function form(alanlar, bitti, dugme = "Kaydet") {
  return el("form", { onsubmit: dene(async (e) => { e.preventDefault(); await bitti(Object.fromEntries(new FormData(e.target))); }) },
    ...alanlar.map(([ad, etiket, deger, secenek]) => el("label", {}, el("span", {}, etiket), secenek ? el("select", { name: ad }, ...secenek.map((o) => el("option", { value: o, selected: o === deger }, o))) : el("input", { name: ad, value: deger ?? "", autocomplete: "off" }))), el("div", { className: "dugmeler" }, el("button", { type: "submit" }, dugme)));
}
const yazida = (f) => (...a) => (S.tarif ? soyle("Bu bir tarif. Ctrl+O ile yazına dön.") : f(...a));
const bilgiler = yazida(() => kutu("Yazı bilgileri", form([["tur", "Tür", S.meta.tur, TURLER], ["olgunluk", "Olgunluk", S.meta.olgunluk, OLGUNLUK], ["etiketler", "Etiketler, virgülle", (S.meta.etiketler || []).join(", ")], ["dizi", "Ders dizisi", S.meta.dizi], ["sira", "Dizideki sıra", S.meta.sira], ["ozet", "Özet", S.meta.ozet]], async (g) => { S.meta = { ...S.meta, ...g, etiketler: g.etiketler.split(",").map((x) => x.trim()).filter(Boolean) }; S.kirli = true; await kaydet(); kapat(); soyle("Bilgiler kaydedildi"); })));
const okurAdres = (y) => `http://${location.hostname}:${document.body.dataset.okur}/${y}`;
const yayinla = yazida(dene(async () => { if (!(await kaydet())) return; const z = await api(`yazi/${S.slug}/yayinla`, { method: "POST" }); S.surum = z.surum; S.meta = z.meta; S.yayinda = true; soyle("Yayında"); tazele(); }));
const geriCek = yazida(dene(async () => { await api(`yazi/${S.slug}/geri-cek`, { method: "POST" }); S.yayinda = false; soyle("Yayından kaldırıldı. Taslağın duruyor."); }));
const sil = yazida(() => kutu("Çöpe atılsın mı?", el("p", {}, `“${S.meta.baslik}” sunucudaki icerik/cop klasörüne taşınır.`), el("div", { className: "dugmeler" }, el("button", { onclick: dene(async () => { await kaydet(); await api(`yazi/${S.slug}`, { method: "DELETE" }); localStorage.removeItem(yerel()); S.slug = null; S.kirli = false; kapat(); await basla(); }) }, "Çöpe at"), el("button", { onclick: kapat }, "Vazgeç"))));
async function tamEkran() { if (document.fullscreenElement) { navigator.keyboard?.unlock?.(); return document.exitFullscreen(); } await document.documentElement.requestFullscreen({ navigationUI: "hide" }); await navigator.keyboard?.lock?.().catch(() => {}); ed.focus(); }
const cevir = (k, ad, uygula) => () => { const v = ayar(k) === false; ayar(k, v); uygula?.(v); soyle(`${ad} ${v ? "açık" : "kapalı"}`); };

// --- defter: komut kipi ve hücre işleri ---
const hepsi = () => ed.state.field(alan).h, tazeleDefter = () => { ed.dispatch({ effects: yenile.of(null) }); $("#kip").textContent = D.komut ? "Hücre kipi: Enter düzenle, A/B ekle, M not, ? tuşlar" : ""; };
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
function hucreSil(i) { const h = hepsi(), c = h[i]; if (!c) return; const n = h[i + 1], a = n ? c.bas : h[i - 1]?.son ?? 0; ed.dispatch({ changes: { from: a, to: n ? n.bas : ed.state.doc.length } }); sec(Math.min(i, hepsi().length - 1)); soyle("Hücre silindi. Z geri alır."); }
function tasi(i, y) { const h = hepsi(), a = h[Math.min(i, i + y)], b = h[Math.max(i, i + y)]; if (!a || !b || a === b || !h[i + y]) return; const m = metin(); ed.dispatch({ changes: { from: a.bas, to: b.son, insert: m.slice(b.bas, b.son) + m.slice(a.son, b.bas) + m.slice(a.bas, a.son) } }); sec(i + y); }
D.tiklandi = (v, dom, yer) => {
  const p = v.posAtDOM(dom), i = Math.max(0, hepsi().findIndex((c) => c.bas === p)), c = hepsi()[i]; if (!c) return; let x = c.bas;
  if (yer?.offsetNode?.nodeType === 3) { const t = yer.offsetNode.data, b = Math.max(0, yer.offset - 14), q = metin().slice(c.bas, c.son).indexOf(t.slice(b, yer.offset + 6)); if (q >= 0) x = c.bas + q + yer.offset - b; }
  D.komut = false; v.dispatch({ selection: { anchor: x }, effects: yenile.of(null), userEvent: "select.pointer" }); tazeleDefter(); v.focus();
};
D.bag = (a) => { const m = /^\/([a-z0-9-]+)$/.exec(a.getAttribute("href")); if (m) ac(m[1]); else window.open(a.href, "_blank", "noopener"); };
const GRAFIK = '```grafik\nbaşlık: \nx: zaman (s) 0..10\ny: konum (m)\nçizgi "ad": 2x\n```', TUSLAR = [["Enter", "Hücreyi düzenle"], ["Esc", "Düzenlemeden hücre kipine"], ["Shift+Enter", "Göster, sonrakine geç"], ["↑ ↓ ya da K J", "Hücreler arasında gez"], ["A / B", "Üste / alta hücre"], ["M", "Ajana not hücresi"], ["G", "Ajandan grafik iste"], ["F", "Fotoğraf ya da dosya"], ["Y / N", "Alttaki öneriyi kabul / reddet"], ["Alt+↑ ↓", "Hücreyi taşı"], ["D D", "Hücreyi sil"], ["Z", "Geri al"], ["Ctrl+J", "Sıradaki öneri"], ["Ctrl+Enter", "Notları ajana gönder"]];
const tuslar = () => kutu("Hücre tuşları", el("ul", { className: "tuslar" }, ...TUSLAR.map(([k, a]) => el("li", {}, el("span", {}, a), el("kbd", {}, k)))), el("div", { className: "dugmeler" }, el("button", { onclick: kapat }, "Tamam")));
const seciliOneri = () => { const h = hepsi(), c = h[D.secili]; return D.oneriler.find((o) => { const p = metin().indexOf(o.eski); return p >= 0 && h.findLast((x) => x.bas <= p) === c; }); };
let sonD = 0;
function komutTusu(e) {
  if (e.ctrlKey || e.metaKey) return false; const k = e.key.toLowerCase(), i = D.secili, n = hepsi().length;
  if (e.altKey) { if (k === "arrowup" || k === "arrowdown") { tasi(i, k === "arrowup" ? -1 : 1); return true; } return false; }
  const o = { arrowdown: () => sec(i + 1), j: () => sec(i + 1), arrowup: () => (i ? sec(i - 1) : (komutBitir(), $("#baslik").focus())), k: () => sec(i - 1), home: () => sec(0), end: () => sec(n - 1), enter: () => (e.shiftKey ? (i + 1 < n ? sec(i + 1) : ekle(n)) : n ? duzenle(i, true) : ekle(0)), i: () => duzenle(i, true), a: () => ekle(i), b: () => ekle(i + 1), m: () => ekle(i + 1, "%%  %%", 3), g: () => ekle(i + 1, "%% grafik:  %%", 11), f: dosyaSec, z: () => { undo(ed); sec(i); },
    d: () => { if (Date.now() - sonD < 700) { sonD = 0; hucreSil(i); } else sonD = Date.now(); }, delete: () => hucreSil(i), y: () => { const x = seciliOneri(); if (x) karar(x, "kabul"); else soyle("Bu hücrede öneri yok"); }, n: () => { const x = seciliOneri(); if (x) reddet(x); else soyle("Bu hücrede öneri yok"); }, "?": tuslar, escape: () => {} }[k];
  if (!o) return k.length === 1; o(); return true;
}

// --- sayfa görünümü: önizleme, şimdiki hal ve aday ---
const gece = matchMedia("(prefers-color-scheme: dark)"); let G = {}, KIYAFET = [{ id: "varsayilan", ad: "Kum", koyu: false }];
const seciciler = (...l) => l.map(([etiket, deger, sec, degis]) => el("select", { "aria-label": etiket, onchange: (e) => { degis(e.target.value); gorCiz(); } }, ...sec.map(([v, a]) => el("option", { value: v, selected: v === deger }, a))));
const varsayilanYol = (h) => ({ site: "/", ana: "/", liste: "/arsiv", yok: "/olmayan/sayfa" })[h] ?? (h === "yazi" ? `/${(S.yazilar.find((y) => y.yayinda) ?? S.yazilar[0])?.slug ?? ""}` : h.startsWith("yazi:") ? `/${h.slice(5)}` : h.startsWith("sayfa:") ? `/${h.slice(6)}` : `/${S.yazilar.find((y) => y.figurler?.includes(h.slice(6)))?.slug ?? `figur/${h.slice(6)}/`}`);
const gorCiz = dene(async () => {
  const eskiF = $("#onizleme"), f = eskiF.cloneNode(false), a = G.aday; f.removeAttribute("src"); f.removeAttribute("srcdoc"); f.title = a ? "Sayfa adayı" : "Önizleme"; f.classList.toggle("dar", !!G.dar);
  $("#gor-ust").replaceChildren(el("strong", {}, a ? a.baslik : G.yazi ? "Önizleme" : "Sayfa"), a ? el("span", { className: "ozet" }, a.ozet) : el("span", { className: "ozet" }),
    ...(a ? [el("button", { "aria-pressed": String(G.kat === "canli"), onclick: () => { G.kat = "canli"; gorCiz(); } }, "Şimdiki"), el("button", { "aria-pressed": String(G.kat !== "canli"), onclick: () => { G.kat = a.id; gorCiz(); } }, "Aday")] : []),
    ...(G.yazi ? [] : seciciler(["Sayfa", G.yol, [["/", "Ana sayfa"], ["/arsiv", "Arşiv"], ["/olmayan/sayfa", "Bulunamadı"], ...S.yazilar.map((y) => [`/${y.slug}`, y.meta.baslik]), ...(/^\/figur/.test(G.yol) ? [[G.yol, "Yalnız figür"]] : [])], (v) => { G.yol = v; }])),
    ...seciciler(["Kıyafet", G.kiyafet, KIYAFET.map((k) => [k.id, k.ad]), (v) => { G.kiyafet = v; }]), el("button", { "aria-pressed": String(!!G.dar), onclick: () => { G.dar = !G.dar; gorCiz(); } }, "Telefon"),
    ...(a ? [el("button", { className: "asil", onclick: () => adayKarar(a, "kabul") }, "Kabul et"), el("button", { onclick: () => adayReddet(a) }, "Reddet")] : []), el("button", { onclick: gorKapat }, "Kapat"));
  if (G.yazi) { const r = await fetch(`/api/onizle/${S.slug}`, { method: "POST", headers: { "x-bahce": "1" }, body: JSON.stringify({ govde: metin(), baslik: $("#baslik").value, kiyafet: G.kiyafet }) }); f.srcdoc = await r.text(); }
  else { f.src = `/gor/${G.kat}/${encodeURIComponent(G.kiyafet)}${encodeURI(G.yol)}`; }
  eskiF.replaceWith(f);
});
const gorAc = (g) => { G = { kiyafet: D.kiyafet, kat: "canli", ...g }; $("#gor").hidden = false; $("#gor").focus(); return gorCiz(); };
const gorKapat = () => { $("#gor").hidden = true; $("#onizleme").replaceWith(Object.assign($("#onizleme").cloneNode(false), { srcdoc: "" })); (D.komut ? $("#masa") : ed).focus(); };
const onizle = () => (!$("#gor").hidden ? gorKapat() : S.tarif ? (() => { const a = S.adaylar.find((x) => x.hedef === S.tarif); return gorAc(a ? { aday: a, kat: a.id, yol: varsayilanYol(S.tarif) } : { yol: varsayilanYol(S.tarif) }); })() : gorAc({ yazi: true }));
const adayAc = (a = S.adaylar[0]) => a ? gorAc({ aday: a, kat: a.id, yol: varsayilanYol(a.hedef) }) : soyle("Bekleyen sayfa adayı yok");
const adayKarar = dene(async (a, k, neden) => { await api(`aday/${a.id}`, { method: "POST", body: { karar: k, neden } }); if (k === "kabul") { await giysi(); if (S.tarif === a.hedef) { const t = await api(`tarif/${a.hedef}`); S.surum = t.surum; metniKoy(t.metin); } document.querySelectorAll(".hucre iframe").forEach((f) => { f.src += ""; }); } gorKapat(); await tazele(); if (!$("#ara").hidden) araCiz(); soyle(k === "kabul" ? "Canlıya geçti. Tarif açıkken Geri al ile önceki derlemeye dönebilirsin." : "Reddedildi. Ajan nedenini görecek."); });
const adayReddet = (a) => kutu("Neden olmadı?", form([["neden", "Ajan bir sonraki denemede bunu okuyacak", ""]], async (g) => { kapat(); await adayKarar(a, "ret", g.neden); }, "Reddet"));
const derlemeGeri = dene(async () => { if (!S.tarif) return soyle("Önce ilgili tarifi aç"); await api(`tarif/${S.tarif}/geri-al`, { method: "POST" }); const t = await api(`tarif/${S.tarif}`); S.surum = t.surum; metniKoy(t.metin); await giysi(); soyle("Önceki derlemeye dönüldü"); });
/** Masadaki grafik ve figürler sitenin canlı renklerini kullanır. */
const giysi = async () => { KIYAFET = await api("kiyafetler"); const c = await (await fetch("/kod/site/degiskenler.css", { cache: "no-store" })).text(); D.kiyafet = (gece.matches && KIYAFET.find((k) => k.koyu)?.id) || "varsayilan"; ($("#giysi") ?? document.head.appendChild(el("style", { id: "giysi" }))).textContent = c.replace(/:root/g, ".hucre-ic").replace(/\[data-kiyafet=/g, ".hucre-ic[data-kiyafet="); document.querySelectorAll(".hucre-ic").forEach((x) => { x.dataset.kiyafet = D.kiyafet; }); figurlereYolla(); };
const figurlereYolla = () => document.querySelectorAll(".hucre-ic iframe").forEach((f) => f.contentWindow?.postMessage({ kiyafet: D.kiyafet }, "*"));
gece.addEventListener("change", () => giysi());
addEventListener("message", (e) => { if (!e.data?.figur) return; const f = [...document.querySelectorAll(".hucre-ic iframe")].find((x) => x.contentWindow === e.source); if (!f) return; if (e.data.kac) return (D.komut ? $("#masa") : ed).focus(); e.source.postMessage({ kiyafet: D.kiyafet }, "*"); if (e.data.boy > 60) f.style.height = `${Math.min(2400, Math.ceil(e.data.boy))}px`; });

// --- öneriler ve ara alan ---
let sonOneri = "";
const tazele = dene(async () => {
  [S.yazilar, S.adaylar] = await Promise.all([api("yazilar"), api("adaylar")]); D.cozumle = (s) => S.yazilar.find((y) => y.slug === s)?.meta.baslik; if (!S.slug) return; const slug = S.slug;
  const l = S.tarif ? [] : await api(`oneriler?slug=${slug}`); if (S.slug !== slug) return; S.oneriler = l;
  const b = $("#oneri-say"), a = $("#aday-say"); b.hidden = !l.length; b.textContent = `${l.length} öneri`; a.hidden = !S.adaylar.length; a.textContent = `${S.adaylar.length} sayfa adayı`;
  const iz = S.slug + l.map((o) => o.id) + S.adaylar.map((x) => x.id); if (iz !== sonOneri) { sonOneri = iz; D.oneriler = l; tazeleDefter(); if (!$("#ara").hidden) araCiz(); }
});
const karar = dene(async (o, k, neden) => { if (!(await kaydet())) return; const z = await api(`oneri/${o.id}`, { method: "POST", body: { karar: k, neden, temel: S.surum } }); if (z.slug === S.slug) { S.surum = z.surum; if (!S.kirli) metniKoy(z.govde); } await tazele(); if (!$("#ara").hidden) await araCiz(); const n = $(".oneri"); if (n) n.focus(); else (D.komut ? $("#masa") : ed).focus(); soyle(k === "kabul" ? "Metne işlendi. Ctrl+Z ile geri alabilirsin." : "Reddedildi. Not yeniden açık."); });
const git = (s) => { const i = metin().indexOf(s); if (i >= 0) { ed.dispatch({ selection: { anchor: i, head: i + s.length } }); ortala(); } };
function oneriKart(o, panel) {
  const ic = o.yeni !== null ? goster(o.yeni, el("div", { className: "hucre-ic yazi" })) : null; if (ic) ic.dataset.kiyafet = D.kiyafet;
  return el("article", { className: "oneri", tabIndex: 0, "aria-label": `Öneri: ${o.ozet}`, onfocus: () => panel && git(o.eski), onkeydown: (e) => {
    if (e.target !== e.currentTarget) return; const l = [...document.querySelectorAll(".oneri")], i = l.indexOf(e.currentTarget), f = { Enter: () => karar(o, "kabul"), y: () => karar(o, "kabul"), Delete: () => reddet(o), Backspace: () => reddet(o), n: () => reddet(o), ArrowDown: () => l[i + 1]?.focus(), ArrowUp: () => l[i - 1]?.focus(), Escape: () => (panel ? araAc() : (D.komut ? $("#masa") : ed).focus()) }[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } } },
    el("h3", {}, o.ozet), ic, o.cevap ? el("p", { className: "cevap" }, o.cevap) : null, o.yeni !== null ? el("details", {}, el("summary", {}, "Metindeki değişiklik"), el("del", {}, o.eski), el("ins", {}, o.yeni)) : null,
    el("div", { className: "dugmeler" }, el("button", { onclick: () => karar(o, "kabul") }, o.yeni === null ? "Okudum, notu sil" : "Kabul et"), el("button", { onclick: () => reddet(o) }, "Reddet")));
}
D.kart = (o) => oneriKart(o, false);
const siradaki = () => { const l = [...document.querySelectorAll("#metin .oneri")]; if (!l.length) return araAc(); const n = l[(l.indexOf(document.activeElement) + 1) % l.length]; n.focus({ preventScroll: true }); n.scrollIntoView({ block: "center" }); };
const araCiz = dene(async () => {
  const notlar = S.tarif ? [] : await api(`notlar/${S.slug}`), a = $("#ara"), l = D.acik ? ed.state.field(alan).dayanaksiz : S.oneriler;
  a.replaceChildren(el("h2", {}, "Ara alan"), ...S.adaylar.map((x) => el("article", { className: "adayk" }, el("h3", {}, x.baslik), el("p", {}, x.ozet), el("p", { className: "ipucu" }, x.olcu.map((o) => `${o.f} +${o.art} −${o.eks}`).join(", ")), x.tarifFarki ? el("details", {}, el("summary", {}, "Tarifte değişen"), el("ins", {}, x.tarifFarki)) : null, el("div", { className: "dugmeler" }, el("button", { onclick: () => adayAc(x) }, "Karşılaştır")))),
    ...l.map((o) => oneriKart(o, true)), D.acik && S.oneriler.length > l.length ? el("button", { className: "bekleyen", onclick: siradaki }, `${S.oneriler.length - l.length} öneri yazının içinde, hücresinin altında`) : null,
    el("h3", { className: "ayrac" }, notlar.length ? "Ajanı bekleyen notlar" : "Bekleyen not yok"),
    ...notlar.map((n) => el("button", { className: "bekleyen", onclick: () => { komutBitir(); git(n.ham); ed.focus(); } }, n.metin)),
    notlar.length ? el("button", { className: "asil", onclick: () => ajana() }, "Ajana gönder") : el("p", { className: "ipucu" }, S.tarif ? "Tarifi değiştir ya da içine %% not %% bırak, sonra Ctrl+Enter ile derlet." : "Yazarken Ctrl+M ile bir not bırak. Örnek: %% grafik: y = x² ile y = 2x'i karşılaştır %%"));
});
const reddet = (o) => kutu("Neden olmadı?", form([["neden", "Ajan bir sonraki denemede bunu okuyacak", ""]], async (g) => { kapat(); await karar(o, "ret", g.neden); }, "Reddet"));
const araAc = async () => { const a = $("#ara"); if (!a.hidden) { a.hidden = true; document.body.classList.remove("yanli"); ed.focus(); return; } await kaydet(); await tazele(); a.hidden = false; document.body.classList.add("yanli"); await araCiz(); (a.querySelector(".oneri, .adayk button") ?? a).focus(); };
const ajana = dene(async () => { if (!(await kaydet())) return; soyle("Gönderiliyor…", true); const r = await api(`ajan/${S.slug}`, { method: "POST" }); soyle(S.tarif ? "Tarif ajana gitti. Aday hazır olunca altta görünecek." : `${r.gonderilen} not ajana gitti. Öneriler hücrelerin altında belirecek.`); });

// --- komutlar ---
const K = [
  ["Yeni yazı", "Alt+N", yeni], ["Yazı aç", "Ctrl+O", () => palet(true)], ["Ajana not bırak", "Ctrl+M", () => { sarmala("%% ", " %%")(ed); }], ["Notları ajana gönder", "Ctrl+Enter", ajana], ["Sıradaki öneri", "Ctrl+J", siradaki], ["Ara alan", "Ctrl+Shift+J", araAc], ["Sayfa tasarımı: tarif aç", "Ctrl+Shift+O", () => palet("tarif")], ["Sayfa adayını karşılaştır", "", () => adayAc()], ["Bu yazıya özel tasarım", "", yazida(() => ac(`tarif:yazi:${S.slug}`))], ["Bu hücredeki figürün tarifi", "", () => { const c = hepsi()[D.komut ? D.secili : hucreNo(ed.state)], m = c && /figur:([a-z0-9-]+)/.exec(metin().slice(c.bas, c.son)); if (m) ac(`tarif:figur:${m[1]}`); else soyle("Bu hücrede figür yok"); }], ["Önceki derlemeye dön", "", derlemeGeri],
  ["Fotoğraf, video ya da dosya ekle", "Ctrl+Shift+F", dosyaSec], ["Grafik hücresi ekle", "", yazida(() => ekle(hucreNo(ed.state) + 1, GRAFIK, 19))], ["Hücre kipi", "Esc", () => komutaGec()], ["Hücre tuşları", "?", tuslar], ["Defter görünümü", "", () => { D.acik = ayar("defter") === false; ayar("defter", D.acik); D.komut = false; tazeleDefter(); soyle(D.acik ? "Defter görünümü" : "Düz metin görünümü"); }],
  ["Önizleme", "Ctrl+P", onizle], ["Yayınla", "Ctrl+Shift+Enter", yayinla], ["Yazı bilgileri", "Ctrl+,", bilgiler], ["Tam ekran", "F11", dene(tamEkran)], ["Metinde bul", "Ctrl+F", () => openSearchPanel(ed)],
  ["Kelime sayısı", "", () => soyle(`${kelime(metin())} kelime`)], ["Odak: yalnız bu paragraf", "", cevir("odak", "Odak", (v) => ed.dispatch({ effects: odakK.reconfigure(v ? odakEklenti : []) }))], ["Daktilo: satır ortada kalsın", "", cevir("daktilo", "Daktilo")],
  ["Vim tuşları", "", () => { const v = !ayar("vim"); ayar("vim", v); ed.dispatch({ effects: vimK.reconfigure(v ? vim() : []) }); soyle(`Vim ${v ? "açık" : "kapalı"}`); }],
  ["Yayındaki yazıyı aç", "", () => (S.yayinda ? window.open(okurAdres(S.slug), "_blank", "noopener") : soyle("Bu yazı henüz yayında değil"))], ["Bahçeyi aç", "", () => window.open(okurAdres(""), "_blank", "noopener")], ["Yayından kaldır", "", geriCek], ["Çöpe at", "", sil], ["Geri al", "Ctrl+Z", () => undo(ed)], ["Yinele", "Ctrl+Y", () => redo(ed)]];
async function palet(yalnizYazi) {
  const TR = yalnizYazi === "tarif" ? await api("tarifler").catch(() => []) : null; if (yalnizYazi) S.yazilar = await api("yazilar").catch(() => S.yazilar);
  const i = el("input", { placeholder: TR ? "Hangi sayfa?" : yalnizYazi ? "Hangi yazı?" : "Komut ya da yazı ara", autocomplete: "off", role: "combobox", "aria-controls": "sonuc", "aria-expanded": "true" }), u = el("ul", { id: "sonuc", role: "listbox" }); let sec = 0, l = [];
  const k = (s) => s.toLocaleLowerCase("tr"), calistir = (x) => { kapat(); x?.[2](); };
  const ciz = () => {
    const q = k(i.value).split(/\s+/).filter(Boolean), y = TR ? TR.map((t) => [t.baslik, t.bayat ? "derlenmedi" : t.tarifsiz ? "tarifi yok" : "", () => ac(`tarif:${t.hedef}`)]) : S.yazilar.map((z) => [z.meta.baslik, z.slug === S.slug ? "açık" : z.yayinda ? "yayında" : "taslak", () => ac(z.slug)]);
    l = [...(yalnizYazi ? [] : K), ...(yalnizYazi || q.length ? y : [])].filter((x) => q.every((w) => k(x[0]).includes(w))).slice(0, 40); sec = Math.min(sec, Math.max(0, l.length - 1));
    u.replaceChildren(...l.map((x, n) => el("li", { role: "option", id: `s${n}`, "aria-selected": String(n === sec), onclick: () => calistir(x) }, el("span", {}, x[0]), el("kbd", {}, x[1])))); if (!l.length) u.append(el("li", {}, "Eşleşme yok"));
    i.setAttribute("aria-activedescendant", `s${sec}`); u.children[sec]?.scrollIntoView({ block: "nearest" });
  };
  i.oninput = () => { sec = 0; ciz(); }; i.onkeydown = (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sec = (sec + (e.key === "ArrowDown" ? 1 : -1) + l.length) % (l.length || 1); ciz(); } if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); calistir(l[sec]); } };
  kutu(TR ? "Sayfa tasarımı" : yalnizYazi ? "Yazı aç" : "Komutlar", i, u); ciz(); i.focus();
}
const kisayol = (e) => {
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(); if (e.getModifierState("AltGraph")) return null;
  if (c && !e.altKey) { if (k === "enter") return e.shiftKey ? yayinla : ajana; if (e.shiftKey) return { j: araAc, o: () => palet("tarif"), f: dosyaSec }[k]; if (!e.shiftKey) return { k: () => palet(), o: () => palet(true), j: siradaki, p: onizle, ",": bilgiler, s: async () => { if (await kaydet()) soyle("Kaydedildi"); }, n: yeni, w: () => soyle("Kapatmak için Alt+F4"), t: () => {} }[k]; }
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
