// Tests your connected agent: sends a request that changes nothing and shows the answer. Usage: npm run agent
import { spawnSync } from "node:child_process";
import path from "node:path";
import { ajanKomutu, HAZIR } from "../src/ajan.mjs";

const kok = path.join(import.meta.dirname, ".."), mesaj = "This is a connection test. Run only `./bahce status`, sum up its output in one sentence and stop. Do not change any file.";
try {
  if (process.env.BAHCE_AJAN === "t3") throw new Error("T3 chats are not tested here; press Ctrl+Enter on a note at the desk.");
  const [komut, ...arg] = ajanKomutu(process.env), girdi = !arg.some((a) => a.includes("{mesaj}"));
  console.log(`Running: ${[komut, ...arg].join(" ")}\n`);
  const r = spawnSync(komut, arg.map((a) => a.replaceAll("{mesaj}", () => mesaj)), { cwd: kok, input: girdi ? mesaj : undefined, stdio: [girdi ? "pipe" : "ignore", "inherit", "inherit"], timeout: 3e5 });
  if (r.error) throw new Error(r.error.code === "ENOENT" ? `Command not found: ${komut}` : r.error.message);
  console.log(r.status ? `\nThe agent ended with code ${r.status}: open it on its own and sign in first.` : "\nThe agent is connected."); process.exitCode = r.status ?? 1;
} catch (e) { console.error(e.message, `\nBuilt-in agents: ${Object.keys(HAZIR).join(", ")}`); process.exitCode = 1; }
