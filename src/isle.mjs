// Markdown → HTML. Matematik (KaTeX), kod renklendirme, dipnot, [[bağ]], ![[figur:ad|başlık|yükseklik]].
import MarkdownIt from "markdown-it";
import dipnot from "markdown-it-footnote";
import katex from "katex";
import hljs from "highlight.js/lib/common";
import { notlariSil, slugYap } from "./metin.mjs";
import { _, anahtar } from "./dil.mjs";
import { grafik } from "./grafik.mjs";

export const kac = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const formul = (t, blok) => katex.renderToString(t, { displayMode: blok, throwOnError: false, strict: false, trust: false });

function matematik(md) {
  md.inline.ruler.after("escape", "formul", (s, sessiz) => {
    if (s.src[s.pos] !== "$") return false;
    const cift = s.src[s.pos + 1] === "$", ac = cift ? 2 : 1, b = s.pos + ac;
    if (/\s/.test(s.src[b] ?? " ") && !cift) return false;
    let e = b;
    while ((e = s.src.indexOf(cift ? "$$" : "$", e)) >= 0 && s.src[e - 1] === "\\") e++;
    if (e <= b || e >= s.posMax || (!cift && (/\s/.test(s.src[e - 1]) || /\d/.test(s.src[e + 1] ?? "")))) return false;
    if (!sessiz) { const t = s.push("formul", "", 0); t.content = s.src.slice(b, e); t.markup = cift ? "$$" : "$"; }
    s.pos = e + ac;
    return true;
  });
  md.block.ruler.before("fence", "formul_blok", (s, bas, son, sessiz) => {
    const al = (i) => s.src.slice(s.bMarks[i] + s.tShift[i], s.eMarks[i]);
    const ilk = al(bas).trim();
    if (!ilk.startsWith("$$")) return false;
    let i = bas, metin;
    if (ilk.length > 4 && ilk.endsWith("$$")) metin = ilk.slice(2, -2);
    else {
      if (ilk.slice(2).includes("$$")) return false;
      const p = [ilk.slice(2)];
      for (i = bas + 1; i < son; i++) { const l = al(i).trimEnd(); if (l.endsWith("$$")) { p.push(l.slice(0, -2)); break; } p.push(l); }
      if (i >= son) return false;
      metin = p.join("\n");
    }
    if (sessiz) return true;
    const t = s.push("formul_blok", "", 0); t.block = true; t.content = metin; t.map = [bas, i + 1]; s.line = i + 1;
    return true;
  }, { alt: ["paragraph", "blockquote", "list"] });
  md.renderer.rules.formul = (t, i) => formul(t[i].content, t[i].markup === "$$");
  md.renderer.rules.formul_blok = (t, i) => `<div class="formul">${formul(t[i].content, true)}</div>\n`;
}

const BOY = { "küçük": "kucuk", small: "kucuk", tam: "tam", full: "tam" };
/** Medya adı ölçüsünü taşır: kayik-1a2b3c4d-1600x1200.webp */
function medya(ne, ad, boy, kok) {
  const u = `${kok}/medya/${encodeURIComponent(ne)}`, uz = /\.(\w+)$/.exec(ne)?.[1].toLowerCase() ?? "", o = /-(\d+)x(\d+)\.\w+$/.exec(ne);
  const en = o ? ` width="${o[1]}" height="${o[2]}"` : "", alt = ad ? `<span class="altyazi">${kac(ad)}</span>` : "", s = BOY[boy && anahtar(boy)];
  const sar = (ic, t) => `<span class="figur ${t}${s ? ` boy-${s}` : ""}"${o ? ` style="--oran:${(o[1] / o[2]).toFixed(3)}"` : ""}>${ic}${alt}</span>`;
  if (/^(mp4|webm|mov|m4v)$/.test(uz)) return sar(`<video src="${u}"${en} controls playsinline preload="metadata" aria-label="${kac(ad || ne)}"></video>`, "video");
  if (/^(mp3|m4a|ogg|opus|wav|flac)$/.test(uz)) return sar(`<audio src="${u}" controls preload="metadata" aria-label="${kac(ad || ne)}"></audio>`, "ses");
  if (/^(png|jpe?g|webp|gif|avif|svg)$/.test(uz)) return sar(`<img src="${u}" alt="${kac(ad)}"${en} loading="lazy" decoding="async">`, "foto");
  return `<a class="dosya" href="${u}">${kac(ad || ne)} (${kac(uz.toUpperCase() || _`file`)})</a>`;
}

