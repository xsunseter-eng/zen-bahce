// Ajan bağlayıcıları. Masa, isteği seçili ajanın komutuna verir; ajan bu klasörde çalışır ve AGENTS.md'yi okur.
// Yeni bir araç eklemek için HAZIR'a bir satır yaz ya da .env içinde BAHCE_AJAN_KOMUT kullan.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Hata } from "./depo.mjs";
import { _ } from "./dil.mjs";

const YER = /\{(?:mesaj|message)\}/;
/** {message} ya da {mesaj} varsa ileti o değişkene konur, yoksa komutun standart girdisine yazılır. */
export const HAZIR = {
  claude: ["claude", "-p", "--permission-mode", "acceptEdits", "--allowedTools", "Bash(./bahce:*),Bash(node veri/atolye/:*)"],
  codex: ["codex", "exec", "--sandbox", "workspace-write", "--skip-git-repo-check", "-"],
  gemini: ["gemini", "--approval-mode", "auto_edit", "--skip-trust", "--policy", "ajanlar/gemini.toml", "-p", "{mesaj}"],
  opencode: ["opencode", "run", "{mesaj}"],
  cursor: ["cursor-agent", "-p", "{mesaj}"],
};

export function ajanKomutu(E) {
  if (E.BAHCE_AJAN_KOMUT) {
    let k; try { k = JSON.parse(E.BAHCE_AJAN_KOMUT); } catch { /* aşağıda söylenir */ }
    if (!Array.isArray(k) || !k.length || k.some((x) => typeof x !== "string")) throw new Hata(503, _`BAHCE_AJAN_KOMUT must be a JSON array: ["command","option","{message}"]`);
    return k;
  }
  if (!E.BAHCE_AJAN) throw new Hata(503, _`No agent is connected. Your notes are safe: open your agent in this folder and say “do the open notes”, or set BAHCE_AJAN in .env.`);
  return HAZIR[E.BAHCE_AJAN] ?? (() => { throw new Hata(503, _`Unknown agent: ${E.BAHCE_AJAN}. Available: ${Object.keys(HAZIR).join(", ")}, t3`); })();
}

let sira = Promise.resolve();
/** İletiler sırayla işlenir: iki ajan aynı atölyede çalışmaz. Komut hemen çökerse hata masaya döner, sonrası günlüğe yazılır. */
export function ajanaVer(kok, E, mesaj, { bekle = 1500, sure = 45 * 6e4 } = {}) {
  const [komut, ...arg] = ajanKomutu(E), girdi = !arg.some((a) => YER.test(a)), k = path.join(kok, "veri/ajan"), gunluk = path.join(k, "son.log");
  let bildir; const ilk = new Promise((ok, x) => { bildir = { ok, x }; }), bekleme = setTimeout(() => bildir.ok({ sirada: true }), bekle);
  sira = sira.then(() => new Promise((bitti) => {
    fs.mkdirSync(k, { recursive: true });
    const f = fs.openSync(gunluk, "w"), c = spawn(komut, arg.map((a) => a.replace(new RegExp(YER, "g"), () => mesaj)), { cwd: kok, env: { ...E, BAHCE_KOK: kok }, stdio: [girdi ? "pipe" : "ignore", f, f] });
    const s = setTimeout(() => c.kill(), sure);
    let bitmis = false; const son = (kod, m) => { if (bitmis) return; bitmis = true; clearTimeout(s); clearTimeout(bekleme); try { fs.closeSync(f); } catch { /* kapalı */ } if (kod) { console.error(`agent: ${m}`); bildir.x(new Hata(502, m)); } else bildir.ok({}); bitti(); };
    c.on("error", (e) => son(1, e.code === "ENOENT" ? _`Agent command not found: ${komut}` : _`Could not start the agent: ${e.message}`));
    c.on("close", (kod) => son(kod ?? 1, _`The agent failed (code ${kod}). Details: veri/ajan/son.log. Your notes are safe.`));
    if (girdi) { c.stdin.on("error", () => {}); c.stdin.end(mesaj); }
  }));
  return ilk;
}
