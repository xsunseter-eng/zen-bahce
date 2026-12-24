// Defter görünümü: tek metin, hücre hücre. İmlecin olduğu hücre kaynak, ötekiler işlenmiş görünür; ajan önerileri ait olduğu hücrenin altında canlı durur.
import { StateField, StateEffect } from "@codemirror/state";
import { EditorView, Decoration, WidgetType } from "@codemirror/view";
import { hucreler, notlariBul } from "../src/metin.mjs";
import { _ } from "../src/dil.mjs";
import { isle } from "../src/isle.mjs";

export const yenile = StateEffect.define();
/** Masanın paylaştığı durum: komut kipi, seçili hücre, öneriler, kart çizici, kıyafet. */
export const D = { komut: false, secili: 0, oneriler: [], kart: null, cozumle: () => null, kiyafet: "varsayilan", tarif: false, acik: true, tiklandi: null };
const YASAK = "script,style,link,meta,base,object,embed,form,iframe:not([sandbox])";

/** Metni güvenli DOM'a çevirir: notlar rozet olur, sahipsiz dipnot işaretleri üst simge kalır. */
export function goster(metin, hedef) {
  let s = metin, p = 0, o = ""; const n = notlariBul(metin); for (const x of n) { o += s.slice(p, x.bas) + `\uE000${n.indexOf(x)}\uE001`; p = x.son; } s = o + s.slice(p);
  if (!/^\[\^[^\]]+\]:/m.test(s)) s = s.replace(/\[\^([^\]\s]+)\]/g, "\uE002$1\uE003"); else s = s.replace(/^\[\^([^\]]+)\]:/gm, "\uE002$1\uE003");
  const t = document.createElement("template"); t.innerHTML = isle(s, { cozumle: D.cozumle }); t.content.querySelectorAll(YASAK).forEach((x) => x.remove());
  t.content.querySelectorAll("*").forEach((e) => { for (const a of [...e.attributes]) if (/^on/i.test(a.name) || a.name === "id") e.removeAttribute(a.name); });
  const g = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT), l = []; while (g.nextNode()) l.push(g.currentNode);
  for (const d of l) {
    const re = D.tarif ? /\uE000(\d+)\uE001|\uE002([^\uE003]+)\uE003|(#[0-9a-f]{6}\b)/gi : /\uE000(\d+)\uE001|\uE002([^\uE003]+)\uE003/g; if (!re.test(d.data)) continue; re.lastIndex = 0;
    const f = document.createDocumentFragment(); let q = 0; for (const m of d.data.matchAll(re)) {
      f.append(d.data.slice(q, m.index)); q = m.index + m[0].length;
      if (m[1]) { const x = n[+m[1]], e = document.createElement("span"); e.className = x.ozel ? "cip ozel" : x.kapali ? "cip" : "cip acik"; e.textContent = x.metin || _`empty note`; f.append(e); }
      else if (m[2]) { const e = document.createElement("sup"); e.textContent = m[2]; f.append(e); }
      else { const e = document.createElement("i"); e.className = "renk"; e.style.background = m[3]; f.append(e, m[3]); }
    } f.append(d.data.slice(q)); d.replaceWith(f);
  }
  hedef.replaceChildren(t.content); return hedef;
}

