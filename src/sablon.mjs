// Küçük, mantıksız şablon dili: {{ad}} kaçışlı, {{{ad}}} ham, {{#ad}}…{{/ad}} varsa/her biri, {{^ad}}…{{/ad}} yoksa, {{#ad:5}}…{{/ad}} ilk beşi. Kod çalıştırmaz.
const kac = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function ayristir(s) {
  const kok = { cocuk: [] }, yigin = [kok]; let p = 0;
  for (const m of s.matchAll(/\{\{\{\s*([\p{L}\w.]+)\s*\}\}\}|\{\{\s*([#^/]?)\s*([\p{L}\w.]+)(?::(\d+))?\s*\}\}/gu)) {
    const ust = yigin.at(-1); if (m.index > p) ust.cocuk.push(s.slice(p, m.index)); p = m.index + m[0].length;
    if (m[1]) ust.cocuk.push({ tip: "ham", ad: m[1] });
    else if (!m[2]) ust.cocuk.push({ tip: "yaz", ad: m[3] });
    else if (m[2] === "/") { if (ust.ad !== m[3]) throw new Error(`{{/${m[3]}}} beklenmiyordu${ust.ad ? `; açık bölüm: ${ust.ad}` : ""}`); yigin.pop(); }
    else { const d = { tip: m[2], ad: m[3], ilk: m[4] && Number(m[4]), cocuk: [] }; ust.cocuk.push(d); yigin.push(d); }
  }
  if (yigin.length > 1) throw new Error(`Kapanmamış bölüm: {{#${yigin.at(-1).ad}}}`);
  kok.cocuk.push(s.slice(p)); return kok;
}
export function doldur(sablon, veri, siki = false) {
  const bul = (ad, y) => {
    if (ad === ".") return y.at(-1);
    const [ilk, ...k] = ad.split(".");
    for (let i = y.length - 1; i >= 0; i--) if (y[i] !== null && typeof y[i] === "object" && Object.hasOwn(y[i], ilk)) return k.reduce((v, a) => (v !== null && typeof v === "object" && Object.hasOwn(v, a) ? v[a] : undefined), y[i][ilk]);
    if (siki) throw new Error(`Bilinmeyen alan: {{${ad}}}`); return undefined;
  };
  const bos = (v) => v === undefined || v === null || v === false || v === "" || v === 0 || (Array.isArray(v) && !v.length);
  const yaz = (d, y) => d.cocuk.map((c) => {
    if (typeof c === "string") return c; const v = bul(c.ad, y);
    if (c.tip === "ham") return v ?? ""; if (c.tip === "yaz") return kac(v ?? "");
    if (c.tip === "^") return bos(v) ? yaz(c, y) : "";
    return bos(v) ? "" : Array.isArray(v) ? (c.ilk ? v.slice(0, c.ilk) : v).map((x) => yaz(c, [...y, x])).join("") : yaz(c, typeof v === "object" ? [...y, v] : y);
  }).join("");
  return yaz(ayristir(sablon), [veri]);
}
