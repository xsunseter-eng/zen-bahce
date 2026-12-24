// ```grafik bloğu: birkaç satır tarif (İngilizce ya da Türkçe sözcüklerle) → site renkleriyle SVG. Betik çalıştırmaz, ifadeyi kendi ayrıştırıcısı hesaplar.
import { _, anahtar, sayiBicimi } from "./dil.mjs";
const kac = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** Ad içindeki C_L alt simge olur. */
const simge = (s, svg) => kac(s).replace(/([\p{L}])_(\w+)/gu, svg ? '$1<tspan dy="3" font-size="10">$2</tspan><tspan dy="-3">&#8203;</tspan>' : "$1<sub>$2</sub>");
const ISLEV = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, karekok: Math.sqrt, abs: Math.abs, min: Math.min, max: Math.max, isaret: Math.sign };
/** "0.5*x^2 + sin(x)" → işlev. Çarpma işareti yazılmayabilir: 2x, 3sin(x). */
export function ifade(s) {
  const t = s.replace(/−/g, "-").replace(/[·×]/g, "*").replace(/π/g, "pi").match(/\d+(?:\.\d+)?(?:e[+-]?\d+)?|[a-zA-Z_]+|[-+*/^(),]|\S/g) ?? []; let i = 0;
  const bekle = (c) => { if (t[i++] !== c) throw new Error(_`"${s}": expected ${c}`); };
  const topla = () => { let a = carp(); while (t[i] === "+" || t[i] === "-") { const o = t[i++], l = a, r = carp(); a = o === "+" ? (x) => l(x) + r(x) : (x) => l(x) - r(x); } return a; };
  const carp = () => { let a = tekli(); for (;;) { const o = t[i]; if (o === "*" || o === "/") i++; else if (!o || !/^[\w(]/.test(o)) return a; const l = a, r = tekli(); a = o === "/" ? (x) => l(x) / r(x) : (x) => l(x) * r(x); } };
  const tekli = () => { if (t[i] === "-") { i++; const a = tekli(); return (x) => -a(x); } if (t[i] === "+") { i++; return tekli(); } return us(); };
  const us = () => { const a = atom(); if (t[i] !== "^") return a; i++; const b = tekli(); return (x) => a(x) ** b(x); };
  const atom = () => {
    const k = t[i++]; if (k === undefined) throw new Error(_`"${s}" is unfinished`);
    if (/^\d/.test(k)) return () => Number(k); if (k === "x") return (x) => x; if (k === "pi") return () => Math.PI; if (k === "e") return () => Math.E;
    if (k === "(") { const a = topla(); bekle(")"); return a; }
    if (Object.hasOwn(ISLEV, k)) { bekle("("); const a = [topla()]; while (t[i] === ",") { i++; a.push(topla()); } bekle(")"); return (x) => ISLEV[k](...a.map((f) => f(x))); }
    throw new Error(_`"${s}": unknown name "${k}"`);
  };
  const f = topla(); if (i < t.length) throw new Error(_`"${s}": unexpected "${t[i]}"`); return f;
}
const SATIR = { title: "başlık", "başlik": "başlık", line: "çizgi", lines: "çizgi", point: "nokta", points: "nokta", bar: "sütun", bars: "sütun", reference: "referans", ref: "referans" };
const SAYI = "-?\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?", ARALIK = new RegExp(`\\s*(${SAYI})\\s*\\.\\.\\s*(${SAYI})\\s*$`, "i");
export function coz(metin) {
  const g = { baslik: "", x: { ad: "" }, y: { ad: "" }, seri: [], ref: [] };
  for (const ham of metin.replace(/−/g, "-").split("\n")) {
    const s = ham.trim(); if (!s || s.startsWith("#")) continue;
    const m = /^([\p{L}]+)\s*(?:"([^"]*)")?\s*:\s*(.*)$/u.exec(s); if (!m) throw new Error(_`Cannot read this line: ${s}`);
    const h = anahtar(m[1]), k = SATIR[h] ?? h, ad = m[2] ?? "", v = m[3].trim();
    if (k === "başlık") g.baslik = v;
    else if (k === "x" || k === "y") { const a = ARALIK.exec(v); g[k] = { ad: a ? v.slice(0, a.index).trim() : v, ...(a ? { a: +a[1], b: +a[2] } : {}) }; if (a && g[k].a >= g[k].b) throw new Error(_`${k} range is reversed: ${v}`); }
    else if (k === "referans") { if (!Number.isFinite(+v) || !v) throw new Error(_`reference must be a number: ${v}`); g.ref.push({ ad, v: +v }); }
    else if (k === "sütun") g.seri.push({ tur: "sutun", ad, n: v.split(";").filter((q) => q.trim()).map((q) => { const p = new RegExp(`^(.+?)\\s+(${SAYI})$`).exec(q.trim()); if (!p) throw new Error(_`Write bars as "Name number; Name number": ${q.trim()}`); return [p[1], +p[2]]; }) });
    else if (k === "çizgi" || k === "nokta") {
      const veri = new RegExp(`^(${SAYI}\\s+${SAYI}\\s*;?\\s*)+$`).test(v) && (v.includes(";") || k === "nokta");
      if (veri) g.seri.push({ tur: k === "çizgi" ? "cizgi" : "nokta", ad, n: v.split(";").filter((q) => q.trim()).map((q) => q.trim().split(/\s+/).map(Number)) });
      else if (k === "nokta") throw new Error(_`Write points as "x y; x y": ${v}`); else g.seri.push({ tur: "cizgi", ad, f: ifade(v) });
    } else throw new Error(_`Unknown line type: ${m[1]}`);
  }
  if (!g.seri.length) throw new Error(_`At least one line, points or bars is required`); if (g.seri.length > 4) throw new Error(_`Four series at most; put the rest in a second chart`);
  const su = g.seri.filter((s) => s.tur === "sutun"); if (su.length && su.length !== g.seri.length) throw new Error(_`Bars cannot share a chart with lines or points`);
  if (g.seri.some((s) => s.f) && g.x.a === undefined) throw new Error(_`A function needs an x range, for example: x: time (s) 0..10`);
  return g;
}
const adim = (a, n) => { const h = a / n, p = 10 ** Math.floor(Math.log10(h)), k = h / p; return (k < 1.5 ? 1 : k < 3 ? 2 : k < 7 ? 5 : 10) * p; };
const sayi = (v) => (Math.abs(v) >= 1e6 || (v && Math.abs(v) < 1e-3) ? v.toExponential(1) : sayiBicimi({ maximumFractionDigits: 3 }).format(Math.abs(v) < 1e-12 ? 0 : v)).replace("-", "−");
const cent = (a, b, n) => { const s = adim(b - a, n), o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-9; v += s) o.push(v); return o; };
function svg(g, G, Y) {
  const s = g.seri, sutun = s[0].tur === "sutun", kat = sutun ? [...new Set(s.flatMap((q) => q.n.map((p) => p[0])))] : null;
  const xs = s.flatMap((q) => (q.f || sutun ? [] : q.n.map((p) => p[0]))), xa = g.x.a ?? Math.min(...xs), xb = g.x.b ?? Math.max(...xs), xA = xa === xb ? xa - 1 : xa, xB = xa === xb ? xb + 1 : xb;
  const nk = s.map((q) => (q.f ? Array.from({ length: 181 }, (_, i) => { const x = xA + ((xB - xA) * i) / 180; return [x, q.f(x)]; }) : q.n));
  const ys = nk.flat().map((p) => p[1]).filter(Number.isFinite).concat(g.ref.map((r) => r.v)); if (!ys.length) throw new Error(_`Nothing to draw in this range`);
  let ya = g.y.a ?? Math.min(...ys), yb = g.y.b ?? Math.max(...ys); if (g.y.a === undefined) { if (sutun || (ya > 0 && ya < yb * .4)) ya = Math.min(0, ya); if (ya === yb) { ya -= 1; yb += 1; } const a = adim(yb - ya, 5); ya = Math.floor(ya / a + 1e-9) * a; yb = Math.ceil(yb / a - 1e-9) * a; }
  const yc = cent(ya, yb, 5), sol = 16 + Math.max(...yc.map((v) => sayi(v).length)) * 7.2, sag = 18, ust = 38, alt = 48, W = G - sol - sag, H = Y - ust - alt;
  const X = (x) => sol + ((x - xA) / (xB - xA)) * W, K = (y) => ust + H - ((y - ya) / (yb - ya)) * H, k1 = (v) => v.toFixed(1);
  let o = yc.map((v) => `<path class="g-izgara" d="M${sol} ${k1(K(v))}H${G - sag}"/><text x="${sol - 8}" y="${k1(K(v) + 4)}" text-anchor="end">${sayi(v)}</text>`).join("");
  const taban = Math.min(Math.max(0, ya), yb);
  if (sutun) {
    const b = W / kat.length, w = Math.min(24, (b * .7 - 2 * (s.length - 1)) / s.length), top = w * s.length + 2 * (s.length - 1);
    kat.forEach((c, i) => { const sg = Math.max(3, Math.floor(b / 7)); o += `<text x="${k1(sol + b * (i + .5))}" y="${Y - alt + 19}" text-anchor="middle">${kac(c.length > sg ? `${c.slice(0, sg - 1)}…` : c)}</text>`; });
    s.forEach((q, j) => q.n.forEach(([c, v]) => { const x = sol + b * (kat.indexOf(c) + .5) - top / 2 + j * (w + 2), y0 = K(taban), y1 = K(v), r = Math.min(4, Math.abs(y1 - y0), w / 2), d = y1 <= y0 ? 1 : -1; o += `<path class="g-dolu s${j + 1}" d="M${k1(x)} ${k1(y0)}V${k1(y1 + d * r)}Q${k1(x)} ${k1(y1)} ${k1(x + r)} ${k1(y1)}H${k1(x + w - r)}Q${k1(x + w)} ${k1(y1)} ${k1(x + w)} ${k1(y1 + d * r)}V${k1(y0)}Z"><title>${kac(c)}${q.ad ? `, ${kac(q.ad)}` : ""}: ${sayi(v)}</title></path>${s.length === 1 && b > 34 ? `<text class="g-deger" x="${k1(x + w / 2)}" y="${k1(y1 - d * 7 + (d < 0 ? 8 : 0))}" text-anchor="middle">${sayi(v)}</text>` : ""}`; }));
  } else for (const v of cent(xA, xB, G > 500 ? 8 : 5)) o += `<text x="${k1(X(v))}" y="${Y - alt + 19}" text-anchor="middle">${sayi(v)}</text>`;
  o += `<path class="g-eksen" d="M${sol} ${k1(K(taban))}H${G - sag}"/>`;
  for (const r of g.ref) if (r.v >= ya && r.v <= yb) o += `<path class="g-ref" d="M${sol} ${k1(K(r.v))}H${G - sag}"/><text class="g-deger" x="${G - sag}" y="${k1(K(r.v) - 6)}" text-anchor="end">${kac(r.ad)} ${sayi(r.v)}</text>`;
  const ic = ([x, y]) => x >= xA && x <= xB && Number.isFinite(y);
  s.forEach((q, j) => {
    if (q.tur === "cizgi") { let d = "", acik = false; for (const p of nk[j]) { if (!ic(p) || p[1] < ya - (yb - ya) || p[1] > yb + (yb - ya)) { acik = false; continue; } d += `${acik ? "L" : "M"}${k1(X(p[0]))} ${k1(K(p[1]))}`; acik = true; } o += `<path class="g-cizgi s${j + 1}" d="${d}"/>`; }
    if (q.tur === "nokta" || (!q.f && q.tur === "cizgi" && q.n.length <= 12)) for (const p of nk[j]) if (ic(p) && p[1] >= ya && p[1] <= yb) o += `<circle class="g-dolu g-nokta s${j + 1}" cx="${k1(X(p[0]))}" cy="${k1(K(p[1]))}" r="4.5"><title>${q.ad ? `${kac(q.ad)}: ` : ""}${sayi(p[0])}; ${sayi(p[1])}</title></circle>`;
  });
  o += `<text class="g-ad" x="${sol}" y="14">${simge(g.y.ad, true)}</text><text class="g-ad" x="${G - sag}" y="${Y - 8}" text-anchor="end">${simge(g.x.ad, true)}</text>`;
  const id = `g${[...JSON.stringify(g.seri.map((q) => [q.ad, q.n])) + g.baslik + G].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) | 0, 7) >>> 0}`;
  return `<svg class="${G > 500 ? "g-genis" : "g-dar"}" viewBox="0 0 ${G} ${Y}" role="img" aria-label="${kac(g.baslik || g.y.ad || _`Chart`)}"${sutun ? "" : ` data-x="${[xA, xB, sol, G - sag].join()}"`}><clipPath id="${id}"><rect x="${sol - 6}" y="${ust - 6}" width="${W + 12}" height="${H + 12}"/></clipPath>${o.replace(/<path class="g-cizgi/g, `<path clip-path="url(#${id})" class="g-cizgi`)}</svg>`;
}
function tablo(g) {
  const s = g.seri, x = s.some((q) => !q.f) ? [...new Set(s.flatMap((q) => (q.f ? [] : q.n.map((p) => p[0]))))] : cent(g.x.a, g.x.b, 8); if (s[0].tur !== "sutun") x.sort((a, b) => a - b);
  const d = (q, v) => { const y = q.f ? q.f(v) : q.n.find((p) => p[0] === v)?.[1]; return Number.isFinite(y) ? sayi(y) : "–"; };
  return `<details class="g-tablo"><summary>${_`Table`}</summary><table><thead><tr><th>${simge(g.x.ad || "x")}</th>${s.map((q) => `<th>${simge(q.ad || g.y.ad || "y")}</th>`).join("")}</tr></thead><tbody>${x.slice(0, 60).map((v) => `<tr><td>${typeof v === "number" ? sayi(v) : kac(v)}</td>${s.map((q) => `<td>${d(q, v)}</td>`).join("")}</tr>`).join("")}</tbody></table></details>`;
}
export function grafik(metin, { tek } = {}) {
  try {
    const g = coz(metin), lej = g.seri.length > 1 ? `<span class="g-lejant">${g.seri.map((s, i) => `<span><i class="s${i + 1} ${s.tur}"></i>${simge(s.ad || _`Series ${i + 1}`)}</span>`).join("")}</span>` : "";
    // Çizgilerde imleç okuması için örnekler: tarayıcıdaki küçük betik en yakın x'i gösterir.
    const iz = g.seri[0].tur === "sutun" ? null : g.seri.map((s) => ({ ad: s.ad, n: (s.f ? Array.from({ length: 91 }, (_, i) => { const x = g.x.a + ((g.x.b - g.x.a) * i) / 90; return [x, s.f(x)]; }) : s.n).filter((p) => Number.isFinite(p[1])).map((p) => p.map((v) => +v.toPrecision(5))) }));
    return `<figure class="grafik"${iz ? ` data-iz="${kac(JSON.stringify(iz))}"` : ""}>${g.baslik ? `<figcaption>${simge(g.baslik)}</figcaption>` : ""}${lej}${svg(g, 720, 400)}${tek ? "" : svg(g, 360, 320)}${tablo(g)}</figure>\n`;
  } catch (e) { return `<p class="grafik-hata">${_`Could not draw the chart: ${kac(e.message)}`}</p>\n`; }
}
