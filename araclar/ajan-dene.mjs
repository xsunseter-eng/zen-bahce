// Bağladığın ajanı sınar: hiçbir şeyi değiştirmeyen bir istek gönderir ve cevabını gösterir. Kullanım: npm run ajan
import { spawnSync } from "node:child_process";
import path from "node:path";
import { ajanKomutu, HAZIR } from "../src/ajan.mjs";

const kok = path.join(import.meta.dirname, ".."), mesaj = "Bu bir bağlantı denemesi. Yalnız `./bahce durum` komutunu çalıştır, çıktısını tek cümleyle özetle ve bitir. Hiçbir dosyayı değiştirme.";
try {
  if (process.env.BAHCE_AJAN === "t3") throw new Error("T3 sohbeti buradan denenmez; masada bir nota Ctrl+Enter bas.");
  const [komut, ...arg] = ajanKomutu(process.env), girdi = !arg.some((a) => a.includes("{mesaj}"));
  console.log(`Çalışan: ${[komut, ...arg].join(" ")}\n`);
  const r = spawnSync(komut, arg.map((a) => a.replaceAll("{mesaj}", () => mesaj)), { cwd: kok, input: girdi ? mesaj : undefined, stdio: [girdi ? "pipe" : "ignore", "inherit", "inherit"], timeout: 3e5 });
  if (r.error) throw new Error(r.error.code === "ENOENT" ? `Komut bulunamadı: ${komut}` : r.error.message);
  console.log(r.status ? `\nAjan ${r.status} koduyla bitti: önce onu tek başına açıp oturum aç.` : "\nAjan bağlı."); process.exitCode = r.status ?? 1;
} catch (e) { console.error(e.message, `\nHazır ajanlar: ${Object.keys(HAZIR).join(", ")}`); process.exitCode = 1; }
