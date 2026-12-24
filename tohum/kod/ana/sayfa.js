// Dry garden: reads the post links in the HTML and builds their stones and the rake lines.
(() => {
"use strict";

/* === Hesap: sayfaya dokunmaz === */
const TAM = Math.PI * 2;
const GOLGE = 3;      // how far the shadow falls right and down
const AD_ARA = 7;     // gap between a stone and its name
const KENAR = 14;     // empty margin at the garden's edge
const CIZGI_PAY = 5;  // gap between a stone and its nearest line
const YAYIL = 4.5;    // the bend reaches this many half-heights of the stone
const SIKI = 2.8;     // smallest gap between stacked stones, in half-heights; less squeezes the lines

const karma = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0 };
const zar = t => () => {
  t = t + 0x6D2B79F5 | 0;
  let r = Math.imul(t ^ t >>> 15, 1 | t);
  r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
  return ((r ^ r >>> 14) >>> 0) / 4294967296;
};

function kisalt(ad) {
  const h = Array.from(ad.trim());
  if (h.length <= 33) return h.join("");
  let son = 33;
  while (son > 24 && h[son] !== " ") son--;
  return h.slice(0, son > 24 ? son : 30).join("").replace(/[\s.,;:!?–—-]+$/, "") + "…";
}

// A pebble of half-width 1; its shape comes only from the slug. Centred in its own box.
function cakil(slug) {
  const r = zar(karma(slug)), basik = .41 + .12 * r(), egim = (r() - .5) * .2;
  const dalga = [[2, .05], [3, .05], [4, .018]].map(([k, g]) => [k, g * (.5 + r()), r() * TAM]);
  const n = 56, p = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * TAM, c = Math.cos(t), s = Math.sin(t);
    let m = (Math.abs(c) ** 2.4 + Math.abs(s) ** 2.4) ** (-1 / 2.4);
    for (const [k, g, f] of dalga) m *= 1 + g * Math.cos(k * t + f);
    const x = c * m, y = s * m * basik;
    p.push([x * Math.cos(egim) - y * Math.sin(egim), x * Math.sin(egim) + y * Math.cos(egim)]);
  }
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), o = 2 / (x1 - x0);
  return { nokta: p.map(([x, y]) => [(x - (x0 + x1) / 2) * o, (y - (y0 + y1) / 2) * o]), b: (y1 - y0) / 2 * o, yosunZari: r() };
}

// Closed, smooth path (Catmull-Rom)
function yol(p) {
  const n = p.length, y = v => v.toFixed(1);
  let d = `M${y(p[0][0])} ${y(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${y(b[0] + (c[0] - a[0]) / 6)} ${y(b[1] + (c[1] - a[1]) / 6)} ${y(c[0] - (e[0] - b[0]) / 6)} ${y(c[1] - (e[1] - b[1]) / 6)} ${y(c[0])} ${y(c[1])}`;
  }
  return d + "Z";
}

// Moss: a cushion three fifths as wide, shaped like the stone. Near the top edge, touching none.
function yosun(bicim, a) {
  const r = zar(Math.floor(bicim.yosunZari * 4294967296)), x = (r() - .5) * .08, f = r() * TAM, n = bicim.nokta.length;
  return bicim.nokta.map(([u, v], i) => {
    const m = .6 * (1 + .025 * Math.cos(3 * i / n * TAM + f));
    return [(x + u * m) * a, (v * m - .18 * bicim.b) * a];
  });
}

// Post length -> 0..1. The ratio counts: if the longest is under four times the shortest, sizes differ less.
function boylar(kelimeler) {
  const l = kelimeler.map(k => Math.log(Math.max(20, k || 0)));
  const az = Math.min(...l), cok = Math.max(...l), acik = Math.max(cok - az, Math.log(4));
  return l.map(v => .5 + (v - (az + cok) / 2) / acik);
}

// How far lines open around a stone: 1 in the middle, softly 0 at distance A
const can = (dx, A) => { const t = 1 - (dx / A) ** 2; return t > 0 ? t * t : 0 };

