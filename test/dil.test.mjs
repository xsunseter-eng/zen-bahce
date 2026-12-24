import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import { spawn, spawnSync } from "node:child_process";
import tr from "../src/dil-tr.mjs"; import { dilSec, _, adi } from "../src/dil.mjs"; import { notlariBul, figurler } from "../src/metin.mjs"; import { grafik } from "../src/grafik.mjs"; import { isle } from "../src/isle.mjs"; import { hedefAdi, gorunen } from "../src/tasarim.mjs";

const kok = fs.mkdtempSync(path.join(os.tmpdir(), "bahce-en-")), O = 18891, M = 18893, env = { ...process.env, BAHCE_KOK: kok, BAHCE_OKUR: O, BAHCE_MASA: M, BAHCE_AJAN_KOMUT: JSON.stringify(["sh", "-c", `cat > ${kok}/mesaj`]) }; delete env.BAHCE_DIL; delete env.TZ;
spawnSync(process.execPath, ["araclar/ornek.mjs"], { env });
const s = spawn(process.execPath, ["dist/server.mjs"], { env, stdio: "ignore" }); after(() => s.kill());
const al = (port, yol, { method = "GET", b } = {}) => new Promise((c, x) => { const q = http.request({ port, path: yol, method, headers: { "x-bahce": "1" } }, (r) => { let v = ""; r.setEncoding("utf8").on("data", (d) => (v += d)); r.on("end", () => c({ kod: r.statusCode, v, j: () => JSON.parse(v) })); }); q.on("error", x); q.end(b && JSON.stringify(b)); });
const cli = (a, g = "") => spawnSync(process.execPath, ["dist/bahce.mjs", ...a], { env, input: g, encoding: "utf8" });
for (let k = 0; k < 50; k++) try { await al(M, "/saglik"); break; } catch { await new Promise((r) => setTimeout(r, 100)); }

