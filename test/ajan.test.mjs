import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { ajanaVer, ajanKomutu, HAZIR } from "../src/ajan.mjs";
const kok = () => fs.mkdtempSync(path.join(os.tmpdir(), "bahce-a-"));
const bekle = async (f) => { for (let i = 0; i < 60 && !fs.existsSync(f); i++) await new Promise((r) => setTimeout(r, 50)); return fs.readFileSync(f, "utf8"); };
test("her hazır ajan iletiyi bozmadan, bahçenin kökünde alır", async () => {
  const mesaj = 'Satır 1\n"tırnak" $HOME `komut` %% not %% $& ğüşıöç';
  for (const [ad, [komut]] of Object.entries(HAZIR)) {
    const k = kok(); fs.writeFileSync(`${k}/${komut}`, `#!${process.execPath}\nconst fs=require("fs");const a=process.argv.slice(2);let g="";try{g=fs.readFileSync(0,"utf8")}catch{}\nfs.writeFileSync("al.tmp",JSON.stringify({a,g,d:process.cwd()}));fs.renameSync("al.tmp","al.json")`, { mode: 0o755 });
    await ajanaVer(k, { PATH: k, BAHCE_AJAN: ad }, mesaj);
    const { a, g, d } = JSON.parse(await bekle(`${k}/al.json`)); assert.ok(g === mesaj || a.includes(mesaj), ad); assert.ok(!a.includes("{mesaj}"), ad); assert.equal(d, fs.realpathSync(k), ad);
  }
});
test("ayarsız, bilinmeyen, eksik ve çöken ajan anlaşılır hata verir; özel komut çalışır", async () => {
  assert.throws(() => ajanKomutu({}), /No agent is connected/); assert.throws(() => ajanKomutu({ BAHCE_AJAN: "x" }), /Unknown agent/); assert.throws(() => ajanKomutu({ BAHCE_AJAN_KOMUT: "ls" }), /JSON/);
  await assert.rejects(ajanaVer(kok(), { PATH: "", BAHCE_AJAN: "codex" }, "m"), /not found: codex/);
  await assert.rejects(ajanaVer(kok(), { ...process.env, BAHCE_AJAN_KOMUT: '["sh","-c","exit 3"]' }, "m"), /code 3/);
  const k = kok(); await ajanaVer(k, { ...process.env, BAHCE_AJAN_KOMUT: '["sh","-c","cat > g.txt"]' }, "selam"); assert.equal(fs.readFileSync(`${k}/g.txt`, "utf8"), "selam");
});
test("ikinci ileti birincinin bitmesini bekler", async () => {
  const k = kok(), E = { ...process.env, BAHCE_AJAN_KOMUT: '["sh","-c","cat >> s.txt; sleep 0.3; echo . >> s.txt"]' };
  await Promise.all([ajanaVer(k, E, "a"), ajanaVer(k, E, "b")]); assert.equal(fs.readFileSync(`${k}/s.txt`, "utf8"), "a.\nb.\n");
});
