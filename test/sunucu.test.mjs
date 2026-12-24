process.env.BAHCE_DIL = "tr"; // the older tests cover the Turkish garden; dil.test.mjs covers the English one
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import { spawn, spawnSync } from "node:child_process";
const kok = fs.mkdtempSync(path.join(os.tmpdir(), "bahce-s-")), O = 18791, M = 18793;
fs.mkdirSync(`${kok}/veri`); fs.writeFileSync(`${kok}/veri/t3_config.json`, '{"thread_id":"mcp:test"}'); fs.writeFileSync(`${kok}/t3`, `#!/bin/sh\necho "$@" > ${kok}/t3.arg; cat > ${kok}/t3.in\n`, { mode: 0o755 });
const s = spawn(process.execPath, ["dist/server.mjs"], { env: { ...process.env, BAHCE_KOK: kok, BAHCE_OKUR: O, BAHCE_MASA: M, T3_BIN: `${kok}/t3`, BAHCE_SAHIP: "x@y" }, stdio: "inherit" }); after(() => s.kill());
const i = (port, yol, { method = "GET", h = {}, b } = {}) => new Promise((c, x) => { const q = http.request({ port, path: yol, method, headers: { "x-bahce": "1", ...h } }, (r) => { let v = ""; r.on("data", (d) => (v += d)); r.on("end", () => c({ kod: r.statusCode, v, h: r.headers, j: () => JSON.parse(v) })); }); q.on("error", x); q.end(b && (typeof b === "string" ? b : JSON.stringify(b))); });
for (let k = 0; k < 50; k++) { try { await i(M, "/saglik"); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const yaziF = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const cli = (a, g = "") => spawnSync(process.execPath, ["dist/bahce.mjs", ...a], { env: { ...process.env, BAHCE_KOK: kok }, input: g, encoding: "utf8" });
let z;
test("uçtan uca: yaz, ajana gönder, öner, kabul et, yayınla", async () => {
  z = (await i(M, "/api/yazilar", { method: "POST", b: { baslik: "Taşıma Kuvveti" } })).j(); assert.equal(z.slug, "tasima-kuvveti");
  z = (await i(M, `/api/yazi/${z.slug}`, { method: "PUT", b: { meta: { tur: "ders", etiketler: "aero, ders" }, govde: "Giriş %%genişlet: gizlinot%% ve %%! özelnot %%\n\n![[resim.png|x]]", temel: z.surum } })).j();
  assert.equal((await i(O, `/${z.slug}`)).kod, 404);
  assert.equal((await i(M, `/api/ajan/${z.slug}`, { method: "POST" })).j().gonderilen, 1);
  const m = fs.readFileSync(`${kok}/t3.in`, "utf8"); assert.match(m, /gizlinot/); assert.ok(!m.includes("özelnot")); assert.match(fs.readFileSync(`${kok}/t3.arg`, "utf8"), /thread send .*mcp:test -/);
  const is = cli(["is", z.slug]); assert.equal(is.status, 0, is.stderr); const id = /## (\w+)/.exec(is.stdout)[1];
  const o = cli(["oner", z.slug, "--not", id, "--ozet", "açıldı"], "uzun metin\n"); assert.equal(o.status, 0, o.stderr);
  const l = (await i(M, `/api/oneriler?slug=${z.slug}`)).j(); assert.equal(l.length, 1);
  z = (await i(M, `/api/oneri/${l[0].id}`, { method: "POST", b: { karar: "kabul", temel: z.surum } })).j(); assert.match(z.govde, /Giriş uzun metin ve/);
  assert.equal((await i(M, `/api/yazi/${z.slug}/yayinla`, { method: "POST" })).kod, 200);
  for (const y of [`/${z.slug}`, "/", "/feed.xml", "/feed.json", "/dersler", "/etiket/aero"]) { const r = await i(O, y); assert.equal(r.kod, 200, y); assert.ok(!/özelnot|gizlinot|%%/.test(r.v), y); }
});
test("okur kapısından masa, taslak, bağsız medya ve figür görünmez", async () => {
  fs.writeFileSync(`${kok}/icerik/medya/gizli.png`, "x"); fs.writeFileSync(`${kok}/icerik/medya/resim.png`, "x"); fs.mkdirSync(`${kok}/icerik/figurler/f`); fs.writeFileSync(`${kok}/icerik/figurler/f/index.html`, "x");
  for (const y of ["/api/yazilar", "/varlik/yaz.js", "/varlik/yaz.html", "/medya/gizli.png", "/figur/f/", "/medya/..%2f..%2fveri%2ft3_config.json", "/varlik/..%2fserver.mjs"]) assert.equal((await i(O, y)).kod, 404, y);
  assert.equal((await i(O, "/medya/resim.png")).kod, 200); assert.equal((await i(O, "/", { method: "POST" })).kod, 405);
});
test("masa: yabancı host, tünel başlığı ve başlıksız yazma reddedilir", async () => {
  assert.equal((await i(M, "/", { h: { host: "kotu.example" } })).kod, 421); assert.equal((await i(M, "/", { h: { "cf-connecting-ip": "1.1.1.1" } })).kod, 403);
  assert.equal((await i(M, "/api/yazilar", { method: "POST", h: { "x-bahce": "" }, b: {} })).kod, 403);
});
test("CLI: kaynak, yol kaçışı, yalnız SELECT, figür denetimi, hafıza sınırı", () => {
  fs.writeFileSync(`${kok}/kaynaklar/a.md`, "Bernoulli ilkesi\n\nIŞIK hızı sabittir"); assert.match(cli(["kaynak", "ara", "ışık"]).stdout, /a\.md/);
  assert.notEqual(cli(["kaynak", "oku", "../veri/t3_config.json"]).status, 0); assert.notEqual(cli(["kaynak", "sql", "a.md", "DROP TABLE x"]).status, 0);
  fs.writeFileSync(`${kok}/icerik/figurler/f/index.html`, '<title>a</title><meta name=viewport><script src="https://cdn.x/a.js"></script>'); assert.notEqual(cli(["tarif", "figur:../x"]).status, 0);
  assert.equal(cli(["hafiza", "kısa tut"]).status, 0); assert.match(cli(["durum"]).stdout, /kısa tut/); assert.notEqual(cli(["hafiza", "x".repeat(3100)]).status, 0);
});
test("CLI bak: tarayıcı başarısız olursa kilit ve geçici dosya kalmaz", () => {
  const r = spawnSync(process.execPath, ["dist/bahce.mjs", "bak", "figur:f"], { env: { ...process.env, BAHCE_KOK: kok, BAHCE_CHROMIUM: "false" }, encoding: "utf8" });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /Could not take the picture/); assert.deepEqual(fs.readdirSync(`${kok}/veri/bakis`), []);
});

const ham = (yol, govde) => new Promise((c, x) => { const q = http.request({ port: M, path: yol, method: "POST", headers: { "x-bahce": "1" } }, (r) => { let v = ""; r.on("data", (b) => (v += b)); r.on("end", () => c({ kod: r.statusCode, v })); }); q.on("error", x); q.end(govde); });
test("tarif → atölye → aday → kabul; okur yalnız kabulden sonra görür", async () => {
  const t = (await i(M, "/api/tarif/ana")).j(); assert.match(t.metin, /Son yazılar/); assert.equal((await i(M, "/api/ajan/tarif:ana", { method: "POST" })).kod, 422);
  const y = await i(M, "/api/tarif/ana", { method: "PUT", b: { govde: t.metin.replace("## Son yazılar", "## Yeni taşlar"), temel: t.surum } }); assert.equal(y.kod, 200); assert.equal((await i(M, "/api/ajan/tarif:ana", { method: "POST" })).kod, 200); assert.match(fs.readFileSync(`${kok}/t3.in`, "utf8"), /compile\] home[\s\S]*Yeni taşlar/);
  assert.match(cli(["durum"]).stdout, /Recipes waiting to be compiled: home/); assert.match(cli(["atolye", "ana"]).stdout, /\+ ## Yeni taşlar/); const f = `${kok}/veri/atolye/kod/ana/sayfa.html`; fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("Son yazılar", "Yeni taşlar"));
  assert.equal(cli(["denet", "ana"]).status, 0, cli(["denet", "ana"]).stderr); const a = cli(["aday", "ana", "--ozet", "başlık değişti"]); assert.equal(a.status, 0, a.stderr); const [o] = (await i(M, "/api/adaylar")).j();
  assert.match((await i(O, "/")).v, /Son yazılar/); const g = await i(M, `/gor/${o.id}/night/`); assert.match(g.v, /Yeni taşlar/); assert.match(g.v, /<html data-kiyafet="night"/); assert.match(g.h["content-security-policy"], /sandbox allow-scripts;/); assert.match((await i(M, "/gor/canli/night/")).v, /Son yazılar/); assert.equal((await i(O, `/gor/${o.id}/night`)).kod, 404);
  assert.equal((await i(M, `/api/aday/${o.id}`, { method: "POST", b: { karar: "kabul" } })).kod, 200); assert.match((await i(O, "/")).v, /Yeni taşlar/); assert.equal((await i(M, "/api/tarif/ana/geri-al", { method: "POST" })).kod, 200); assert.match((await i(O, "/")).v, /Son yazılar/);
});
test("figür: yeni figür onaysız yerleşir, kullanılan figür aday ister, site rengini miras alır", async () => {
  const A = `${kok}/veri/atolye`, html = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>g</title><style>body{color:var(--metin);background:var(--yuzey)}b{color:var(--seri-1)}</style></head><body><b>1</b></body></html>';
  assert.equal(cli(["atolye", "figur:g"]).status, 0); yaziF(`${A}/figurler/g/index.html`, html); yaziF(`${A}/tarifler/figurler/g.md`, "# G\nBir sayı."); const r = cli(["aday", "figur:g", "--ozet", "ilk"]); assert.match(r.stdout, /in place/, r.stderr);
  let w = (await i(M, "/api/yazilar", { method: "POST", b: { baslik: "Figürlü" } })).j(); w = (await i(M, `/api/yazi/${w.slug}`, { method: "PUT", b: { meta: {}, govde: "![[figur:g|a]]", temel: w.surum } })).j(); assert.equal((await i(M, `/api/yazi/${w.slug}/yayinla`, { method: "POST" })).kod, 200);
  const s = await i(O, "/figur/g/"); assert.match(s.v, /--seri-1: #b0421f/); assert.match(s.h["content-security-policy"], /^sandbox allow-scripts;/); cli(["atolye", "figur:g"]); yaziF(`${A}/figurler/g/index.html`, html.replace("<b>1", "<b>2")); yaziF(`${A}/tarifler/figurler/g.md`, "# G\nİki sayısı."); assert.match(cli(["aday", "figur:g", "--ozet", "iki"]).stdout, /when the author accepts/); assert.match((await i(O, "/figur/g/")).v, /<b>1/);
});
test("medya: akışla yüklenir, konum silinir, tür denetlenir; HEIC çözücü ve taslak stili okura kapalı", async () => {
  const r = await ham("/api/medya?ad=Tatil%20Videosu.MP4&en=640&boy=360", Buffer.concat([Buffer.alloc(1048570, 7), Buffer.from("+41.0082+028.9784+012.3/"), Buffer.alloc(50, 9)])); assert.equal(r.kod, 200, r.v); const { ad } = JSON.parse(r.v); assert.match(ad, /^tatil-videosu-[0-9a-f]{8}-640x360\.mp4$/); const b = fs.readFileSync(`${kok}/icerik/medya/${ad}`, "latin1"); assert.ok(b.includes("+00.0000+000.0000+000.0/")); assert.equal(b.length, 1048570 + 24 + 50);
  assert.equal((await ham("/api/medya?ad=a.html", "x")).kod, 415); assert.equal((await ham("/api/medya?ad=a.png", "")).kod, 400); assert.equal((await i(O, "/varlik/heic.js")).kod, 404); yaziF(`${kok}/icerik/kod/yazilar/gizli/sayfa.css`, "a{}"); assert.equal((await i(O, "/kod/yazilar/gizli/sayfa.css")).kod, 404); assert.equal((await i(O, "/kod/site/site.css")).kod, 200); assert.equal((await i(O, "/kod/kilit.json")).kod, 404);
});
test("önizleme gerçek yazı şablonunu kullanır, notu göstermez", async () => { const r = await i(M, `/api/onizle/${z.slug}`, { method: "POST", b: { govde: "deneme %%sır%%", baslik: "B", kiyafet: "night" } }); assert.equal(r.kod, 200, r.v); assert.match(r.v, /class="e-content yazi"/); assert.ok(!r.v.includes("sır")); });
test("JSON beslemesi yayımlanmış yazıya bağ kurar", async () => {
  let w = (await i(M, "/api/yazilar", { method: "POST", b: { baslik: "Bağlı" } })).j(); w = (await i(M, `/api/yazi/${w.slug}`, { method: "PUT", b: { meta: {}, govde: `[[${z.slug}]] ve [[Hiç Yok]]`, temel: w.surum } })).j(); assert.equal((await i(M, `/api/yazi/${w.slug}/yayinla`, { method: "POST" })).kod, 200);
  const h = (await i(O, "/feed.json")).j().items.find((x) => x.url.endsWith("/bagli")).content_html; assert.match(h, new RegExp(`href="http://[^"]+/${z.slug}"`)); assert.match(h, /ekilmemis[^>]*>Hiç Yok/);
});
test("bozuk adres 400, kullanımdaki kapı anlaşılır hata verir", async () => {
  assert.equal((await i(M, "/%")).kod, 400); assert.equal((await i(O, "/%")).kod, 404);
  const r = spawnSync(process.execPath, ["dist/server.mjs"], { env: { ...process.env, BAHCE_KOK: fs.mkdtempSync(path.join(os.tmpdir(), "bahce-k-")), BAHCE_OKUR: O, BAHCE_MASA: M }, encoding: "utf8", timeout: 10000 }); assert.equal(r.status, 1); assert.match(r.stderr, /kapısı kullanımda/);
});
test("sunucu kipinde yalnız figüre bakılır", () => { const r = spawnSync(process.execPath, ["dist/bahce.mjs", "bak", "ana"], { env: { ...process.env, BAHCE_KOK: kok, BAHCE_KUMSUZ: "1", BAHCE_CHROMIUM: "false" }, encoding: "utf8" }); assert.match(r.stderr, /Page pictures are off/); });