class Hucre extends WidgetType {
  constructor(metin, no, secili) { super(); this.metin = metin; this.no = no; this.secili = secili; }
  eq(o) { return o.metin === this.metin && o.secili === this.secili && o.no === this.no && o.kiyafet === this.kiyafet; }
  toDOM(v) {
    const d = document.createElement("div"), ic = document.createElement("div"), b = document.createElement("button"); d.className = "hucre"; d.dataset.metin = this.metin; ic.className = "hucre-ic yazi"; ic.dataset.kiyafet = D.kiyafet;
    b.className = "hucre-no"; b.tabIndex = -1; goster(this.metin, ic); if (!ic.textContent.trim() && !ic.querySelector("img,iframe,video,audio,svg,hr")) ic.textContent = this.metin;
    d.append(b, ic); this.isle(d);
    b.onmousedown = (e) => { e.preventDefault(); D.tiklandi(v, d, null); };
    ic.onmousedown = (e) => { if (e.button || e.target.closest("video,audio,summary,.g-tablo,button")) return; const a = e.target.closest("a"); e.preventDefault(); if (a && (e.ctrlKey || e.metaKey)) { D.bag?.(a); return; } D.tiklandi(v, d, document.caretPositionFromPoint?.(e.clientX, e.clientY)); };
    ic.onclick = (e) => { if (e.target.closest("a")) e.preventDefault(); };
    new ResizeObserver(() => v.requestMeasure()).observe(d); return d;
  }
  isle(d) { d.classList.toggle("secili", this.secili); d.firstChild.textContent = this.no; d.firstChild.title = _`Cell ${this.no}: edit`; }
  updateDOM(d) { if (d.dataset.metin !== this.metin || !d.classList.contains("hucre")) return false; this.isle(d); return true; }
  get estimatedHeight() { return /!\[\[figure?:|```(?:grafik|chart)/.test(this.metin) ? 460 : 30 + 30 * Math.ceil(this.metin.length / 80); }
  ignoreEvent() { return true; }
}
class OneriKutu extends WidgetType {
  constructor(o) { super(); this.o = o; } eq(x) { return x.o.id === this.o.id; }
  toDOM(v) { const d = document.createElement("div"); d.className = "oneri-yeri"; d.append(D.kart(this.o)); new ResizeObserver(() => v.requestMeasure()).observe(d); return d; }
  get estimatedHeight() { return 300; } ignoreEvent() { return true; }
}
function kur(s) {
  const m = s.doc.toString(), h = hucreler(m); if (!D.acik) return { h, dec: Decoration.none, dayanaksiz: D.oneriler };
  const r = s.selection.main, l = [], dayanaksiz = []; D.secili = Math.max(0, Math.min(D.secili, h.length - 1));
  h.forEach((c, i) => { const aktif = !D.komut && c.bas <= r.to && c.son >= r.from; if (aktif) for (let p = c.bas; p <= c.son;) { const q = s.doc.lineAt(p); l.push(Decoration.line({ class: "cm-aktif" }).range(q.from)); p = q.to + 1; } else l.push(Decoration.replace({ widget: new Hucre(m.slice(c.bas, c.son), i + 1, D.komut && i === D.secili), block: true }).range(c.bas, c.son)); });
  for (let i = 1; i <= s.doc.lines; i++) { const q = s.doc.line(i); if (!q.length && !(!D.komut && r.from <= q.to && r.to >= q.from) && !h.some((c) => c.bas <= q.from && c.son >= q.to)) l.push(Decoration.line({ class: "cm-bosluk" }).range(q.from)); }
  for (const o of D.oneriler) { const p = m.indexOf(o.eski), c = p >= 0 && h.findLast((x) => x.bas <= p); if (!c) { dayanaksiz.push(o); continue; } l.push(Decoration.widget({ widget: new OneriKutu(o), block: true, side: 1 }).range(c.son)); }
  return { h, dec: Decoration.set(l, true), dayanaksiz };
}
export const alan = StateField.define({ create: kur, update: (v, tr) => (tr.docChanged || tr.selection || tr.effects.some((e) => e.is(yenile)) ? kur(tr.state) : v), provide: (f) => EditorView.decorations.from(f, (v) => v.dec) });
export const hucreNo = (s, p = s.selection.main.head) => { const h = s.field(alan).h, i = h.findIndex((c) => c.bas <= p && c.son >= p); return i >= 0 ? i : Math.max(0, h.findLastIndex((c) => c.son < p)); };
/** Ok tuşu hücre sınırında komşu hücreye geçer; içeride olağan davranış sürer. */
export const dikey = (yon) => (v) => {
  const s = v.state, r = s.selection.main; if (!D.acik || !r.empty) return false; const h = s.field(alan).h, i = h.findIndex((c) => c.bas <= r.head && c.son >= r.head);
  if (i >= 0) { const q = v.moveVertically(r, yon > 0); if (q.head !== r.head && q.head >= h[i].bas && q.head <= h[i].son) return false; }
  const n = i >= 0 ? h[i + yon] : yon > 0 ? h.find((c) => c.bas > r.head) : h.findLast((c) => c.son < r.head); if (!n) { if (yon > 0 && i >= 0) return false; return i < 0 && yon > 0; }
  v.dispatch({ selection: { anchor: yon > 0 ? n.bas : s.doc.lineAt(n.son).from }, scrollIntoView: true, userEvent: "select" }); return true;
};
