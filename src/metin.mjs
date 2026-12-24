// Saf metin işleri: ön bilgi, ajan notları, Markdown. Dosya sistemi yok; hem sunucu hem editör kullanır.
import { anahtar, NOT_TURLERI } from "./dil.mjs";
export const TURLER = ["not", "ders", "hobi", "sayfa"];
export const OLGUNLUK = ["tohum", "filiz", "ağaç"];

export function slugYap(s) {
  const h = { ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", â: "a", î: "i", û: "u" };
  return String(s).toLocaleLowerCase("tr").replace(/[ığüşöçâîû]/g, (c) => h[c])
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");
}

export function ayir(ham) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(ham.replace(/\r\n/g, "\n"));
  const meta = {};
  if (!m) return { meta, govde: ham.replace(/\r\n/g, "\n") };
  for (const satir of m[1].split("\n")) {
    const k = /^([\p{L}_-]+):\s*(.*)$/u.exec(satir);
    if (!k) continue;
    let v = k[2].trim();
    try { if (/^["[{]|^-?\d+(\.\d+)?$|^(true|false)$/.test(v)) v = JSON.parse(v); } catch { /* düz metin kalsın */ }
    meta[k[1]] = v;
  }
  return { meta, govde: ham.replace(/\r\n/g, "\n").slice(m[0].length).replace(/^\n/, "") };
}

export function birlestir(meta, govde) {
  const satirlar = Object.entries(meta).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return `---\n${satirlar.join("\n")}\n---\n\n${govde.replace(/\s*$/, "")}\n`;
}

const notTuru = (s) => { const k = anahtar(s); return NOT_TURLERI[k] ?? k; };
/** %% not %% işaretlerini bulur. Kod blokları ve `satır içi kod` sayılmaz.
 *  Not paragraf sınırını geçemez: kapanmamış not paragraf sonuna kadar uzanır ve kapali=false olur. */
export function notlariBul(md) {
  const out = [];
  let i = 0;
  const n = md.length;
  while (i < n) {
    if (i === 0 || md[i - 1] === "\n") {
      const f = /^ {0,3}(`{3,}|~{3,})[^\n]*(?:\n|$)/.exec(md.slice(i, i + 300));
      if (f) {
        const kapat = new RegExp(`^ {0,3}${f[1][0] === "`" ? "`" : "~"}{${f[1].length},}[ \\t]*$`, "m");
        const k = kapat.exec(md.slice(i + f[0].length));
        i = k ? i + f[0].length + k.index + k[0].length : n;
        continue;
      }
    }
    if (md[i] === "`") {
      const t = /^`+/.exec(md.slice(i))[0];
      let j = i + t.length, bulundu = -1;
      while (j < n) {
        const p = md.indexOf(t, j);
        if (p < 0 || /\n[ \t]*\n/.test(md.slice(j, p))) break;
        if (md[p + t.length] !== "`" && md[p - 1] !== "`") { bulundu = p; break; }
        j = p + 1;
      }
      i = bulundu >= 0 ? bulundu + t.length : i + t.length;
      continue;
    }
    if (md.startsWith("%%", i)) {
      const kalan = md.slice(i + 2);
      const bos = /\n[ \t]*\n/.exec(kalan);
      const sinir = bos ? bos.index : kalan.length;
      const k = kalan.indexOf("%%");
      const kapali = k >= 0 && k < sinir;
      const son = kapali ? i + 2 + k + 2 : i + 2 + sinir;
      const ic = kalan.slice(0, kapali ? k : sinir).trim();
      const ozel = ic.startsWith("!");
      const tur = /^(görsel|figür|grafik|stil|kaynak|düzelt|genişlet|soru|bağla|chart|figure|visual|style|expand|fix|source|link|question)\s*:/iu.exec(ic);
      out.push({ bas: i, son, ham: md.slice(i, son), metin: ozel ? ic.slice(1).trim() : ic, ozel, kapali,
        tur: tur ? notTuru(tur[1]) : "serbest", satir: md.slice(0, i).split("\n").length });
      i = son;
      continue;
    }
    i++;
  }
  return out;
}

export function notlariSil(md) {
  let out = "", p = 0;
  for (const x of notlariBul(md)) { out += md.slice(p, x.bas); p = x.son; }
  return (out + md.slice(p)).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
}

export const duzMetin = (md) => notlariSil(md).replace(/```[\s\S]*?```/g, " ").replace(/!\[\[[^\]]*\]\]/g, " ")
  .replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, a, b) => b || a).replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/<[^>]+>/g, " ").replace(/[#>*_`~]+/g, "").replace(/\s+/g, " ").trim();

export const baglar = (md) => [...new Set([...notlariSil(md).matchAll(/(?<!!)\[\[([^\]|#]+)/g)].map((m) => slugYap(m[1])))];
export const figurler = (md) => [...new Set([...md.matchAll(/!\[\[figure?:([a-z0-9-]+)/g)].map((m) => m[1]))];
export const kelime = (md) => { const d = duzMetin(md); return d ? d.split(" ").length : 0; };

/** Yazıyı defter hücrelerine böler: boş satırla ayrılan bloklar; kod, $$ ve girintili devamlar bölünmez. */
export function hucreler(md) {
  const out = []; let p = 0, h = null, cit = null, formul = false;
  for (const s of md.split("\n")) {
    const son = p + s.length, bos = !s.trim(), f = /^ {0,3}(`{3,}|~{3,})/.exec(s);
    if (cit) { h.son = son; if (f && f[1][0] === cit[0] && f[1].length >= cit.length && !s.slice(f[0].length).trim()) cit = null; }
    else if (formul) { h.son = son; if (s.trimEnd().endsWith("$$")) formul = false; }
    else if (bos) h = null;
    else {
      const once = out.at(-1);
      if (!h && once && /^(\t| {2,})\S/.test(s) && /^\s*([-*+]|\d+[.)]|\[\^)/.test(md.slice(once.bas, once.son))) { h = once; h.son = son; }
      if (!h) out.push(h = { bas: p, son }); else h.son = son;
      if (f) cit = f[1]; else { const t = s.trim(); if (t.startsWith("$$") && !(t.length > 4 && t.endsWith("$$"))) formul = true; }
    }
    p = son + 1;
  }
  return out;
}