/** Every _`…` in the source, as dictionary keys. */
function anahtarlar(s) {
  const o = [];
  for (const m of s.matchAll(/(?<![\w$*])_`/g)) {
    let i = m.index + 2, k = "", n = 0;
    while (s[i] !== "`") { if (s[i] === "\\") { k += s[i + 1] === "n" ? "\n" : s[i + 1]; i += 2; } else if (s.startsWith("${", i)) { let d = 1; i += 2; while (d) { if (s[i] === "{") d++; if (s[i] === "}") d--; i++; } k += `{${n++}}`; } else k += s[i++]; }
    o.push(k);
  }
  return o;
}
const kaynaklar = ["src", "web", "araclar"].flatMap((k) => fs.readdirSync(k).filter((f) => /\.m?js$/.test(f)).filter((f) => `${k}/${f}` !== "src/dil.mjs").map((f) => fs.readFileSync(path.join(k, f), "utf8")));
test("every interface sentence has a Turkish version, and none is left over", () => {
  const k = new Set([...kaynaklar.flatMap(anahtarlar), ...[...fs.readFileSync("web/yaz.html", "utf8").matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]), "Site", "Home page", "List pages", "Post page", "Not-found page"]);
  assert.ok(k.size > 150); assert.deepEqual([...k].filter((x) => !Object.hasOwn(tr, x)), []); assert.deepEqual(Object.keys(tr).filter((x) => !k.has(x)), []);
  const yer = (s) => [...s.matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join(); for (const [a, b] of Object.entries(tr)) assert.equal(yer(b), yer(a), a);
});
test("both languages: sentences, stored names, numbers", () => {
  dilSec("en"); assert.equal(_`Missing figure: ${"a"}`, "Missing figure: a"); assert.equal(adi("ağaç"), "tree"); assert.match(grafik("title: T\nbars: a 1234.5; b 2"), /1,234\.5/); assert.match(isle("[[yok]]"), /Not written yet/);
  dilSec("tr"); assert.equal(_`Missing figure: ${"a"}`, "Figür yok: a"); assert.equal(adi("ağaç"), "ağaç"); assert.match(grafik("title: T\nbars: a 1234.5; b 2"), /1\.234,5/); assert.match(isle("[[yok]]"), /Bu yazı henüz yok/); dilSec("en");
});
test("chart words, note types, figure links and targets work in English and Turkish", () => {
  const e = grafik('Title: T\nx: t 0..5\nLINE "a": 2x\npoints "b": 1 2; 3 4\nreference "r": 3'), t = grafik('Başlık: T\nx: t 0..5\nÇİZGİ "a": 2x\nnokta "b": 1 2; 3 4\nreferans "r": 3'); assert.equal(e, t); assert.match(e, /<svg/); assert.match(isle("```chart\nx: t 0..5\nline: x\n```"), /class="grafik"/);
  assert.deepEqual(notlariBul("%% chart: a %% %% LINK: b %% %% Question: c %% %% düzelt: d %% %% e %%").map((n) => n.tur), ["grafik", "bağla", "soru", "düzelt", "serbest"]);
  assert.deepEqual(figurler("![[figure:a-b]] ![[figur:c]]"), ["a-b", "c"]); assert.match(isle("![[figure:a-b|x]]"), /\/figur\/a-b\//);
  for (const [a, b] of [["home", "ana"], ["post:x", "yazi:x"], ["page:x", "sayfa:x"], ["figure:home", "figur:home"], ["site", "site"]]) { assert.equal(hedefAdi(a), b); assert.equal(gorunen(b), a); }
});

const TURKCE = /[ğışĞİŞ]/;
test("a new garden is English from the menu to the feed", async () => {
  for (const y of ["/", "/lessons", "/hobbies", "/notes", "/archive", "/tag/waves", "/series/fluids", "/how-a-wing-bends-air", "/three-brews-one-cup", "/feed.xml", "/feed.json"]) { const r = await al(O, y); assert.equal(r.kod, 200, y); assert.ok(!TURKCE.test(r.v.replace(/&quot;/g, "").replace(/taş\.svg/g, "")), `${y}: ${TURKCE.exec(r.v.replace(/taş\.svg/g, ""))?.input.slice(0, 0)}`); }
  const h = (await al(O, "/how-a-wing-bends-air")).v; assert.match(h, /<html lang="en"/); assert.match(h, /24 December 2026/); assert.match(h, />tree</); assert.match(h, /href="\/tag\/fluids"/); assert.match(h, /href="\/series\/fluids"/); assert.match((await al(O, "/feed.json")).v, /"language":"en"/);
  const y = await al(O, "/nowhere"); assert.equal(y.kod, 404); assert.match(y.v, /No stone here/); assert.equal((await al(O, "/figur/orrery/")).kod, 200); assert.equal((await al(O, "/etiket/waves")).kod, 200);
});
test("the desk is English, and so are its errors", async () => {
  const h = (await al(M, "/")).v; assert.match(h, /<html lang="en"/); assert.match(h, />Commands</); assert.ok(!h.includes("[["));
  assert.equal((await al(M, "/api/yazi/none")).j().hata, "No such post: none"); assert.deepEqual((await al(M, "/api/site")).j().bolumler.at(-1), { ad: "Archive", yol: "/archive" }); assert.equal((await al(M, "/api/tarifler")).j()[1].baslik, "Home page"); assert.equal((await al(M, "/api/kiyafetler")).j()[1].ad, "Night");
});
test("the agent works with English commands from request to proposal and candidate", async () => {
  assert.equal((await al(M, "/api/ajan/why-rockets-have-stages", { method: "POST" })).kod, 200); const m = fs.readFileSync(`${kok}/mesaj`, "utf8"); assert.match(m, /^\[garden · request\] why-rockets-have-stages — 3 open notes/); assert.match(m, /\(chart, line \d+\)/); assert.match(m, /\.\/bahce job why/);
  assert.match(cli(["status"]).stdout, /Garden language: English\. Open notes: 3/); const id = /## (\w+) \(question/.exec(cli(["job", "why-rockets-have-stages"]).stdout)[1];
  assert.match(cli(["propose", "why-rockets-have-stages", "--note", id, "--summary", "short", "--answer", "about 12 km/s"]).stdout, /^Proposal left/); assert.match(cli(["propose", "why-rockets-have-stages", "--json"], JSON.stringify({ old: "single stage", new: "one stage", summary: "s" })).stdout, /^Proposal left/);
  const w = cli(["workshop", "home"]); assert.match(w.stdout, /Workshop ready: home/); const A = `${kok}/veri/atolye`; for (const f of [`${A}/tarifler/ana.md`, `${A}/kod/ana/sayfa.html`]) fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("Recent posts", "New stones").replace('"Recent posts"', '"New stones"'));
  assert.equal(cli(["check", "home"]).stdout, "OK.\n"); assert.match(cli(["candidate", "home", "--summary", "renamed"]).stdout, /^Candidate left/); const a = (await al(M, "/api/adaylar")).j()[0]; assert.equal((await al(M, `/api/aday/${a.id}`, { method: "POST", b: { karar: "kabul" } })).kod, 200); assert.match((await al(O, "/")).v, /New stones/);
  assert.match(cli(["nope"]).stderr, /Commands: status/); assert.match(cli(["check", "nope"]).stderr, /Targets: site, home, list, post, missing/);
});
test("Turkish garden: BAHCE_DIL=tr on first start; a garden without the setting stays Turkish", () => {
  const k = fs.mkdtempSync(path.join(os.tmpdir(), "bahce-tr-")), e = { ...env, BAHCE_KOK: k, BAHCE_DIL: "tr" }; const r = spawnSync(process.execPath, ["araclar/ornek.mjs"], { env: e, encoding: "utf8" }); assert.match(r.stdout, /7 örnek yazı eklendi/); assert.ok(fs.existsSync(`${k}/icerik/yayin/kanat-havayi-nasil-buker.md`)); assert.match(fs.readFileSync(`${k}/icerik/tarifler/ana.md`, "utf8"), /^# Ana sayfa/); assert.match(fs.readFileSync(`${k}/icerik/kod/site/degiskenler.css`, "utf8"), /"Gece"/); assert.ok(fs.existsSync(`${k}/icerik/kod/ana/sayfa.js`));
  const f = `${k}/icerik/kod/site/site.json`, j = JSON.parse(fs.readFileSync(f, "utf8")); delete j.dil; fs.writeFileSync(f, JSON.stringify(j)); assert.match(spawnSync(process.execPath, ["dist/bahce.mjs", "status"], { env: { ...e, BAHCE_DIL: "en" }, encoding: "utf8" }).stdout, /Garden language: Turkish/);
});
test("npm run language: untouched starter pages switch, your own design stays", () => {
  const k = fs.mkdtempSync(path.join(os.tmpdir(), "bahce-dil-")), e = { ...env, BAHCE_KOK: k }, dil = (d) => spawnSync(process.execPath, ["araclar/dil.mjs", d], { env: e, encoding: "utf8" }), o = (f) => fs.readFileSync(`${k}/icerik/${f}`, "utf8");
  dil("en"); assert.match(o("kod/ana/sayfa.html"), /Recent posts/); assert.match(dil("tr").stdout, /artık Türkçe/); assert.match(o("kod/ana/sayfa.html"), /Son yazılar/); assert.match(o("tarifler/ana.md"), /^# Ana sayfa/); dil("en"); assert.match(o("kod/site/site.json"), /"\/lessons"/);
  fs.appendFileSync(`${k}/icerik/kod/site/site.css`, "\n.x{margin:0}"); assert.match(dil("tr").stdout, /site, home, list, post, missing/); assert.match(o("kod/site/site.json"), /"dil": "tr"[\s\S]*"\/lessons"/); assert.match(o("kod/ana/sayfa.html"), /Recent posts/); assert.match(o("kod/site/site.css"), /\.x\{margin:0\}/);
  assert.ok(!/WAITING|WARNING/.test(spawnSync(process.execPath, ["dist/bahce.mjs", "status"], { env: e, encoding: "utf8" }).stdout)); assert.equal(dil("xx").status, 1);
});
