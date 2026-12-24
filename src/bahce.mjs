// Ajanın tek aracı. Taslakları ve yayını yalnız okur; yazdığı tek şey öneriler, hafıza ve kaynak önbelleği.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { depo, sha } from "./depo.mjs";
import { baglar, figurler, kelime } from "./metin.mjs";
import { tasarim, hedef, farkMetni, degiskenler, sade } from "./tasarim.mjs";
import { isle } from "./isle.mjs";
import { bakis, adimlar } from "./bakis.mjs";
import { denemeUret } from "./sayfalar.mjs";

const KOK = path.resolve(process.env.BAHCE_KOK || path.join(import.meta.dirname, "..")), d = depo(KOK), T = tasarim(d, (ust) => denemeUret(T, d)(ust));
const [komut, ...arg] = process.argv.slice(2), bayrak = {}, sira = [];
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith("--")) { const v = arg[i + 1]; if (v === undefined || v.startsWith("--")) bayrak[arg[i].slice(2)] = true; else { bayrak[arg[i].slice(2)] = v; i++; } } else sira.push(arg[i]);
const yaz = (s) => process.stdout.write(`${s}\n`), kir = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s), tek = (s) => s.replace(/\s+/g, " ").trim();
const katla = (s) => s.toLocaleLowerCase("tr");
const dur = (m) => { process.stderr.write(`HATA: ${m}\n`); process.exit(1); };
const stdin = () => fs.readFileSync(0, "utf8").replace(/\n$/, "");
const HAFIZA = path.join(KOK, "HAFIZA.md"), SINIR = 3000;

function* dosyalar(k, g = "") { for (const e of fs.readdirSync(path.join(k, g), { withFileTypes: true })) { if (e.name.startsWith(".")) continue; const p = path.join(g, e.name); if (e.isDirectory()) yield* dosyalar(k, p); else if (e.isFile()) yield p; } }
function kaynakYolu(ad) { const f = path.resolve(d.D.kaynak, ad); if (!f.startsWith(d.D.kaynak + path.sep) || !fs.existsSync(f) || !fs.realpathSync(f).startsWith(fs.realpathSync(d.D.kaynak) + path.sep)) dur(`Kaynak yok: ${ad}`); return f; }
function kaynakMetni(ad) {
  const f = kaynakYolu(ad), uz = path.extname(f).toLowerCase();
  if ([".md", ".txt", ".csv", ".tsv", ".json", ".jsonl", ".tex", ".bib", ".html", ".org", ".py", ".m"].includes(uz)) return fs.readFileSync(f, "utf8");
  if (uz !== ".pdf") return null;
  const s = fs.statSync(f), o = path.join(KOK, "veri/onbellek", `${sha(ad + s.mtimeMs + s.size)}.txt`);
  if (!fs.existsSync(o)) { fs.mkdirSync(path.dirname(o), { recursive: true }); try { execFileSync("pdftotext", [f, o], { timeout: 60000, stdio: "ignore" }); } catch { return null; } }
  return fs.readFileSync(o, "utf8").split("\f").map((x, i) => `[s.${i + 1}] ${x}`).join("\n\n");
}
function ara(metin, q) {
  const k = katla(q).split(/\s+/).filter(Boolean);
  return metin.split(/\n\s*\n/).map((p) => { const a = katla(p); return { p, puan: k.reduce((t, w) => t + (a.includes(w) ? 10 + Math.min(5, a.split(w).length - 1) : 0), 0) }; }).filter((x) => x.puan >= 10 * Math.ceil(k.length / 2)).sort((a, b) => b.puan - a.puan);
}
const acik = () => d.taslaklar().flatMap((z) => d.acikNotlar(z).map((n) => ({ z, n })));