// Stone size in pixels. ust and alt: heights at which the bend clears the stone (and shadow) everywhere.
function olcu(bicim, a, adEn, adBoy) {
  const A = 1.85 * a, o = { a, b: bicim.b * a, A, adEn, adBoy, ust: 0, alt: 0 };
  for (const [px, py] of bicim.nokta) {
    const x = px * a, y = py * a;
    if (y <= 0) o.ust = Math.max(o.ust, (CIZGI_PAY - y) / can(x, A));
    if (y >= 0) o.alt = Math.max(o.alt, (CIZGI_PAY + y) / can(x, A));
    if (y + GOLGE >= 0) o.alt = Math.max(o.alt, (CIZGI_PAY - 2 + y + GOLGE) / can(x + GOLGE, A));
  }
  return o;
}

const adUstu = o => o.b + GOLGE + AD_ARA;
const sinir = (o, W, H) => {
  const yan = Math.max(o.a + GOLGE, o.adEn / 2) + KENAR;
  return [yan, W - yan, KENAR + o.b, H - KENAR - adUstu(o) - o.adBoy];
};
const sigar = (o, x, y, W, H) => { const [a, b, c, d] = sinir(o, W, H); return x >= a - .5 && x <= b + .5 && y >= c - .5 && y <= d + .5 };

// How much closer than the wanted gap are two rectangles (centre x, half-width, top, bottom)?
function binme(ax, ae, au, aa, bx, be, bu, ba, bosluk) {
  const dx = ae + be + bosluk - Math.abs(ax - bx), dy = Math.min(aa, ba) - Math.max(au, bu) + bosluk;
  return dx > 0 && dy > 0 ? Math.min(dx, dy) : 0;
}

// Hard rules: stones and names never touch; lines keep room between stones whose bends overlap.
function ihlal(p, px, py, q, qx, qy) {
  const pa = py + adUstu(p), qa = qy + adUstu(q);
  let t = binme(px + GOLGE / 2, p.a + GOLGE / 2, py - p.b, py + p.b + GOLGE, qx + GOLGE / 2, q.a + GOLGE / 2, qy - q.b, qy + q.b + GOLGE, 14)
    + binme(px + GOLGE / 2, p.a + GOLGE / 2, py - p.b, py + p.b + GOLGE, qx, q.adEn / 2, qa, qa + q.adBoy, 11)
    + binme(px, p.adEn / 2, pa, pa + p.adBoy, qx + GOLGE / 2, q.a + GOLGE / 2, qy - q.b, qy + q.b + GOLGE, 11)
    + binme(px, p.adEn / 2, pa, pa + p.adBoy, qx, q.adEn / 2, qa, qa + q.adBoy, 12);
  const yatay = p.A + q.A - Math.abs(px - qx);
  if (yatay > 0) {
    const gerek = SIKI * (py < qy ? Math.max(p.alt, q.ust) : Math.max(q.alt, p.ust)) - Math.abs(py - qy);
    if (gerek > 0) t += Math.min(yatay, gerek);
  }
  return t;
}

function toplamIhlal(o, yer, W, H) {
  let t = 0;
  for (let i = 0; i < o.length; i++) {
    if (!sigar(o[i], yer[i][0], yer[i][1], W, H)) t += 50;
    for (let j = 0; j < i; j++) t += ihlal(o[i], ...yer[i], o[j], ...yer[j]);
  }
  return t;
}

