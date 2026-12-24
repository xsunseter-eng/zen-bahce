import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { depo } from "../src/depo.mjs";
const kok = fs.mkdtempSync(path.join(os.tmpdir(), "bahce-d-")), env = { ...process.env, BAHCE_KOK: kok, BAHCE_DIL: "en" }; after(() => fs.rmSync(kok, { recursive: true, force: true }));
const cikti = path.join(kok, "site"), disa = (...a) => spawnSync(process.execPath, ["araclar/disa-aktar.mjs", ...a], { env, encoding: "utf8" }), oku = (f) => fs.readFileSync(path.join(cikti, f), "utf8");
spawnSync(process.execPath, ["araclar/ornek.mjs"], { env });
const d = depo(kok); let z = d.yeni("Odd Tags"); z = d.kaydet(z.slug, { meta: { etiketler: "c#, çay" }, govde: "a [look](/?look=night#x), [gone](/not-here), `href=\"/x\"`\n\n%%! privatenote %%", temel: z.surum }); d.yayinla(z.slug);
fs.appendFileSync(path.join(kok, "icerik/kod/ana/sayfa.html"), "\n{{{veri}}}\n"); // a home page that draws from the data
const tum = (k) => fs.readdirSync(k, { recursive: true }).map((f) => path.join(k, f)).filter((f) => fs.statSync(f).isFile());

test("export: plain files under a base path, every local link resolves", () => {
  const r = disa("--url", "https://ex.example/blog/"); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Links that lead nowhere:\n {2}\/not-here {2}← {2}\/odd-tags/);
  for (const f of ["index.html", "404.html", "archive/index.html", "tag/c#/index.html", "tag/çay/index.html", "figur/orrery/index.html", "feed.xml", ".nojekyll"]) assert.ok(fs.existsSync(path.join(cikti, f)), f);
  let n = 0; for (const f of tum(cikti).filter((x) => x.endsWith(".html"))) for (const m of fs.readFileSync(f, "utf8").matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    if (m[1] === "/not-here" || m[1] === "/blog/not-here") continue; n++; assert.ok(m[1].startsWith("/blog/"), `${f}: ${m[1]}`);
    const p = path.join(cikti, decodeURIComponent(m[1].slice(6).replace(/[?#].*$/, ""))); assert.ok(fs.existsSync(m[1].replace(/[?#].*$/, "").endsWith("/") ? path.join(p, "index.html") : p), `${f}: ${m[1]}`);
  }
  assert.ok(n > 300); assert.match(oku("odd-tags/index.html"), /href="\/blog\/\?look=night#x"/); assert.match(oku("index.html"), /"url":"\/blog\/odd-tags\/"/);
  assert.match(oku("feed.xml"), /<id>https:\/\/ex\.example\/blog\/odd-tags<\/id>/); assert.match(oku("figur/orrery/index.html"), /Content-Security-Policy" content="default-src 'none'/);
});
test("export: no draft, note, desk file or private address gets out", () => {
  const h = tum(cikti); assert.ok(!h.some((f) => /yaz\.(js|css|html)$|heic|rockets|t3_config/.test(f)));
  for (const f of h.filter((x) => /\.(html|xml|json|css|js)$/.test(x))) assert.ok(!/privatenote|Why Rockets Have|127\.0\.0\.1/.test(fs.readFileSync(f, "utf8")), f);
});
test("export: runs again over its own folder, never over someone else's", () => {
  fs.writeFileSync(path.join(cikti, "stale.html"), "x"); assert.equal(disa("--url", "https://ex.example").status, 0); assert.ok(!fs.existsSync(path.join(cikti, "stale.html"))); assert.match(oku("index.html"), /href="\/archive\/"/);
  const b = path.join(kok, "mine"); fs.mkdirSync(b); fs.writeFileSync(path.join(b, "a.txt"), "keep"); const r = disa("--out", b); assert.equal(r.status, 1); assert.match(r.stderr, /is not empty/); assert.equal(fs.readFileSync(path.join(b, "a.txt"), "utf8"), "keep"); assert.equal(disa("--url", "ex.example").status, 1);
});
