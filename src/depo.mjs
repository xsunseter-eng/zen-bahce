// Dosya deposu. icerik/yazilar = taslaklar (tek doğru kaynak), icerik/yayin = okura açık, notları silinmiş kopyalar.
import fs from "node:fs";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { ayir, birlestir, notlariBul, notlariSil, slugYap, baglar, figurler, kelime, duzMetin, TURLER, OLGUNLUK } from "./metin.mjs";

export const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
export class Hata extends Error { constructor(kod, m, ek) { super(m); this.kod = kod; this.ek = ek; } }
export const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,80})$/;
const AYRILMIS = new Set(["etiket", "dizi", "figur", "medya", "varlik", "kod", "gor", "feed-xml", "feed-json", "arsiv", "dersler", "hobiler", "notlar", "api", "saglik"]);

export function depo(kok) {
  const y = (...p) => path.join(kok, ...p);
  const D = { yazi: y("icerik/yazilar"), yayin: y("icerik/yayin"), medya: y("icerik/medya"), figur: y("icerik/figurler"), cop: y("icerik/cop"), oneri: y("veri/oneriler"), kaynak: y("kaynaklar") };
  for (const d of Object.values(D)) fs.mkdirSync(d, { recursive: true });
  const yaz = (f, s) => { const t = `${f}.${process.pid}.${randomBytes(3).toString("hex")}.tmp`; fs.writeFileSync(t, s); fs.renameSync(t, f); };
  const slugDogrula = (s) => { if (!SLUG.test(s)) throw new Hata(400, "Geçersiz yazı adı"); return s; };
  const oku = (dir, slug) => { try { return fs.readFileSync(path.join(dir, `${slugDogrula(slug)}.md`), "utf8"); } catch (e) { if (e.code === "ENOENT") throw new Hata(404, `Yazı yok: ${slug}`); throw e; } };
  const adlar = (d, uz) => fs.readdirSync(d).filter((f) => f.endsWith(uz) && !f.startsWith(".")).map((f) => f.slice(0, -uz.length));
  const metaTemizle = (m) => ({
    baslik: String(m.baslik ?? "").trim().slice(0, 200) || "Adsız", tur: TURLER.includes(m.tur) ? m.tur : "not",
    olgunluk: OLGUNLUK.includes(m.olgunluk) ? m.olgunluk : "tohum",
    etiketler: (Array.isArray(m.etiketler) ? m.etiketler : String(m.etiketler ?? "").split(",")).map((e) => String(e).trim().toLocaleLowerCase("tr")).filter(Boolean).slice(0, 12),
    dizi: String(m.dizi ?? "").trim(), sira: Number(m.sira) || undefined, ozet: String(m.ozet ?? "").trim().slice(0, 400),
    olusturma: m.olusturma || new Date().toISOString(), yayin: m.yayin || undefined, guncelleme: m.guncelleme || undefined });

  const api = {
    kok, D,
    yazi(slug) { const ham = oku(D.yazi, slug); const { meta, govde } = ayir(ham); return { slug, meta: metaTemizle(meta), govde, surum: sha(ham), yayinda: fs.existsSync(path.join(D.yayin, `${slug}.md`)) }; },
    taslaklar() {
      return adlar(D.yazi, ".md").map((slug) => {
        const z = api.yazi(slug), t = fs.statSync(path.join(D.yazi, `${slug}.md`)).mtimeMs;
        return { ...z, degisme: t, acikNot: api.acikNotlar(z).length, kelime: kelime(z.govde) };
      }).sort((a, b) => b.degisme - a.degisme);
    },
    yeni(baslik) {
      const temel = slugYap(baslik) || `not-${new Date().toISOString().slice(0, 10)}`;
      let slug = AYRILMIS.has(temel) ? `${temel}-yazisi` : temel, n = 2;
      const kok2 = slug;
      while (fs.existsSync(path.join(D.yazi, `${slug}.md`)) || fs.existsSync(path.join(D.yayin, `${slug}.md`))) slug = `${kok2}-${n++}`;
      yaz(path.join(D.yazi, `${slug}.md`), birlestir(metaTemizle({ baslik }), ""));
      return api.yazi(slug);
    },
    kaydet(slug, { meta, govde, temel }) {
      const simdi = api.yazi(slug);
      if (temel !== simdi.surum) throw new Hata(409, "Yazı başka yerde değişmiş", simdi);
      if (typeof govde !== "string" || govde.length > 2e6) throw new Hata(400, "Geçersiz metin");
      yaz(path.join(D.yazi, `${slug}.md`), birlestir(metaTemizle({ ...simdi.meta, ...meta, olusturma: simdi.meta.olusturma, yayin: simdi.meta.yayin, guncelleme: simdi.meta.guncelleme }), govde));
      return api.yazi(slug);
    },
    copeAt(slug) {
      if (api.yazi(slug).yayinda) throw new Hata(409, "Önce yayından kaldır");
      fs.renameSync(path.join(D.yazi, `${slug}.md`), path.join(D.cop, `${slug}.${Date.now()}.md`));
    },
    yayinla(slug) {
      const z = api.yazi(slug), acik = notlariBul(z.govde).filter((n) => !n.kapali);
      if (acik.length) throw new Hata(422, `Kapanmamış %% var (satır ${acik.map((a) => a.satir).join(", ")})`);
      if (!duzMetin(z.govde) && !figurler(z.govde).length) throw new Hata(422, "Yazı boş");
      const eksik = figurler(z.govde).filter((f) => !fs.existsSync(path.join(D.figur, f, "index.html")));
      if (eksik.length) throw new Hata(422, `Figür yok: ${eksik.join(", ")}`);
      const an = new Date().toISOString();
      const meta = { ...z.meta, yayin: z.meta.yayin || an, guncelleme: z.meta.yayin ? an : undefined };
      yaz(path.join(D.yazi, `${slug}.md`), birlestir(meta, z.govde));
      yaz(path.join(D.yayin, `${slug}.md`), birlestir(meta, notlariSil(z.govde)));
      return api.yazi(slug);
    },
    geriCek(slug) { oku(D.yayin, slug); fs.renameSync(path.join(D.yayin, `${slug}.md`), path.join(D.cop, `${slug}.yayin.${Date.now()}.md`)); return api.yazi(slug); },
    yayindakiler() {
      const l = adlar(D.yayin, ".md").map((slug) => { const ham = oku(D.yayin, slug), { meta, govde } = ayir(ham); return { slug, ham, meta: metaTemizle(meta), govde, baglar: baglar(govde), kelime: kelime(govde) }; });
      return l.sort((a, b) => (b.meta.yayin ?? "").localeCompare(a.meta.yayin ?? ""));
    },
    /** Figür bir yazıda ya da bekleyen öneride geçiyor mu? Geçmiyorsa kimse görmüyordur. */
    figurKullanimda(ad) { return [...api.taslaklar(), ...api.yayindakiler()].some((z) => figurler(z.govde).includes(ad)) || api.oneriler().some((o) => o.durum === "bekliyor" && figurler(o.yeni ?? "").includes(ad)); },
    // --- ajan notları ve öneriler ---
    notlar(z) {
      const say = new Map();
      return notlariBul(z.govde).filter((n) => !n.ozel).map((n) => { const t = sha(z.slug + n.ham).slice(0, 6), k = say.get(t) ?? 0; say.set(t, k + 1); return { ...n, id: k ? `${t}-${k + 1}` : t }; });
    },
    oneriler(slug) {
      return adlar(D.oneri, ".json").flatMap((id) => { try { return [JSON.parse(fs.readFileSync(path.join(D.oneri, `${id}.json`), "utf8"))]; } catch { return []; } })
        .filter((o) => !slug || o.slug === slug).sort((a, b) => a.zaman.localeCompare(b.zaman));
    },
    acikNotlar(z) {
      const o = api.oneriler(z.slug);
      return api.notlar(z).filter((n) => n.kapali && n.metin && !o.some((x) => x.not === n.id && x.durum === "bekliyor"))
        .map((n) => ({ ...n, retler: o.filter((x) => x.not === n.id && x.durum === "ret").map((x) => ({ neden: x.neden, yeni: x.yeni })) }));
    },
    oner({ slug, not, eski, yeni, ozet, cevap }) {
      const z = api.yazi(slug);
      if (not) {
        const n = api.notlar(z).find((x) => x.id === not);
        if (!n) throw new Hata(404, `Not yok: ${not} (metin değişmiş olabilir; 'is ${slug}' ile bak)`);
        eski = n.ham;
        if (z.govde.split(eski).length !== 2) throw new Hata(422, "Aynı not metinde iki kez geçiyor; yazardan ayırmasını iste");
      }
      if (!eski) throw new Hata(400, "Not kimliği ya da eski metin gerekli");
      if (z.govde.split(eski).length !== 2) throw new Hata(422, "Eski metin yazıda tam bir kez geçmeli");
      if (!ozet?.trim()) throw new Hata(400, "Özet gerekli");
      if (typeof yeni !== "string" && !cevap) throw new Hata(400, "Yeni metin ya da cevap gerekli");
      if (yeni?.includes("%%")) throw new Hata(422, "Öneride %% olamaz");
      const eksik = figurler(yeni ?? "").filter((f) => !fs.existsSync(path.join(D.figur, f, "index.html")));
      if (eksik.length) throw new Hata(422, `Figür dosyası yok: ${eksik.join(", ")}`);
      const o = { id: `${Date.now().toString(36)}${randomBytes(2).toString("hex")}`, slug, not: not ?? null, eski, yeni: yeni ?? null, cevap: cevap ?? null, ozet: ozet.trim().slice(0, 300), durum: "bekliyor", zaman: new Date().toISOString() };
      yaz(path.join(D.oneri, `${o.id}.json`), JSON.stringify(o, null, 1));
      return o;
    },
    karar(id, karar, neden = "", temel) {
      if (!/^[a-z0-9]+$/.test(id)) throw new Hata(400, "Geçersiz öneri");
      const o = api.oneriler().find((x) => x.id === id);
      if (!o || o.durum !== "bekliyor") throw new Hata(404, "Öneri artık beklemiyor");
      let z = api.yazi(o.slug);
      if (karar === "kabul") {
        const b = z.govde.split(o.eski);
        if (b.length !== 2) throw new Hata(409, "Önerinin dayandığı metin değişmiş; reddedip yeniden isteyebilirsin");
        let govde;
        if (o.yeni === null) govde = o.not ? b.join("").replace(/\n{3,}/g, "\n\n") : z.govde;
        else govde = b.join(o.yeni);
        z = api.kaydet(o.slug, { meta: {}, govde, temel: temel ?? z.surum });
      } else if (karar !== "ret") throw new Hata(400, "Karar kabul ya da ret olmalı");
      yaz(path.join(D.oneri, `${id}.json`), JSON.stringify({ ...o, durum: karar, neden: String(neden).slice(0, 500), kararZamani: new Date().toISOString() }, null, 1));
      return z;
    },
  };
  return api;
}