// Spreads the stones: they push each other and the edges, then slowly settle (simulated annealing).
// The same posts at the same width always land in the same places.
function yerlestir(o, W, H, tohum) {
  const n = o.length, r = zar(tohum), L2 = W * H / n, orta = o.reduce((t, q) => t + q.a, 0) / n;
  const s = o.map(q => { const [a, b, c, d] = sinir(q, W, H); return a <= b && c <= d ? [a, b, c, d] : [W / 2, W / 2, Math.min(c, H / 2), Math.min(c, H / 2)] });
  const govde = o.map(q => (GOLGE + AD_ARA + q.adBoy) / 2);
  const bedel = (i, x, y, yer) => {
    const q = o[i], cy = y + govde[i];
    let t = .16 * L2 * (1 / x ** 2 + 1 / (W - x) ** 2 + 1 / cy ** 2 + 1 / (H - cy) ** 2);
    if (n === 1) t += 4 * Math.max(0, 1 - Math.abs(x - W / 2) / (.16 * W));
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const [ux, uy] = yer[j], p = o[j], dx = x - ux, dy = cy - uy - govde[j];
      t += (q.a + p.a) / (2 * orta) * L2 / (dx * dx + dy * dy + 1);
      // aligned stones would look like a row or a column
      t += .9 * Math.max(0, 1 - Math.abs(y - uy) / (.13 * H)) + .7 * Math.max(0, 1 - Math.abs(dx) / (.07 * W));
      const v = ihlal(q, x, y, p, ux, uy);
      if (v) t += 5 + v * .7;
    }
    return t;
  };
  const yer = s.map(([a, b, c, d]) => [a + r() * (b - a), c + r() * (d - c)]);
  const tur = 900 * n;
  for (let k = 0; k < tur; k++) {
    const soguk = k / tur, T = 2.5 * .002 ** soguk, i = Math.floor(r() * n), [a, b, c, d] = s[i];
    const adim = .5 * (1 - soguk) ** 2 + .01, sicra = r() < .12 * (1 - soguk);
    const x = sicra ? a + r() * (b - a) : Math.min(b, Math.max(a, yer[i][0] + (r() - .5) * W * adim));
    const y = sicra ? c + r() * (d - c) : Math.min(d, Math.max(c, yer[i][1] + (r() - .5) * H * adim * 1.5));
    const fark = bedel(i, x, y, yer) - bedel(i, yer[i][0], yer[i][1], yer);
    if (fark <= 0 || r() < Math.exp(-fark / T)) yer[i] = [x, y];
  }
  return yer;
}

// Finds sizes and places together; shrinks the stones a little if they do not fit.
function duzenle(yazilar, W, H, onceki) {
  const n = yazilar.length;
  if (!n) return [];
  const bicim = yazilar.map(y => cakil(y.slug)), t = boylar(yazilar.map(y => y.kelime));
  // Half-width of the smallest stone, relative to the garden. Stones are 3-7% wide on desktop, 10-20% on a phone.
  const taban = W * (.0475 - .031 * Math.min(1, Math.max(0, (W - 480) / 420)));
  const kur = olcek => bicim.map((b, i) => olcu(b, taban * olcek * (1 + 1.1 * t[i]), yazilar[i].adEn, yazilar[i].adBoy));
  const bitir = (o, yer) => o.map((q, i) => ({ ...q, bicim: bicim[i], x: yer[i][0], y: yer[i][1] }));
  const tohum = karma(yazilar.map(y => y.slug).join(" "));
  if (onceki && onceki.length === n) {
    const o = kur(1), yer = onceki.map(([x, y]) => [x * W, y * H]);
    if (!toplamIhlal(o, yer, W, H)) return bitir(o, yer);
  }
  let enIyi = null;
  for (const olcek of [1, .9, .8, .7, .6, .5]) {
    const o = kur(olcek);
    for (let k = 0; k < (olcek > .5 ? 3 : 12); k++) {
      const yer = yerlestir(o, W, H, tohum + k * 7919), v = toplamIhlal(o, yer, W, H);
      if (!enIyi || v < enIyi.v) enIyi = { v, o, yer };
      if (!v) return bitir(o, yer);
    }
  }
  return bitir(enIyi.o, enIyi.yer);
}

// Reach of the bend, up and down. It stops at the middle of an overlapping neighbour, so lines
// neither cross each other nor enter that stone.
function erimler(taslar) {
  return taslar.map(t => {
    let yukari = Math.min(YAYIL * t.ust, Math.max(t.y, SIKI * t.ust)), asagi = YAYIL * t.alt;
    for (const k of taslar) {
      if (k === t || Math.abs(k.x - t.x) >= k.A + t.A) continue;
      if (k.y < t.y) yukari = Math.min(yukari, t.y - k.y); else asagi = Math.min(asagi, k.y - t.y);
    }
    return { x: t.x, y: t.y, A: t.A, ust: t.ust, alt: t.alt, yukari, asagi };
  });
}

