// Interface language. English is written in the source; src/dil-tr.mjs holds the Turkish. Used by the server, the command and the desk.
import tr from "./dil-tr.mjs";

export const DILLER = { en: { tarih: "en-GB", sayi: "en-US" }, tr: { tarih: "tr-TR", sayi: "tr-TR" } };
const SOZLUK = { tr };
let simdi = typeof document === "undefined" ? "en" : document.documentElement.lang;
export const dilSec = (d) => { simdi = Object.hasOwn(DILLER, d) ? d : "en"; return simdi; };
export const dil = () => (Object.hasOwn(DILLER, simdi) ? simdi : "en");

/** Looks up an English sentence; {0}, {1}… are filled in order. */
export const cevir = (k, ...v) => (SOZLUK[dil()]?.[k] ?? k).replace(/\{(\d)\}/g, (_, i) => v[i] ?? "");
/** _`Deleted ${n} posts` → key "Deleted {0} posts" */
export const _ = (s, ...v) => cevir(s.reduce((a, b, i) => a + (i ? `{${i - 1}}` : "") + b, ""), ...v);

/** Stored values keep their original names in the files; only what people see is translated. */
const ADLAR = { ders: "lesson", hobi: "hobby", not: "note", sayfa: "page", tohum: "seed", filiz: "sprout", "ağaç": "tree", grafik: "chart", "görsel": "figure", stil: "style", "genişlet": "expand", "düzelt": "fix", kaynak: "source", "bağla": "link", soru: "question", serbest: "free" };
export const adi = (k) => (dil() === "tr" ? k : ADLAR[k] ?? k);
/** English spelling → stored name, for note types. */
export const NOT_TURLERI = { chart: "grafik", figure: "görsel", visual: "görsel", "figür": "görsel", style: "stil", expand: "genişlet", fix: "düzelt", source: "kaynak", link: "bağla", question: "soru" };
export const kucult = (s) => String(s).toLocaleLowerCase(dil());
/** Keyword comparison that works for both I/ı and İ/i. */
export const anahtar = (s) => String(s).toLocaleLowerCase("tr").replaceAll("ı", "i");
export const sayiBicimi = (o) => new Intl.NumberFormat(DILLER[dil()].sayi, o);
