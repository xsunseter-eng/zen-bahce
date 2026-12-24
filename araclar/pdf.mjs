// Builds belgeler/pdf/ (English) and belgeler/pdf/tr/: an illustrated guide and two booklets from the Markdown documents. Needs Chromium.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import MarkdownIt from "markdown-it";
import { rehber } from "./rehber.mjs";

const K = path.join(import.meta.dirname, ".."), C = path.join(K, "belgeler/pdf"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bahce-pdf-"));
const url = (f) => pathToFileURL(path.join(K, f)).href, md = new MarkdownIt({ html: true });
if (!fs.existsSync(path.join(K, "dist/varlik/yazi-tipi.css"))) { console.error("First: npm run build"); process.exit(1); }
const slug = (s) => s.toLocaleLowerCase("tr").replace(/[^\p{L}\d\s-]/gu, "").trim().replace(/\s+/g, "-");
const DEPO = "https://github.com/xsunseter-eng/zen-bahce/blob/main/";

function kitap({ ad, alt, dosyalar, dil = "en" }) {
  const govde = dosyalar.map((f) => {
    const y = path.dirname(f), t = md.parse(fs.readFileSync(path.join(K, f), "utf8"), {});
    for (const [i, x] of t.entries()) {
      if (x.type === "heading_open") x.attrSet("id", slug(t[i + 1].content));
      for (const c of x.children ?? []) for (const a of ["src", "href"]) { const v = c.attrGet(a); if (v && !/^(https?:|#|data:)/.test(v)) c.attrSet(a, (a === "src" ? url(path.join(y, v)) : DEPO + path.join(y, v))); }
    }
    return `<article>${md.renderer.render(t, md.options, {})}</article>`;
  }).join("");
  return `<!doctype html><html lang="${dil}"><head><meta charset="utf-8"><title>${ad}</title><link rel="stylesheet" href="${url("dist/varlik/yazi-tipi.css")}"><style>
@page{size:A4;margin:19mm 18mm 18mm;@bottom-right{content:counter(page);font:9pt "Schibsted Grotesk Variable";color:#4a5759}}@page:first{margin:0;@bottom-right{content:none}}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;color:#20292b;font:10.8pt/1.5 "Source Serif 4 Variable",serif}
.kapak{height:297mm;background:#dfe1dc;display:flex;flex-direction:column;break-after:page;overflow:hidden}.kapak img{width:100%;height:92mm;object-fit:cover;object-position:top;margin:0}.kapak div{flex:1;background:#20292b;color:#eceeea;padding:20mm 18mm}.kapak h1{font-size:34pt;line-height:1.08;margin:0 0 5mm;border:0}.kapak p{font-size:14pt;margin:0}
h1,h2,h3,th{font-family:"Schibsted Grotesk Variable",sans-serif;line-height:1.2;break-after:avoid;text-wrap:balance}h1{font-size:23pt;margin:0 0 5mm}h2{font-size:15.5pt;margin:8mm 0 2.5mm}h3{font-size:12.5pt;margin:6mm 0 2mm}article+article{break-before:page}
p,ul,ol{margin:0 0 3mm;orphans:3;widows:3}ul,ol{padding-left:6mm}li{margin-bottom:1mm}a{color:#3f6425}hr{border:0;border-top:.3mm solid #bcc2bc;margin:7mm 0}
code,pre{font:8.6pt/1.5 "JetBrains Mono","JetBrainsMono NF",monospace}code{background:#e9ebe6;padding:.2mm .8mm;border-radius:.6mm;overflow-wrap:anywhere}pre{background:#e9ebe6;padding:3mm 4mm;border-radius:1mm;margin:0 0 4mm;white-space:pre-wrap;overflow-wrap:anywhere}pre code{padding:0;background:none}
table{border-collapse:collapse;width:100%;font-size:9.8pt;margin:0 0 4mm}th{text-align:left;font-size:9pt}td,th{border-bottom:.25mm solid #c6ccc4;padding:1.5mm 3mm 1.5mm 0;vertical-align:top}tr{break-inside:avoid}
blockquote{margin:0 0 4mm;padding:3mm 4mm;background:#eef0ec;border-radius:1mm}blockquote p:last-child{margin:0}img{display:block;max-width:100%;max-height:105mm;margin:2mm 0 4mm;border-radius:1mm}
</style></head><body><section class="kapak"><img src="${url(`belgeler/gorsel/${dil === "tr" ? "tr/" : ""}k-varsayilan-ana.jpg`)}" alt=""><div><h1>${ad}</h1><p>${alt}</p><p style="font-size:10.5pt;margin-top:8mm;color:#bcc4bd">github.com/xsunseter-eng/zen-bahce</p></div></section>${govde}</body></html>`;
}

const yazi = url("dist/varlik/yazi-tipi.css");
const is = [
  ["1-illustrated-guide", rehber({ gorsel: url("belgeler/gorsel"), yazi, dil: "en" })],
  ["2-installation-and-agents", kitap({ ad: "Installation and agents", alt: "Install Zen Bahçe, run it on a server, open it safely and connect your own agent.", dosyalar: ["belgeler/installation.md", "belgeler/agents.md", "SECURITY.md"] })],
  ["3-editing-and-kits", kitap({ ad: "Editing and drawing kits", alt: "Change everything with a sentence, connect your own drawing kit, and use ready-made prompts.", dosyalar: ["belgeler/editing.md", "KITS.md", "PROMPT.md"] })],
  ["tr/1-resimli-rehber", rehber({ gorsel: url("belgeler/gorsel/tr"), yazi, dil: "tr" })],
  ["tr/2-kurulum-ve-ajanlar", kitap({ dil: "tr", ad: "Kurulum ve ajanlar", alt: "Zen Bahçe'yi kurmak, sunucuda çalıştırmak, güvenle açmak ve kendi ajanını bağlamak.", dosyalar: ["belgeler/kurulum.md", "belgeler/ajanlar.md", "GUVENLIK.md"] })],
  ["tr/3-duzenleme-ve-takimlar", kitap({ dil: "tr", ad: "Düzenleme ve çizim takımları", alt: "Her şeyi cümleyle değiştirmek, kendi çizim takımını bağlamak ve hazır komutlar.", dosyalar: ["belgeler/duzenleme.md", "TAKIMLAR.md", "PROMPT.tr.md"] })],
];
fs.mkdirSync(path.join(C, "tr"), { recursive: true });
const bas = ([ad, html]) => new Promise((bitti) => {
  const n = path.basename(ad), h = path.join(tmp, `${n}.html`), p = path.join(C, `${ad}.pdf`); fs.writeFileSync(h, html); fs.rmSync(p, { force: true });
  const c = spawn(process.env.BAHCE_CHROMIUM || "chromium", ["--headless", `--user-data-dir=${path.join(tmp, n)}`, "--allow-file-access-from-files", "--no-pdf-header-footer", "--generate-pdf-document-outline", "--virtual-time-budget=8000", `--print-to-pdf=${p}`, pathToFileURL(h).href], { stdio: ["ignore", "ignore", "pipe"], timeout: 90000 });
  let hata = ""; c.stderr.on("data", (d) => (hata += d)); c.on("error", (e) => (hata = e.message));
  c.on("close", () => { if (fs.existsSync(p)) console.log(`${ad}.pdf ${(fs.statSync(p).size / 1e6).toFixed(1)} MB`); else { console.error(`${ad}: ${hata.slice(-400)}`); process.exitCode = 1; } bitti(); });
});
const sira = [...is]; await Promise.all([1, 2, 3].map(async () => { while (sira.length) await bas(sira.shift()); }));
fs.rmSync(tmp, { recursive: true, force: true });