function koseli(md) {
  md.inline.ruler.before("link", "koseli", (s, sessiz) => {
    const m = /^(!?)\[\[([^\]\n]+)\]\]/.exec(s.src.slice(s.pos, s.pos + 400));
    if (!m) return false;
    if (!sessiz) { const t = s.push(m[1] ? "gomme" : "bag", "", 0); t.content = m[2]; }
    s.pos += m[0].length;
    return true;
  });
  md.renderer.rules.bag = (t, i, o, env) => {
    const [hedef, ad] = t[i].content.split("|"), slug = slugYap(hedef), y = env.cozumle?.(slug);
    return y ? `<a class="ic-bag" href="${env.kok ?? ""}/${slug}">${kac(ad || y)}</a>`
      : `<span class="ekilmemis" title="${_`Not written yet`}">${kac(ad || hedef)}</span>`;
  };
  md.renderer.rules.gomme = (t, i, o, env) => {
    const [ne, ad = "", boy] = t[i].content.split("|").map((x) => x.trim()), kok = env.kok ?? "";
    const f = /^figure?:([a-z0-9-]+)$/.exec(ne);
    if (f) {
      const h = Math.min(1400, Math.max(160, Number(boy) || 560));
      return `<span class="figur" role="figure" aria-label="${kac(ad || f[1])}"><iframe src="${kok}/figur/${f[1]}/" title="${kac(ad || f[1])}" height="${h}" loading="lazy" sandbox="allow-scripts"></iframe>${ad ? `<span class="altyazi">${kac(ad)}</span>` : ""}</span>`;
    }
return medya(ne, ad, boy, kok);
  };
}

const md = new MarkdownIt({ html: true, linkify: true, typographer: true, quotes: "“”‘’",
  highlight: (kod, dil) => { try { return dil && hljs.getLanguage(dil) ? hljs.highlight(kod, { language: dil }).value : ""; } catch { return ""; } } })
  .use(dipnot).use(matematik).use(koseli);
const fence = md.renderer.rules.fence;
md.renderer.rules.fence = (t, i, o, e, r) => (t[i].info.trim() === "grafik" || t[i].info.trim() === "chart" ? grafik(t[i].content, { tek: e.tek }) : fence(t, i, o, e, r));
// Tek paragrafta art arda konan fotoğraflar yan yana sıra olur.
md.core.ruler.push("galeri", (s) => { s.tokens.forEach((t, i) => { if (t.type !== "inline" || s.tokens[i - 1]?.type !== "paragraph_open") return; const c = t.children.filter((x) => x.type !== "softbreak" && (x.content || x.type !== "text")); if (c.length && c.every((x) => x.type === "gomme")) { const g = c.length > 1 && c.every((x) => !/^figure?:/.test(x.content)); for (const j of [i - 1, i + 1]) s.tokens[j].tag = "div"; s.tokens[i - 1].attrSet("class", g ? "galeri" : "gomulu"); t.children = c; } }); });
md.renderer.rules.heading_open = (t, i, o, e, r) => {
  const ad = slugYap(t[i + 1].children.filter((c) => c.content).map((c) => c.content).join(""));
  const g = (e.basliklar ??= new Map()), n = g.get(ad) ?? 0; g.set(ad, n + 1);
  t[i].attrSet("id", n ? `${ad}-${n}` : ad || `b-${i}`);
  return r.renderToken(t, i, o);
};
md.renderer.rules.table_open = () => '<div class="tablo"><table>';
md.renderer.rules.table_close = () => "</table></div>";

/** Notlar her durumda silinir: bu işlevden geçen hiçbir çıktıda %%not%% bulunmaz. */
export const isle = (metin, env = {}) => md.render(notlariSil(metin), { ...env });