const yerler = (h) => { const H = hedef(h); return { tarif: path.join(T.A, H.tarif), kod: path.join(T.A, H.dizin) }; };
/** Son sözü ret olan adaylar: yeni aday gelene kadar nedeniyle hatırlatılır. */
const retler = () => { const son = new Map(); for (const a of T.adaylar(null, null)) son.set(a.hedef, a); return [...son.values()].filter((a) => a.durum === "ret" && Date.now() - Date.parse(a.zaman) < 7 * 864e5); };

const K = {
  durum() {
    const a = acik(), o = d.oneriler().filter((x) => x.durum === "bekliyor");
    yaz(`${a.length} açık not, ${o.length} öneri yazarın kararını bekliyor.`);
    for (const { z, n } of a.slice(0, 25)) yaz(`${z.slug} ${n.id} (${n.tur}, satır ${n.satir})${n.retler.length ? ` [${n.retler.length} kez reddedildi]` : ""}: ${kir(tek(n.metin), 110)}`);
    const h = T.hedefler(), b = h.filter((x) => x.bayat), ad = T.adaylar(); if (b.length) yaz(`Derlenmeyi bekleyen tarif: ${b.map((x) => x.hedef).join(", ")}`);
    if (ad.length) yaz(`Yazarın kararını bekleyen aday: ${ad.map((x) => `${x.hedef} (${x.id})`).join(", ")}`);
    for (const r of retler()) yaz(`REDDEDİLEN ADAY ${r.hedef} (${r.id}): ${r.neden || "(neden yazılmadı)"} | o aday: ${kir(r.ozet, 140)}`);
    if (h.some((x) => x.elle)) yaz(`UYARI: kodu düzen dışında değişmiş: ${h.filter((x) => x.elle).map((x) => x.hedef).join(", ")}. Dokunma, yazara söyle.`);
    if (fs.existsSync(HAFIZA)) yaz(`\n--- HAFIZA.md ---\n${fs.readFileSync(HAFIZA, "utf8").trim()}`);
  },
  is() {
    const z = d.yazi(sira[0] ?? dur("Kullanım: is <slug>")), a = d.acikNotlar(z);
    yaz(`${z.slug} | ${z.meta.baslik} | ${z.meta.tur} | etiket: ${z.meta.etiketler.join(", ") || "-"} | ${kelime(z.govde)} kelime${z.meta.dizi ? ` | dizi: ${z.meta.dizi}` : ""}`);
    if (!a.length) yaz("Açık not yok.");
    for (const n of a) { yaz(`\n## ${n.id} (${n.tur}, satır ${n.satir})\nİSTEK: ${n.metin}\nBAĞLAM: …${z.govde.slice(Math.max(0, n.bas - 500), n.bas)}⟦NOT⟧${z.govde.slice(n.son, n.son + 300)}…`); for (const r of n.retler) yaz(`REDDEDİLDİ: ${r.neden || "(neden yazılmadı)"}\n  o öneri: ${kir(tek(r.yeni ?? ""), 200)}`); }
  },
  oku() { const z = d.yazi(sira[0] ?? dur("Kullanım: oku <slug>")); yaz(`# ${z.meta.baslik} [${z.yayinda ? "yayında" : "taslak"}]\n${z.govde}`); },
  harita() {
    const l = d.taslaklar(), son = bayrak.hepsi ? l : l.slice(0, 60);
    for (const z of son) yaz(`${z.slug} | ${z.meta.baslik} | ${z.meta.tur}/${z.meta.olgunluk}/${z.yayinda ? "yayında" : "taslak"} | ${z.meta.etiketler.join(",")} | ${z.kelime}k${z.meta.dizi ? ` | ${z.meta.dizi}#${z.meta.sira ?? "?"}` : ""}${baglar(z.govde).length ? ` | → ${baglar(z.govde).join(", ")}` : ""}${figurler(z.govde).length ? ` | figür: ${figurler(z.govde).join(", ")}` : ""}`);
    if (son.length < l.length) yaz(`… ${l.length - son.length} yazı daha: --hepsi`);
  },
  ara() {
    const q = sira.join(" ") || dur("Kullanım: ara <sözcükler>");
    const r = d.taslaklar().flatMap((z) => { const b = ara(`${z.meta.baslik} ${z.meta.etiketler.join(" ")}\n\n${z.govde}`, q)[0]; return b ? [{ z, ...b }] : []; }).sort((a, b) => b.puan - a.puan).slice(0, 8);
    yaz(r.length ? r.map((x) => `${x.z.slug} (${x.z.meta.baslik}): ${kir(tek(x.p), 240)}`).join("\n") : "Sonuç yok.");
  },
  kaynak() {
    const [alt, ...g] = sira;
    if (alt === "liste") { const l = [...dosyalar(d.D.kaynak)]; return yaz(l.length ? l.slice(0, 200).map((f) => `${f} (${Math.ceil(fs.statSync(path.join(d.D.kaynak, f)).size / 1024)} KB)`).join("\n") : "kaynaklar/ boş."); }
    if (alt === "ara") {
      const q = g.join(" ") || dur("Kullanım: kaynak ara <sözcükler>");
      const r = [...dosyalar(d.D.kaynak)].flatMap((f) => { const m = kaynakMetni(f); return m ? ara(m, q).slice(0, 3).map((x) => ({ f, ...x })) : []; }).sort((a, b) => b.puan - a.puan).slice(0, 10);
      return yaz(r.length ? r.map((x) => `[${x.f}] ${kir(tek(x.p), 500)}`).join("\n\n") : "Kaynaklarda sonuç yok.");
    }
    if (alt === "oku") { const m = kaynakMetni(g[0] ?? dur("Kullanım: kaynak oku <dosya> [--bas satır] [--satir n]")); if (m === null) dur("Metin olarak okunamıyor"); const b = Number(bayrak.bas) || 1, n = Math.min(400, Number(bayrak.satir) || 120), s = m.split("\n"); yaz(s.slice(b - 1, b - 1 + n).join("\n")); return yaz(`[satır ${b}-${Math.min(b - 1 + n, s.length)} / ${s.length}]`); }
    if (alt === "sql") return kaynakSql(g[0], g.slice(1).join(" "));
    dur("Kullanım: kaynak liste | ara <sözcük> | oku <dosya> | sql <db> [\"SELECT …\"]");
  },
  oner() {
    const slug = sira[0] ?? dur('Kullanım: oner <slug> --not <id> --ozet "…" < yeni.md   ya da   oner <slug> --json < {"eski","yeni","ozet"}');
    const g = bayrak.json ? JSON.parse(stdin()) : { not: bayrak.not, ozet: bayrak.ozet, ...(bayrak.cevap ? { cevap: bayrak.cevap === true ? stdin() : bayrak.cevap } : { yeni: stdin() }) };
    if (bayrak.not === true || (!bayrak.json && !bayrak.not)) dur("--not <id> gerekli");
    const cizim = isle(g.yeni ?? ""), hata = /class="grafik-hata">([^<]+)/.exec(cizim); if (hata) dur(hata[1]);
    yaz(`Öneri bırakıldı: ${d.oner({ ...g, slug }).id}${/class="grafik"/.test(cizim) ? " (grafik hatasız çizildi)" : ""}`);
  },
  tarifler() { for (const x of T.hedefler()) yaz(`${x.hedef} | ${x.baslik}${x.bayat ? " | DERLENMEYİ BEKLİYOR" : ""}${x.tarifsiz ? " | tarifi yok" : ""}`); yaz("Oku: ./bahce tarif <hedef>"); },
  tarif() { const t = T.tarif(sira[0] ?? dur("Kullanım: tarif <hedef>")); yaz(t.yok ? "(tarif yok)" : t.metin); },
  atolye() {
    const h = sira[0] ?? dur("Kullanım: atolye <hedef> [--yeni] [--aday <id>]"), { H, devam } = T.atolye(h, { yeni: !!bayrak.yeni, aday: typeof bayrak.aday === "string" ? bayrak.aday : undefined }), y = yerler(h), t = T.tarif(h);
    yaz(`${devam ? "Açık atölyen sürüyor (baştan: --yeni)" : "Atölye hazır"}: ${h}\nTARİF ${y.tarif}\nKOD   ${y.kod}/`);
    for (const f of fs.readdirSync(y.kod)) yaz(`  ${f} (${/woff2$/.test(f) ? "yazı tipi" : `${fs.readFileSync(path.join(y.kod, f), "utf8").split("\n").length} satır`})`);
    if (H.tur === "tekyazi" && !fs.readdirSync(y.kod).length) yaz("  (boş: yalnız sayfa.css yaz; yetmezse sayfa.js; en son çare sayfa.html, kod/yazi/sayfa.html'den kopyalanır)"); if (H.tur === "eksayfa" && !fs.readdirSync(y.kod).length) yaz("  (boş: sayfa.html, sayfa.css, gerekirse sayfa.js. Verisi liste sayfasınınkiyle aynı)");
    if (t.son !== null && sade(t.son) !== sade(t.metin)) yaz(`\nTARİFTE DEĞİŞEN (son derlemeye göre):\n${farkMetni(t.son, t.metin)}`); else if (t.son !== null) yaz("\nTarif son derlemeyle aynı: isteği önce TARİF dosyasına yaz, sonra kodu ona uydur.");
    const r = retler().find((x) => x.hedef === h); if (r) yaz(`\nSON ADAY REDDEDİLDİ: ${r.neden || "(neden yazılmadı)"}\nOradan sürmek için: ./bahce atolye ${h} --aday ${r.id}`);
  },
  denet() { const s = T.denet(sira[0] ?? dur("Kullanım: denet <hedef>"), [T.A]); if (s.length) dur(`\n- ${s.join("\n- ")}`); yaz("Tamam."); },
  aday() {
    const h = sira[0] ?? dur('Kullanım: aday <hedef> --ozet "ne değişti"'), v = (k) => (typeof bayrak[k] === "string" ? bayrak[k] : ""), a = T.adayYap(h, { ozet: v("ozet"), genis: v("genis"), onarim: v("onarim") });
    const satir = a.olcu.map((x) => `${x.f} +${x.art} −${x.eks}`).join(", ");
    if (h.startsWith("figur:") && !d.figurKullanimda(h.slice(6))) { T.kabul(a.id); return yaz(`Figür yerleşti (${satir}). Henüz hiçbir yazıda yok, onay gerekmedi.\nÖneride kullan: ![[${h}|Ne görüldüğünü söyleyen altyazı]]`); }
    yaz(`Aday bırakıldı: ${a.id} (${satir}). Canlıya yazar kabul edince geçer.`);
  },
  ayni() { const h = sira[0] ?? dur('Kullanım: ayni <hedef> --neden "…"'); if (typeof bayrak.neden !== "string") dur("--neden gerekli"); if (T.tarif(h).metin.includes("%%")) dur("Tarifte karşılanmamış %% notu var"); T.ayni(h, bayrak.neden); T.atolyeSil(h); yaz("Kod aynı kaldı, tarif derlenmiş sayıldı."); },
  medya() { for (const f of fs.readdirSync(d.D.medya).filter((x) => !x.startsWith(".")).map((x) => ({ x, s: fs.statSync(path.join(d.D.medya, x)) })).sort((a, b) => b.s.mtimeMs - a.s.mtimeMs).slice(0, 60)) yaz(`${f.x} | ${Math.ceil(f.s.size / 1024)} KB | ${d.taslaklar().filter((z) => z.govde.includes(f.x)).map((z) => z.slug).join(", ") || "yazıda yok"}`); yaz(`Görmek için Read: ${d.D.medya}/<dosya>`); },
  async bak() {
    const h = sira[0] ?? dur("Kullanım: bak <hedef> [--kiyafet gece] [--ekran telefon] [--yakin x,y,en,boy] [--adim \"tıkla x,y; çek\"] [--az] [--yol /yazi-adi]"), H = hedef(h), fig = H.tur === "figur";
    // BAHCE_KUMSUZ: tarayıcının kum havuzu kurulamayan sunucular için. Yalnız bu bahçenin kendi sayfaları açılır, dış ağ kapalıdır; yine de sayfalar için ayrıca BAHCE_SAYFA_BAK=1 ister.
    if (process.env.BAHCE_KUMSUZ && !fig && !process.env.BAHCE_SAYFA_BAK) dur("Sayfa görüntüsü bu sunucuda kapalı (BAHCE_SAYFA_BAK=1 ile açılır). denet ile yetin, --ozet'te 'gözle bakılmadı' de.");
    const kat = fs.existsSync(path.join(T.A, H.dizin)) ? "atolye" : "canli", kl = degiskenler(T.metin("kod/site/degiskenler.css", kat === "atolye" ? [T.A] : []) ?? "").map((x) => x.id), kiy = typeof bayrak.kiyafet === "string" ? bayrak.kiyafet : "varsayilan"; if (!kl.includes(kiy)) dur(`Kıyafet yok: ${kiy}. Olanlar: ${kl.join(", ")}`);
    const ilk = d.taslaklar().sort((a, b) => b.kelime - a.kelime)[0]?.slug ?? "yok", yol = typeof bayrak.yol === "string" ? bayrak.yol : { site: "/", ana: "/", liste: "/arsiv", yazi: `/${ilk}`, yok: "/olmayan/sayfa", tekyazi: `/${H.ad}`, eksayfa: `/${H.ad}`, figur: `/figur/${H.ad}/` }[H.tur];
    if (!/^\/[\p{L}\w/%-]*$/u.test(yol)) dur("Geçersiz --yol"); if (fig && !T.bul(`${H.dizin}/index.html`, [T.A])) dur("index.html yok");
    const tel = bayrak.ekran === "telefon", mas = bayrak.ekran === "masaustu", tum = fig ? [832, 342] : [1200, 390], en = tel ? [tum[1]] : mas ? [tum[0]] : tum, boy = Math.min(4000, Math.max(160, Number(bayrak.boy) || (fig ? 1800 : 1500))), ad = h.replace(":", "-");
    const y4 = typeof bayrak.yakin === "string" ? bayrak.yakin.split(",").map(Number) : null; if (bayrak.yakin && (y4?.length !== 4 || y4.some((n) => !(n >= 0)) || !y4[2] || !y4[3])) dur("--yakin x,y,en,boy (piksel, tam görüntüdeki yer)");
    const adim = adimlar(typeof bayrak.adim === "string" ? bayrak.adim : "");
    try { const bos = Number(/MemAvailable:\s+(\d+)/.exec(fs.readFileSync("/proc/meminfo", "utf8"))[1]) / 1024; if (bos < 450) dur(`Sunucuda yalnız ${Math.round(bos)} MB boş bellek var; tarayıcı açılmadı. Biraz sonra yeniden dene`); } catch (e) { if (/bellek/.test(e.message)) throw e; }
    const k = path.join(KOK, "veri/bakis"), png = path.join(k, `${ad}-${kiy}${tel ? "-telefon" : ""}${y4 ? "-yakin" : ""}.png`), sayfa = path.join(k, `${ad}.html`), kilit = path.join(k, "kilit"), u = `http://127.0.0.1:${process.env.BAHCE_MASA || 8793}/gor/${kat}/${encodeURIComponent(kiy)}${encodeURI(yol)}`;
    fs.mkdirSync(k, { recursive: true });
    try { if (Date.now() - fs.statSync(kilit).mtimeMs > 120000) fs.rmSync(kilit); } catch { /* kilit yok */ }
    try { fs.writeFileSync(kilit, "", { flag: "wx" }); } catch { dur("Başka bir bakış sürüyor; birazdan yeniden dene"); }
    fs.writeFileSync(sayfa, `<!doctype html><style>body{margin:12px;display:flex;gap:12px;align-items:start;background:#888}html{overflow:hidden}iframe{border:0;flex:none;background:${fig ? "#dfe1dc" : "#fff"}}</style>${en.map((g) => `<iframe sandbox="allow-scripts" width="${g}" height="${fig ? 600 : boy}" src="${u}"></iframe>`).join("")}<script>window.hazir=new Set;for(const f of document.querySelectorAll("iframe"))f.addEventListener("load",()=>hazir.add(f));addEventListener("message",e=>{if(!${fig}||!e.data?.figur||!e.data.boy)return;for(const f of document.querySelectorAll("iframe"))if(f.contentWindow===e.source)f.style.height=Math.min(${boy - 24},Math.ceil(e.data.boy))+"px"})</script>`);
    let r; const profil = path.join(k, "profil");
    try { r = await bakis({ chromium: process.env.BAHCE_CHROMIUM || "chromium", kumsuz: !!process.env.BAHCE_KUMSUZ, profil, adres: `file://${sayfa}`, en: en.reduce((a, b) => a + b + 12, 12), boy, cerceve: fig, yakin: y4 && { x: y4[0], y: y4[1], en: y4[2], boy: y4[3] }, adim, az: !!bayrak.az, png }); }
    catch (e) { throw new Error(`Görüntü alınamadı: ${tek(e.message)}`); }
    finally { for (const f of [kilit, sayfa, profil]) fs.rmSync(f, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
    yaz(`${r.cikti.join("\n")}\n${kat === "atolye" ? "ATÖLYE" : "CANLI"} hali, kıyafet ${kiy}. Read ile aç.${y4 ? "" : ` ${en.length > 1 ? `Sol: masaüstü ${en[0]} px. Sağ: telefon ${en[1]} px.` : `${en[0]} px.`} --yakin ve --adim yerleri bu görüntünün pikselidir.`}`);
    if (r.sorun.length) yaz(`KONSOL HATALARI:\n- ${r.sorun.slice(0, 8).join("\n- ")}`);
  },
  hafiza() {
    if (!sira.length) return yaz(fs.existsSync(HAFIZA) ? fs.readFileSync(HAFIZA, "utf8") : "(boş)");
    const s = `${(fs.existsSync(HAFIZA) ? fs.readFileSync(HAFIZA, "utf8").trimEnd() : "# Hafıza")}\n- ${new Date().toISOString().slice(0, 10)}: ${tek(sira.join(" "))}\n`;
    if (s.length > SINIR) dur(`HAFIZA.md ${SINIR} karakteri aşar. Önce dosyada benzer satırları birleştir, eskileri sil.`);
    fs.writeFileSync(HAFIZA, s); yaz("Hafızaya yazıldı.");
  },
};
async function kaynakSql(ad, sorgu) {
  if (!ad) dur('Kullanım: kaynak sql <dosya.db> ["SELECT …"]');
  const { DatabaseSync } = await import("node:sqlite"), db = new DatabaseSync(kaynakYolu(ad), { readOnly: true });
  if (!sorgu) return yaz(db.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL").all().map((x) => x.sql).join(";\n"));
  if (!/^\s*(select|with)\b/i.test(sorgu)) dur("Yalnız SELECT");
  const r = []; for (const x of db.prepare(sorgu).iterate()) { if (r.length === 100) { r.push("… (100 satır sınırı)"); break; } r.push(kir(JSON.stringify(x), 600)); } yaz(r.join("\n") || "Sonuç yok.");
}
try { if (!K[komut]) dur("Komutlar: durum · is · oku · harita · ara · kaynak · oner · medya · hafiza · tarifler · tarif · atolye · denet · bak · aday · ayni"); await K[komut](); } catch (e) { dur(e.message); }