function cizgiler(taslar, W, H) {
  const e = erimler(taslar), ara = Math.max(6, Math.round(H / (W < 640 ? 33 : 45)));
  const adet = Math.floor(H / ara), ilk = Math.floor((H - (adet - 1) * ara) / 2) + .5, sonuc = [];
  for (let k = 0; k < adet; k++) {
    const y0 = ilk + k * ara, etki = [];
    for (const t of e) {
      const d = y0 - t.y, R = d < 0 ? t.yukari : t.asagi, u = Math.abs(d) / R;
      if (u < 1) etki.push({ x: t.x, A: t.A, g: (d < 0 ? -t.ust : t.alt) * (1 - u) ** 2 });
    }
    const xs = new Set([0, W]);
    for (const t of etki) for (let i = 0, m = Math.ceil(t.A / 2); i <= m; i++) {
      const x = Math.round((t.x - t.A + 2 * t.A * i / m) * 10) / 10;
      if (x > 0 && x < W) xs.add(x);
    }
    sonuc.push([...xs].sort((a, b) => a - b).map(x => [x, etki.reduce((y, t) => y + t.g * can(x - t.x, t.A), y0)]));
  }
  return sonuc;
}

/* === Sayfa === */
const kum = document.querySelector(".bahce .kum");
if (!kum) return;
const svg = (ad, oz, ...cocuk) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", ad);
  for (const k in oz) e.setAttribute(k, oz[k]);
  e.append(...cocuk);
  return e;
};
const hepsi = [...kum.querySelectorAll(".tas")].map(a => {
  const ad = a.querySelector(".tas-adi"), tam = ad.textContent.trim(), kisa = kisalt(tam);
  if (kisa !== tam) { ad.textContent = kisa; a.title = tam; a.setAttribute("aria-label", tam) }
  return { a, ad, slug: a.dataset.slug, kelime: Number(a.dataset.kelime), olgunluk: a.dataset.olgunluk };
});
const zemin = svg("svg", { class: "tirmik", "aria-hidden": "true" });
kum.prepend(zemin);
kum.classList.add("kuruldu");

function tasCiz(t, y) {
  const { a, b, bicim } = t, p = bicim.nokta.map(q => [q[0] * a, q[1] * a]), d = yol(p), pay = 9;
  const c = svg("svg", { class: "cakil", "aria-hidden": "true", width: 2 * (a + pay), height: 2 * (b + pay), viewBox: `${-a - pay} ${-b - pay} ${2 * (a + pay)} ${2 * (b + pay)}` },
    svg("path", { class: "golge", d, transform: `translate(${GOLGE} ${GOLGE})` }),
    svg("path", { class: "govde", d }));
  if (y.olgunluk === "filiz" || y.olgunluk === "agac") {
    c.append(svg("path", { class: "yosun yosun-" + y.olgunluk, d: yol(yosun(bicim, a)) }));
  }
  c.append(svg("path", { class: "halka", d: yol(p.map(q => [q[0] * (1 + 6 / a), q[1] * (1 + 6 / b)])) }));
  y.a.querySelector(".cakil")?.remove();
  y.a.prepend(c);
  // The link's box holds the stone and its name together
  const yari = Math.max(a + GOLGE, t.adEn / 2), ustu = adUstu(t);
  Object.assign(y.a.style, { left: t.x - yari + "px", top: t.y - b + "px", width: 2 * yari + "px", height: b + ustu + t.adBoy + "px" });
  Object.assign(c.style, { left: yari - a - pay + "px", top: -pay + "px" });
  Object.assign(y.ad.style, { left: yari - t.adEn / 2 + "px", top: b + ustu + "px" });
}

let imza = "", yerler = null;
function ciz() {
  const W = kum.clientWidth, H = kum.clientHeight;
  if (!W || !H) return;
  const gorunen = hepsi.filter(y => y.a.getClientRects().length);
  for (const y of gorunen) { const k = y.ad.getBoundingClientRect(); y.adEn = Math.ceil(k.width); y.adBoy = Math.ceil(k.height) }
  const yeni = [W, H, ...gorunen.map(y => y.adEn + "x" + y.adBoy)].join();
  if (yeni === imza) return;
  imza = yeni;
  const taslar = duzenle(gorunen, W, H, yerler);
  yerler = taslar.map(t => [t.x / W, t.y / H]);
  taslar.forEach((t, i) => tasCiz(t, gorunen[i]));
  zemin.setAttribute("width", W);
  zemin.setAttribute("height", H);
  zemin.replaceChildren(svg("path", { d: cizgiler(taslar, W, H).map(c => "M" + c.map(([x, y]) => x + " " + y.toFixed(1)).join("L")).join("") }));
}
ciz();
// Names change size with width, font or look; stones stay in place when they can.
const gozcu = new ResizeObserver(ciz);
gozcu.observe(kum);
for (const y of hepsi) gozcu.observe(y.ad);
})();
