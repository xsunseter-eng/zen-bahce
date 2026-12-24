// Changes the garden's language. Usage: npm run language -- tr   (or en)
import path from "node:path";
import { depo } from "../src/depo.mjs";
import { gorunen, tasarim } from "../src/tasarim.mjs";
import { _ } from "../src/dil.mjs";

const kok = path.resolve(process.env.BAHCE_KOK || path.join(import.meta.dirname, "..")), T = tasarim(depo(kok)), T0 = path.join(import.meta.dirname, "../tohum");
try {
  T.tohumla(T0, process.argv[2]); const { kalan } = T.dilDegistir(T0, process.argv[2]);
  console.log(_`The garden's language is now English. Refresh the desk.`);
  if (kalan.length) console.log(_`You designed these yourself, so their text was left alone; ask your agent to translate them: ${kalan.map(gorunen).join(", ")}`);
} catch (e) { console.error(e.message); process.exitCode = 1; }
