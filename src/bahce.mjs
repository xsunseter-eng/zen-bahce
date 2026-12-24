// Ajanın tek aracı. Taslakları ve yayını yalnız okur; yazdığı tek şey öneriler, hafıza ve kaynak önbelleği.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { depo, sha } from "./depo.mjs";
import { baglar, figurler, kelime } from "./metin.mjs";
import { tasarim, hedef, hedefAdi, gorunen, farkMetni, degiskenler, sade } from "./tasarim.mjs";
import { dilSec, kucult, NOT_TURLERI } from "./dil.mjs";
import { isle } from "./isle.mjs";
import { bakis, adimlar } from "./bakis.mjs";
import { denemeUret } from "./sayfalar.mjs";

const KOK = path.resolve(process.env.BAHCE_KOK || path.join(import.meta.dirname, "..")), d = depo(KOK), T = tasarim(d, (ust) => denemeUret(T, d)(ust));
dilSec(T.site().dil);
/** İngilizce adlar esastır; Türkçe adlar da çalışır. */
const KOMUT = { status: "durum", job: "is", read: "oku", map: "harita", search: "ara", source: "kaynak", propose: "oner", media: "medya", memory: "hafiza", recipes: "tarifler", recipe: "tarif", workshop: "atolye", check: "denet", view: "bak", candidate: "aday", same: "ayni" };
const BAYRAK = { note: "not", summary: "ozet", answer: "cevap", new: "yeni", candidate: "aday", reason: "neden", broad: "genis", repair: "onarim", look: "kiyafet", screen: "ekran", zoom: "yakin", steps: "adim", calm: "az", path: "yol", height: "boy", from: "bas", lines: "satir", all: "hepsi" };
const ALT = { list: "liste", search: "ara", read: "oku" }, EKRAN = { phone: "telefon", desktop: "masaustu" };
const NOT_EN = Object.fromEntries(Object.entries(NOT_TURLERI).reverse().map(([a, b]) => [b, a])), turu = (n) => NOT_EN[n.tur] ?? "free";
const [ilk, ...arg] = process.argv.slice(2), komut = KOMUT[ilk] ?? ilk, bayrak = {}, sira = [];
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith("--")) { const v = arg[i + 1], b = BAYRAK[arg[i].slice(2)] ?? arg[i].slice(2); if (v === undefined || v.startsWith("--")) bayrak[b] = true; else { bayrak[b] = v; i++; } } else sira.push(arg[i]);
bayrak.ekran = EKRAN[bayrak.ekran] ?? bayrak.ekran; if (bayrak.kiyafet === "default") bayrak.kiyafet = "varsayilan";
const hedefAl = (kullanim) => (sira[0] ? hedefAdi(sira[0]) : dur(kullanim)), arsiv = (b = T.site([T.A]).bolumler) => (b.find((x) => !x.tur && !x.etiket && !x.dizi) ?? b[0])?.yol ?? "/";
const yaz = (s) => process.stdout.write(`${s}\n`), kir = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s), tek = (s) => s.replace(/\s+/g, " ").trim();
const katla = kucult;
const dur = (m) => { process.stderr.write(`ERROR: ${m}\n`); process.exit(1); };
const stdin = () => fs.readFileSync(0, "utf8").replace(/\n$/, "");
const HAFIZA = path.join(KOK, "HAFIZA.md"), SINIR = 3000;

