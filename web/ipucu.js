/** Grafikte imlecin altındaki x için değerleri gösterir. Okur sayfası ve yazı masası paylaşır. */
export function ipucuKur(kok) {
  kok.addEventListener("pointermove", (e) => {
    const s = e.target.closest?.(".grafik svg[data-x]"), eski = kok.querySelectorAll(".g-ipucu,.g-imlec"); eski.forEach((x) => x.remove()); if (!s) return;
    const f = s.closest(".grafik"), [xa, xb, sol, sag] = s.dataset.x.split(",").map(Number), r = s.getBoundingClientRect(), o = s.viewBox.baseVal, px = ((e.clientX - r.left) / r.width) * o.width; if (px < sol || px > sag) return;
    const x = xa + ((px - sol) / (sag - sol)) * (xb - xa), iz = JSON.parse(f.dataset.iz).filter((q) => q.n.length); if (!iz.length) return;
    const yakin = (n) => n.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)), x0 = yakin(iz.flatMap((q) => q.n))[0], y = new Intl.NumberFormat(document.documentElement.lang === "tr" ? "tr-TR" : "en-US", { maximumSignificantDigits: 4 });
    const l = document.createElementNS("http://www.w3.org/2000/svg", "path"), k = sol + ((x0 - xa) / (xb - xa)) * (sag - sol); l.setAttribute("class", "g-imlec"); l.setAttribute("d", `M${k} 38V${o.height - 48}`); s.append(l);
    const d = document.createElement("div"); d.className = "g-ipucu"; d.append(...[`x = ${y.format(x0)}`, ...iz.flatMap((q) => { const p = yakin(q.n); return Math.abs(p[0] - x0) < (xb - xa) / 60 ? [`${q.ad || "y"}: ${y.format(p[1])}`] : []; })].map((t) => { const b = document.createElement("div"); b.textContent = t; return b; }));
    f.append(d); const fr = f.getBoundingClientRect(), sx = r.left - fr.left + (k / o.width) * r.width; d.style.top = `${r.top - fr.top + 8}px`; d.style.left = `${sx + 12 + d.offsetWidth > fr.width ? sx - 12 - d.offsetWidth : sx + 12}px`;
  });
  kok.addEventListener("pointerleave", () => kok.querySelectorAll(".g-ipucu,.g-imlec").forEach((x) => x.remove()));
}
