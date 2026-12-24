// Okurun gördüğü HTML. İçeriği yayın kopyalarından, görünüşü icerik/kod altındaki derlenmiş şablonlardan alır.
import fs from "node:fs";
import path from "node:path";
import { isle, kac } from "./isle.mjs";
import { duzMetin, slugYap } from "./metin.mjs";
import { doldur } from "./sablon.mjs";
import { degiskenler } from "./tasarim.mjs";
import { sha } from "./depo.mjs";
import { _, adi, dil, dilSec, DILLER } from "./dil.mjs";

const tarih = (s) => new Intl.DateTimeFormat(DILLER[dil()].tarih, { day: "numeric", month: "long", year: "numeric", timeZone: process.env.TZ || (dil() === "tr" ? "Europe/Istanbul" : undefined) }).format(new Date(s));
/** Özet için yalnız düz paragraflar: başlık, formül ve kod atlanır. */
const grafiksiz = (s) => duzMetin(s.replace(/^(`{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, "").replace(/^(?:#{1,6} |\s*\|).*$/gm, "").replace(/\$\$[\s\S]*?\$\$/g, " ").replace(/\[\^[^\]]+\]:?/g, ""));
const ozetle = (y) => y.meta.ozet || (grafiksiz(y.govde).length > 180 ? grafiksiz(y.govde).slice(0, 180).replace(/\s\S*$/, "") + "…" : grafiksiz(y.govde));
const guvenliUrl = (u) => (/^(https?:\/\/|\/|mailto:)/.test(u ?? "") ? u : "#");

const diziUrl = (d) => `/${dil() === "tr" ? "dizi" : "series"}/${slugYap(d)}`;
const etiket = (e) => ({ ad: e, url: `/${dil() === "tr" ? "etiket" : "tag"}/${encodeURIComponent(e)}` });
const satir = (y) => ({ slug: y.slug, url: `/${y.slug}`, baslik: y.meta.baslik, ozet: ozetle(y), tarih: tarih(y.meta.yayin), tarih_iso: y.meta.yayin, yil: y.meta.yayin.slice(0, 4), olgunluk: adi(y.meta.olgunluk), olgunluk_ad: slugYap(y.meta.olgunluk), tur: y.meta.tur, etiketler: y.meta.etiketler.map(etiket), dizi: y.meta.dizi || null, baglar: y.baglar ?? [], kelime: y.kelime, dakika: Math.max(1, Math.round(y.kelime / 200)), kapak: kapak(y) });
const kapak = (y) => { const m = /!\[\[([^\]|]+\.(?:webp|jpe?g|png|gif|avif))/i.exec(y.govde); return m ? `/medya/${encodeURIComponent(m[1])}` : null; };
/** Menü ve bölümler site.json'dan gelir; motor yalnız süzer. */
export const bolumYazilari = (b, l) => l.filter((y) => y.meta.tur !== "sayfa" && (!b.tur || y.meta.tur === b.tur) && (!b.etiket || y.meta.etiketler.includes(b.etiket)) && (!b.dizi || slugYap(y.meta.dizi) === slugYap(b.dizi)));
const bolumVeri = (s, yol) => s.bolumler.map((b) => ({ ad: b.ad, url: b.yol, aciklama: b.aciklama ?? "", burada: b.yol === yol, menude: b.menu !== false }));
const siteVeri = (s, yol) => ({ ...s, bolumler: bolumVeri(s, yol), menu: bolumVeri(s, yol).filter((b) => b.menude), komsular: s.komsular.map((k) => ({ ad: k.ad, url: guvenliUrl(k.url), not: k.not ?? "" })), komsu_var: s.komsular.length > 0, baglantilar: s.baglantilar.map((b) => ({ ad: b.ad, url: guvenliUrl(b.url) })) });
const jsonGom = (v) => `<script type="application/json" id="veri">${JSON.stringify(v).replace(/</g, "\\u003c")}</script>`;

/** o: { T, ust, onek, kiyafet, siki, surum } — ust: atölye ya da aday katmanı, onek: önizleme adresi. */
export function sayfa(o, tur, veri, { baslik, ozet = "", yol = "/", ozel } = {}) {
  const { T, ust = [], onek = "" } = o, site = siteVeri(T.site(ust), yol), adres = site.adres?.replace(/\/$/, ""), tarz = degiskenler(T.metin("kod/site/degiskenler.css", ust) ?? "").map(({ id, ad, koyu }) => ({ id, ad, koyu }));
  const v = { site, baslik: baslik ?? site.ad, yol, ...veri }, bag = [], bet = [], sb = (ozel && T.metin(`kod/${ozel}/sayfa.html`, ust)) ?? T.metin(`kod/${tur}/sayfa.html`, ust) ?? "{{{govde}}}";
  for (const d of ["site", ozel && T.bul(`kod/${ozel}/sayfa.html`, ust) && ozel.startsWith("sayfalar/") ? ozel : tur, ozel?.startsWith("yazilar/") && ozel].filter(Boolean)) for (const f of d === "site" ? ["degiskenler.css", "site.css", "site.js"] : ["sayfa.css", "sayfa.js"]) {
    const m = T.metin(`kod/${d}/${f}`, ust); if (m === null) continue; const u = `/kod/${d}/${f}?${sha(m)}`; if (f.endsWith("css")) bag.push(`<link rel="stylesheet" href="${u}">`); else bet.push(`<script defer src="${u}"></script>`);
  }
  const bas = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${kac(baslik ? `${baslik} · ${site.ad}` : site.ad)}</title>${ozet ? `<meta name="description" content="${kac(ozet)}">` : ""}${adres ? `<link rel="canonical" href="${kac(adres + yol)}">` : ""}
<link rel="alternate" type="application/atom+xml" title="${kac(site.ad)}" href="/feed.xml"><link rel="alternate" type="application/feed+json" href="/feed.json"><link rel="icon" href="/varlik/taş.svg">
${["yazi-tipi", "katex", "cekirdek"].map((c) => `<link rel="stylesheet" href="/varlik/${c}.css?${o.surum ?? ""}">`).join("")}${bag.join("")}
<script src="/varlik/cekirdek.js?${o.surum ?? ""}" data-kiyafetler="${kac(JSON.stringify(tarz))}"></script>${bet.join("")}`;
  let h = doldur(T.metin("kod/site/kabuk.html", ust) ?? "{{{bas}}}{{{icerik}}}", { ...v, bas, sinif: `s-${tur}`, icerik: doldur(sb, v, o.siki) }, o.siki);
  if (o.kiyafet) h = h.replace(/<html\b/, `<html data-kiyafet="${kac(o.kiyafet)}"`);
  return onek ? h.replace(/(\s(?:href|src|poster)=")\/(?!\/)/g, `$1${onek}/`) : h;
}
const anaVeri = (l) => {
  const y = l.filter((x) => x.meta.tur !== "sayfa"), et = [...new Set(y.flatMap((x) => x.meta.etiketler))].sort((a, b) => a.localeCompare(b, dil())).map(etiket), dz = [...new Set(y.map((x) => x.meta.dizi).filter(Boolean))].map((d) => ({ ad: d, url: diziUrl(d), sayi: y.filter((x) => x.meta.dizi === d).length })), sy = l.filter((x) => x.meta.tur === "sayfa").map(satir), hepsi = y.map(satir);
  return { yazilar: hepsi.slice(0, 12), tum_yazilar: hepsi, sayfalar: sy, sayfa_var: sy.length > 0, diziler: dz, dizi_var: dz.length > 0, etiketler: et, etiket_var: et.length > 0, veri: jsonGom(hepsi) };
};
const yillar = (l) => [...new Set(l.map((y) => y.yil))].map((yil) => ({ yil, yazilar: l.filter((y) => y.yil === yil) }));
/** l: bütün yazılar, s: bu sayfanın yazıları. */
const listele = (o, baslik, l, s, yol, aciklama = "") => { const y = s.map(satir), ad = /^\/([a-z0-9-]+)$/.exec(yol)?.[1]; return sayfa(o, "liste", { ...anaVeri(l), yazilar: y, yillar: yillar(y), aciklama }, { baslik, ozet: aciklama, yol, ozel: ad && `sayfalar/${ad}` }); };
export const yok = (o) => sayfa(o, "yok", {}, { baslik: _`Not found` });

export function yaziSayfasi(o, y, hepsi) {
  const cozumle = (s) => hepsi.find((x) => x.slug === s)?.meta.baslik, kisa = (x) => (x ? { url: `/${x.slug}`, baslik: x.meta.baslik } : null);
  const geri = hepsi.filter((x) => x.slug !== y.slug && x.baglar.includes(y.slug)).map(kisa);
  const dizi = y.meta.dizi ? hepsi.filter((x) => slugYap(x.meta.dizi) === slugYap(y.meta.dizi)).sort((a, b) => (a.meta.sira ?? 999) - (b.meta.sira ?? 999) || a.meta.yayin.localeCompare(b.meta.yayin)) : [];
  const i = dizi.findIndex((x) => x.slug === y.slug), govde = isle(y.govde, { cozumle });
  const ic = [...govde.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((b) => ({ id: b[1], ad: b[2].replace(/<a [^>]*>|<\/a>/g, "") }));
  return sayfa(o, "yazi", { ...satir(y), govde, guncelleme: y.meta.guncelleme && tarih(y.meta.guncelleme) !== tarih(y.meta.yayin) ? tarih(y.meta.guncelleme) : null, guncelleme_iso: y.meta.guncelleme ?? "", dizi: y.meta.dizi ? { ad: y.meta.dizi, url: diziUrl(y.meta.dizi), sira: y.meta.sira ?? 0 } : null,
    icindekiler: ic, icindekiler_var: ic.length > 2, onceki: kisa(dizi[i - 1]), sonraki: i >= 0 ? kisa(dizi[i + 1]) : null, geri, geri_var: geri.length > 0 }, { baslik: y.meta.baslik, ozet: ozetle(y), yol: `/${y.slug}`, ozel: `yazilar/${y.slug}` });
}

const mutlak = (html, a) => html.replace(/(href|src)="\//g, `$1="${a}/`);
export function atom(site, l, adres) {
  const y = l.filter((x) => x.meta.tur !== "sayfa").slice(0, 30), t = (x) => x.meta.guncelleme || x.meta.yayin;
  return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${dil()}"><title>${kac(site.ad)}</title><subtitle>${kac(site.altbaslik)}</subtitle><id>${kac(adres)}/</id><link href="${kac(adres)}/"/><link rel="self" href="${kac(adres)}/feed.xml"/><updated>${y.map(t).sort().at(-1) ?? "2026-01-01T00:00:00Z"}</updated><author><name>${kac(site.yazar)}</name></author>${y.map((x) => `<entry><title>${kac(x.meta.baslik)}</title><id>${kac(adres)}/${x.slug}</id><link href="${kac(adres)}/${x.slug}"/><published>${x.meta.yayin}</published><updated>${t(x)}</updated><summary>${kac(ozetle(x))}</summary><content type="html">${kac(mutlak(isle(x.govde, { tek: true, cozumle: (s) => l.find((q) => q.slug === s)?.meta.baslik }), adres))}</content></entry>`).join("")}</feed>`;
}
export const jsonFeed = (site, l, adres) => JSON.stringify({ version: "https://jsonfeed.org/version/1.1", title: site.ad, home_page_url: `${adres}/`, feed_url: `${adres}/feed.json`, language: dil(),
  items: l.filter((x) => x.meta.tur !== "sayfa").slice(0, 30).map((x) => ({ id: `${adres}/${x.slug}`, url: `${adres}/${x.slug}`, title: x.meta.baslik, summary: ozetle(x), content_html: mutlak(isle(x.govde, { tek: true, cozumle: (s) => l.find((q) => q.slug === s)?.meta.baslik }), adres), date_published: x.meta.yayin, tags: x.meta.etiketler })) });


export function yol(o, l, p) {
  dilSec(o.T.site(o.ust).dil);
  if (p === "/") return sayfa(o, "ana", anaVeri(l), { ozet: o.T.site(o.ust).altbaslik });
  const y = l.find((x) => `/${x.slug}` === p); if (y) return yaziSayfasi(o, y, l); // menü bir yazıyı da gösterebilir (Hakkımda)
  const b = o.T.site(o.ust).bolumler.find((x) => x.yol === p); if (b) return listele(o, b.ad, l, bolumYazilari(b, l), p, b.aciklama);
  let m;
  if ((m = /^\/(?:etiket|tag)\/([^/]+)$/.exec(p))) { const r = l.filter((y) => y.meta.etiketler.includes(m[1])); return r.length ? listele(o, `#${m[1]}`, l, r, p) : null; }
  if ((m = /^\/(?:dizi|series)\/([^/]+)$/.exec(p))) { const r = l.filter((y) => y.meta.dizi && slugYap(y.meta.dizi) === m[1]).sort((a, b) => (a.meta.sira ?? 999) - (b.meta.sira ?? 999)); return r.length ? listele(o, r[0].meta.dizi, l, r, p) : null; }
  if ((m = /^\/([a-z0-9-]+)$/.exec(p)) && o.T.bul(`kod/sayfalar/${m[1]}/sayfa.html`, o.ust)) return listele(o, /^# (.+)/m.exec(o.T.metin(`tarifler/sayfalar/${m[1]}.md`, o.ust) ?? "")?.[1] ?? m[1], l, bolumYazilari({}, l), p);
  return null;
}

const sayfaYollari = (T, ust) => [...new Set([...T.site(ust).bolumler.map((b) => b.yol), ...[...(ust ?? []), T.I].flatMap((k) => { try { return fs.readdirSync(path.join(k, "kod/sayfalar")).map((x) => `/${x}`); } catch { return []; } })])];
/** Her sayfayı dolu ve boş örnek veriyle, sıkı kipte üretir: bilinmeyen alan ve bozuk şablon aday olmadan yakalanır. */
export const denemeUret = (T, d) => (ust) => {
  const y = (slug, m = {}) => ({ slug, meta: { baslik: `Sample ${slug}`, tur: "ders", olgunluk: "filiz", etiketler: ["örnek"], dizi: "Sample series", sira: 1, ozet: "", yayin: "2026-01-02T10:00:00Z", ...m }, govde: "## a\n\n## b\n\n## c\n\n[[iki]]", baglar: ["iki"], kelime: 9 });
  const bos = y("uc", { dizi: "", sira: undefined, etiketler: [], tur: "not", guncelleme: "2026-02-02T10:00:00Z" }), l = [y("bir"), y("iki", { sira: 2 }), bos, y("hakkimda", { tur: "sayfa" })], o = { T, ust, siki: true }, s = [];
  for (const [ad, f] of [["ana", () => yol(o, l, "/")], ["ana (empty)", () => yol(o, [], "/")], ["liste", () => yol(o, l, "/etiket/örnek")], ...sayfaYollari(T, ust).flatMap((p) => [[p, () => yol(o, l, p)], [`${p} (empty)`, () => yol(o, [], p)]]), ["yazi", () => yol(o, l, "/iki")], ["yazi (plain)", () => yol(o, l, "/uc")], ["yok", () => yok(o)],
    ...d.taslaklar().filter((z) => T.metin(`kod/yazilar/${z.slug}/sayfa.html`, ust)).map((z) => [`yazi:${z.slug}`, () => yaziSayfasi(o, { ...z, meta: { ...z.meta, yayin: z.meta.yayin ?? z.meta.olusturma }, baglar: [] }, [])])]) try { const h = f(); if (h === null) continue; if ((h.match(/<h1\b/g) ?? []).length !== 1) s.push(`${ad}: the page needs exactly one <h1>`); if (!/<main\b/.test(h)) s.push(`${ad}: <main> is missing`); if (!/data-kiyafet-sec/.test(h)) s.push(`${ad}: the look picker (<select data-kiyafet-sec>) is missing`); } catch (e) { s.push(`${ad}: ${e.message}`); }
  return [...new Set(s)];
};