function* dosyalar(k, g = "") { for (const e of fs.readdirSync(path.join(k, g), { withFileTypes: true })) { if (e.name.startsWith(".")) continue; const p = path.join(g, e.name); if (e.isDirectory()) yield* dosyalar(k, p); else if (e.isFile()) yield p; } }
function kaynakYolu(ad) { const f = path.resolve(d.D.kaynak, ad); if (!f.startsWith(d.D.kaynak + path.sep) || !fs.existsSync(f) || !fs.realpathSync(f).startsWith(fs.realpathSync(d.D.kaynak) + path.sep)) dur(`No such source: ${ad}`); return f; }
function kaynakMetni(ad) {
  const f = kaynakYolu(ad), uz = path.extname(f).toLowerCase();
  if ([".md", ".txt", ".csv", ".tsv", ".json", ".jsonl", ".tex", ".bib", ".html", ".org", ".py", ".m"].includes(uz)) return fs.readFileSync(f, "utf8");
  if (uz !== ".pdf") return null;
  const s = fs.statSync(f), o = path.join(KOK, "veri/onbellek", `${sha(ad + s.mtimeMs + s.size)}.txt`);
  if (!fs.existsSync(o)) { fs.mkdirSync(path.dirname(o), { recursive: true }); try { execFileSync("pdftotext", [f, o], { timeout: 60000, stdio: "ignore" }); } catch { return null; } }
  return fs.readFileSync(o, "utf8").split("\f").map((x, i) => `[p.${i + 1}] ${x}`).join("\n\n");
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
    yaz(`Garden language: ${T.site().dil === "tr" ? "Turkish" : "English"}. Open notes: ${a.length}. Proposals waiting for the author: ${o.length}.`);
    for (const { z, n } of a.slice(0, 25)) yaz(`${z.slug} ${n.id} (${turu(n)}, line ${n.satir})${n.retler.length ? ` [rejected ${n.retler.length}×]` : ""}: ${kir(tek(n.metin), 110)}`);
    const h = T.hedefler(), b = h.filter((x) => x.bayat), ad = T.adaylar(); if (b.length) yaz(`Recipes waiting to be compiled: ${b.map((x) => gorunen(x.hedef)).join(", ")}`);
    if (ad.length) yaz(`Candidates waiting for the author: ${ad.map((x) => `${gorunen(x.hedef)} (${x.id})`).join(", ")}`);
    for (const r of retler()) yaz(`REJECTED CANDIDATE ${gorunen(r.hedef)} (${r.id}): ${r.neden || "(no reason given)"} | it was: ${kir(r.ozet, 140)}`);
    if (h.some((x) => x.elle)) yaz(`WARNING: code changed outside the process: ${h.filter((x) => x.elle).map((x) => gorunen(x.hedef)).join(", ")}. Do not touch it, tell the author.`);
    if (fs.existsSync(HAFIZA)) yaz(`\n--- HAFIZA.md ---\n${fs.readFileSync(HAFIZA, "utf8").trim()}`);
  },
  is() {
    const z = d.yazi(sira[0] ?? dur("Usage: job <slug>")), a = d.acikNotlar(z);
    yaz(`${z.slug} | ${z.meta.baslik} | ${z.meta.tur} | tags: ${z.meta.etiketler.join(", ") || "-"} | ${kelime(z.govde)} words${z.meta.dizi ? ` | series: ${z.meta.dizi}` : ""}`);
    if (!a.length) yaz("No open notes.");
    for (const n of a) { yaz(`\n## ${n.id} (${turu(n)}, line ${n.satir})\nREQUEST: ${n.metin}\nCONTEXT: …${z.govde.slice(Math.max(0, n.bas - 500), n.bas)}⟦NOTE⟧${z.govde.slice(n.son, n.son + 300)}…`); for (const r of n.retler) yaz(`REJECTED: ${r.neden || "(no reason given)"}\n  that proposal: ${kir(tek(r.yeni ?? ""), 200)}`); }
  },
  oku() { const z = d.yazi(sira[0] ?? dur("Usage: read <slug>")); yaz(`# ${z.meta.baslik} [${z.yayinda ? "published" : "draft"}]\n${z.govde}`); },
  harita() {
    const l = d.taslaklar(), son = bayrak.hepsi ? l : l.slice(0, 60);
    for (const z of son) yaz(`${z.slug} | ${z.meta.baslik} | ${z.meta.tur}/${z.meta.olgunluk}/${z.yayinda ? "published" : "draft"} | ${z.meta.etiketler.join(",")} | ${z.kelime}w${z.meta.dizi ? ` | ${z.meta.dizi}#${z.meta.sira ?? "?"}` : ""}${baglar(z.govde).length ? ` | → ${baglar(z.govde).join(", ")}` : ""}${figurler(z.govde).length ? ` | figures: ${figurler(z.govde).join(", ")}` : ""}`);
    if (son.length < l.length) yaz(`… ${l.length - son.length} more posts: --all`);
  },
  ara() {
    const q = sira.join(" ") || dur("Usage: search <words>");
    const r = d.taslaklar().flatMap((z) => { const b = ara(`${z.meta.baslik} ${z.meta.etiketler.join(" ")}\n\n${z.govde}`, q)[0]; return b ? [{ z, ...b }] : []; }).sort((a, b) => b.puan - a.puan).slice(0, 8);
    yaz(r.length ? r.map((x) => `${x.z.slug} (${x.z.meta.baslik}): ${kir(tek(x.p), 240)}`).join("\n") : "No results.");
  },
  kaynak() {
    const [alt0, ...g] = sira, alt = ALT[alt0] ?? alt0;
    if (alt === "liste") { const l = [...dosyalar(d.D.kaynak)]; return yaz(l.length ? l.slice(0, 200).map((f) => `${f} (${Math.ceil(fs.statSync(path.join(d.D.kaynak, f)).size / 1024)} KB)`).join("\n") : "kaynaklar/ is empty."); }
    if (alt === "ara") {
      const q = g.join(" ") || dur("Usage: source search <words>");
      const r = [...dosyalar(d.D.kaynak)].flatMap((f) => { const m = kaynakMetni(f); return m ? ara(m, q).slice(0, 3).map((x) => ({ f, ...x })) : []; }).sort((a, b) => b.puan - a.puan).slice(0, 10);
      return yaz(r.length ? r.map((x) => `[${x.f}] ${kir(tek(x.p), 500)}`).join("\n\n") : "No results in the sources.");
    }
    if (alt === "oku") { const m = kaynakMetni(g[0] ?? dur("Usage: source read <file> [--from line] [--lines n]")); if (m === null) dur("Cannot be read as text"); const b = Number(bayrak.bas) || 1, n = Math.min(400, Number(bayrak.satir) || 120), s = m.split("\n"); yaz(s.slice(b - 1, b - 1 + n).join("\n")); return yaz(`[lines ${b}-${Math.min(b - 1 + n, s.length)} / ${s.length}]`); }
    if (alt === "sql") return kaynakSql(g[0], g.slice(1).join(" "));
    dur("Usage: source list | search <words> | read <file> | sql <db> [\"SELECT …\"]");
  },
  oner() {
    const slug = sira[0] ?? dur('Usage: propose <slug> --note <id> --summary "…" < new.md   or   propose <slug> --json < {"old","new","summary"}');
    const g = bayrak.json ? (({ old: eski, new: yeni, summary: ozet, answer: cevap, note: not, ...k }) => ({ ...Object.fromEntries(Object.entries({ eski, yeni, ozet, cevap, not }).filter(([, v]) => v !== undefined)), ...k }))(JSON.parse(stdin())) : { not: bayrak.not, ozet: bayrak.ozet, ...(bayrak.cevap ? { cevap: bayrak.cevap === true ? stdin() : bayrak.cevap } : { yeni: stdin() }) };
    if (bayrak.not === true || (!bayrak.json && !bayrak.not)) dur("--note <id> is required");
    const cizim = isle(g.yeni ?? ""), hata = /class="grafik-hata">([^<]+)/.exec(cizim); if (hata) dur(hata[1]);
    yaz(`Proposal left: ${d.oner({ ...g, slug }).id}${/class="grafik"/.test(cizim) ? " (the chart draws without errors)" : ""}`);
  },
  tarifler() { for (const x of T.hedefler()) yaz(`${gorunen(x.hedef)} | ${x.baslik}${x.bayat ? " | WAITING TO BE COMPILED" : ""}${x.tarifsiz ? " | no recipe" : ""}`); yaz("Read one: ./bahce recipe <target>"); },
  tarif() { const t = T.tarif(hedefAl("Usage: recipe <target>")); yaz(t.yok ? "(no recipe)" : t.metin); },
  atolye() {
    const h = hedefAl("Usage: workshop <target> [--new] [--candidate <id>]"), { H, devam } = T.atolye(h, { yeni: !!bayrak.yeni, aday: typeof bayrak.aday === "string" ? bayrak.aday : undefined }), y = yerler(h), t = T.tarif(h);
    yaz(`${devam ? "Your open workshop continues (start over: --new)" : "Workshop ready"}: ${gorunen(h)}\nRECIPE ${y.tarif}\nCODE   ${y.kod}/`);
    for (const f of fs.readdirSync(y.kod)) yaz(`  ${f} (${/woff2$/.test(f) ? "font" : `${fs.readFileSync(path.join(y.kod, f), "utf8").split("\n").length} lines`})`);
    if (H.tur === "tekyazi" && !fs.readdirSync(y.kod).length) yaz("  (empty: write only sayfa.css; if that is not enough, sayfa.js; as a last resort sayfa.html, copied from kod/yazi/sayfa.html)"); if (H.tur === "eksayfa" && !fs.readdirSync(y.kod).length) yaz("  (empty: sayfa.html, sayfa.css and, if needed, sayfa.js. It gets the same data as the list page)");
    if (t.son !== null && sade(t.son) !== sade(t.metin)) yaz(`\nCHANGED IN THE RECIPE (since the last compile):\n${farkMetni(t.son, t.metin)}`); else if (t.son !== null) yaz("\nThe recipe matches the last compile: write the request into the RECIPE file first, then fit the code to it.");
    const r = retler().find((x) => x.hedef === h); if (r) yaz(`\nTHE LAST CANDIDATE WAS REJECTED: ${r.neden || "(no reason given)"}\nTo continue from it: ./bahce workshop ${gorunen(h)} --candidate ${r.id}`);
  },
  denet() { const s = T.denet(hedefAl("Usage: check <target>"), [T.A]); if (s.length) dur(`\n- ${s.join("\n- ")}`); yaz("OK."); },
  aday() {
    const h = hedefAl('Usage: candidate <target> --summary "what changed"'), v = (k) => (typeof bayrak[k] === "string" ? bayrak[k] : ""), a = T.adayYap(h, { ozet: v("ozet"), genis: v("genis"), onarim: v("onarim") });
    const satir = a.olcu.map((x) => `${x.f} +${x.art} −${x.eks}`).join(", ");
    if (h.startsWith("figur:") && !d.figurKullanimda(h.slice(6))) { T.kabul(a.id); return yaz(`The figure is in place (${satir}). No post uses it yet, so no approval was needed.\nUse it in a proposal: ![[${gorunen(h)}|A caption that says what is seen]]`); }
    yaz(`Candidate left: ${a.id} (${satir}). It goes live when the author accepts it.`);
  },
  ayni() { const h = hedefAl('Usage: same <target> --reason "…"'); if (typeof bayrak.neden !== "string") dur("--reason is required"); if (T.tarif(h).metin.includes("%%")) dur("The recipe still has an unanswered %% note"); T.ayni(h, bayrak.neden); T.atolyeSil(h); yaz("The code stays the same; the recipe counts as compiled."); },
  medya() { for (const f of fs.readdirSync(d.D.medya).filter((x) => !x.startsWith(".")).map((x) => ({ x, s: fs.statSync(path.join(d.D.medya, x)) })).sort((a, b) => b.s.mtimeMs - a.s.mtimeMs).slice(0, 60)) yaz(`${f.x} | ${Math.ceil(f.s.size / 1024)} KB | ${d.taslaklar().filter((z) => z.govde.includes(f.x)).map((z) => z.slug).join(", ") || "not in a post"}`); yaz(`To look at one, read: ${d.D.medya}/<file>`); },
  async bak() {
    const h = hedefAl("Usage: view <target> [--look night] [--screen phone] [--zoom x,y,w,h] [--steps \"click x,y; shot\"] [--calm] [--path /post-name]"), H = hedef(h), fig = H.tur === "figur";
    // BAHCE_KUMSUZ: tarayıcının kum havuzu kurulamayan sunucular için. Yalnız bu bahçenin kendi sayfaları açılır, dış ağ kapalıdır; yine de sayfalar için ayrıca BAHCE_SAYFA_BAK=1 ister.
    if (process.env.BAHCE_KUMSUZ && !fig && !process.env.BAHCE_SAYFA_BAK) dur("Page pictures are off on this server (BAHCE_SAYFA_BAK=1 turns them on). Rely on check and say 'not looked at' in --summary.");
    const kat = fs.existsSync(path.join(T.A, H.dizin)) ? "atolye" : "canli", kl = degiskenler(T.metin("kod/site/degiskenler.css", kat === "atolye" ? [T.A] : []) ?? "").map((x) => x.id), kiy = typeof bayrak.kiyafet === "string" ? bayrak.kiyafet : "varsayilan"; if (!kl.includes(kiy)) dur(`No such look: ${kiy}. Available: ${kl.join(", ")}`);
    const ilk = d.taslaklar().sort((a, b) => b.kelime - a.kelime)[0]?.slug ?? "yok", yol = typeof bayrak.yol === "string" ? bayrak.yol : { site: "/", ana: "/", liste: arsiv(), yazi: `/${ilk}`, yok: "/olmayan/sayfa", tekyazi: `/${H.ad}`, eksayfa: `/${H.ad}`, figur: `/figur/${H.ad}/` }[H.tur];
    if (!/^\/[\p{L}\w/%-]*$/u.test(yol)) dur("Invalid --path"); if (fig && !T.bul(`${H.dizin}/index.html`, [T.A])) dur("index.html is missing");
    const tel = bayrak.ekran === "telefon", mas = bayrak.ekran === "masaustu", tum = fig ? [832, 342] : [1200, 390], en = tel ? [tum[1]] : mas ? [tum[0]] : tum, boy = Math.min(4000, Math.max(160, Number(bayrak.boy) || (fig ? 1800 : 1500))), ad = gorunen(h).replace(":", "-");
    const y4 = typeof bayrak.yakin === "string" ? bayrak.yakin.split(",").map(Number) : null; if (bayrak.yakin && (y4?.length !== 4 || y4.some((n) => !(n >= 0)) || !y4[2] || !y4[3])) dur("--zoom x,y,w,h (pixels in the full picture)");
    const adim = adimlar(typeof bayrak.adim === "string" ? bayrak.adim : "");
    try { const bos = Number(/MemAvailable:\s+(\d+)/.exec(fs.readFileSync("/proc/meminfo", "utf8"))[1]) / 1024; if (bos < 450) dur(`Only ${Math.round(bos)} MB of memory is free; the browser was not started. Try again shortly`); } catch (e) { if (/memory/.test(e.message)) throw e; }
    const k = path.join(KOK, "veri/bakis"), png = path.join(k, `${ad}-${kiy}${tel ? "-phone" : ""}${y4 ? "-zoom" : ""}.png`), sayfa = path.join(k, `${ad}.html`), kilit = path.join(k, "kilit"), u = `http://127.0.0.1:${process.env.BAHCE_MASA || 8793}/gor/${kat}/${encodeURIComponent(kiy)}${encodeURI(yol)}`;
    fs.mkdirSync(k, { recursive: true });
    try { if (Date.now() - fs.statSync(kilit).mtimeMs > 120000) fs.rmSync(kilit); } catch { /* kilit yok */ }
    try { fs.writeFileSync(kilit, "", { flag: "wx" }); } catch { dur("Another view is running; try again shortly"); }
    fs.writeFileSync(sayfa, `<!doctype html><style>body{margin:12px;display:flex;gap:12px;align-items:start;background:#888}html{overflow:hidden}iframe{border:0;flex:none;background:${fig ? "#dfe1dc" : "#fff"}}</style>${en.map((g) => `<iframe sandbox="allow-scripts" width="${g}" height="${fig ? 600 : boy}" src="${u}"></iframe>`).join("")}<script>window.hazir=new Set;for(const f of document.querySelectorAll("iframe"))f.addEventListener("load",()=>hazir.add(f));addEventListener("message",e=>{if(!${fig}||!e.data?.figur||!e.data.boy)return;for(const f of document.querySelectorAll("iframe"))if(f.contentWindow===e.source)f.style.height=Math.min(${boy - 24},Math.ceil(e.data.boy))+"px"})</script>`);
    let r; const profil = path.join(k, "profil");
    try { r = await bakis({ chromium: process.env.BAHCE_CHROMIUM || "chromium", kumsuz: !!process.env.BAHCE_KUMSUZ, profil, adres: `file://${sayfa}`, en: en.reduce((a, b) => a + b + 12, 12), boy, cerceve: fig, yakin: y4 && { x: y4[0], y: y4[1], en: y4[2], boy: y4[3] }, adim, az: !!bayrak.az, png }); }
    catch (e) { throw new Error(`Could not take the picture: ${tek(e.message)}`); }
    finally { for (const f of [kilit, sayfa, profil]) fs.rmSync(f, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
    yaz(`${r.cikti.join("\n")}\n${kat === "atolye" ? "WORKSHOP" : "LIVE"} version, look: ${kiy}. Open it with your image reader.${y4 ? "" : ` ${en.length > 1 ? `Left: desktop ${en[0]} px. Right: phone ${en[1]} px.` : `${en[0]} px.`} --zoom and --steps use the pixels of this picture.`}`);
    if (r.sorun.length) yaz(`CONSOLE ERRORS:\n- ${r.sorun.slice(0, 8).join("\n- ")}`);
  },
  hafiza() {
    if (!sira.length) return yaz(fs.existsSync(HAFIZA) ? fs.readFileSync(HAFIZA, "utf8") : "(empty)");
    const s = `${(fs.existsSync(HAFIZA) ? fs.readFileSync(HAFIZA, "utf8").trimEnd() : "# Memory")}\n- ${new Date().toISOString().slice(0, 10)}: ${tek(sira.join(" "))}\n`;
    if (s.length > SINIR) dur(`HAFIZA.md would pass ${SINIR} characters. First merge similar lines in the file and delete old ones.`);
    fs.writeFileSync(HAFIZA, s); yaz("Written to memory.");
  },
};
async function kaynakSql(ad, sorgu) {
  if (!ad) dur('Usage: source sql <file.db> ["SELECT …"]');
  const { DatabaseSync } = await import("node:sqlite"), db = new DatabaseSync(kaynakYolu(ad), { readOnly: true });
  if (!sorgu) return yaz(db.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL").all().map((x) => x.sql).join(";\n"));
  if (!/^\s*(select|with)\b/i.test(sorgu)) dur("SELECT only");
  const r = []; for (const x of db.prepare(sorgu).iterate()) { if (r.length === 100) { r.push("… (100 row limit)"); break; } r.push(kir(JSON.stringify(x), 600)); } yaz(r.join("\n") || "No results.");
}
try { if (!K[komut]) dur(`Commands: ${Object.keys(KOMUT).join(" · ")}`); await K[komut](); } catch (e) { dur(e.message); }
