import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
// @codemirror/view 6.44.4: DOMReader.isAtDocEnd bileşenden sonra ilerlemiyor, sonsuz döngüye giriyor. Kalıp kalmazsa derleme durur: düzelmiş mi diye bak, bu eklentiyi kaldır.
const cmOnar = { name: "cm-onar", setup(b) { b.onLoad({ filter: /@codemirror\/view\/dist\/index\.js$/ }, (a) => { const s = fs.readFileSync(a.path, "utf8"), k = "(widgets || (widgets = [])).push(tile);"; if (s.split(k).length !== 2) throw new Error("cm-onar: kalıp bulunamadı"); return { contents: s.replace(k, `${k}\n            cur = next;`), loader: "js" }; }); } };
const V = "dist/varlik", N = "node_modules";
fs.rmSync("dist", { recursive: true, force: true }); fs.mkdirSync(V, { recursive: true });
let css = "";
for (const [p, ad, d, s] of [["source-serif-4", "Source Serif 4 Variable", "opsz", "200 900"], ["schibsted-grotesk", "Schibsted Grotesk Variable", "wght", "400 900"]])
  for (const stil of ["normal", "italic"]) for (const [alt, r] of [["latin", "U+0000-00FF,U+0131,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212"], ["latin-ext", "U+0100-0130,U+0132-02BA,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0"]]) {
    const f = `${p}-${alt}-${d}-${stil}.woff2`; fs.copyFileSync(`${N}/@fontsource-variable/${p}/files/${f}`, `${V}/${f}`);
    css += `@font-face{font-family:"${ad}";font-style:${stil};font-weight:${s};font-display:swap;src:url(./${f}) format("woff2");unicode-range:${r}}\n`;
  }
fs.writeFileSync(`${V}/yazi-tipi.css`, css);
fs.writeFileSync(`${V}/katex.css`, fs.readFileSync(`${N}/katex/dist/katex.min.css`, "utf8").replace(/url\(fonts\//g, "url(").replace(/,url\([^)]*\) format\("(woff|truetype)"\)/g, ""));
for (const f of fs.readdirSync(`${N}/katex/dist/fonts`)) if (f.endsWith(".woff2")) fs.copyFileSync(`${N}/katex/dist/fonts/${f}`, `${V}/${f}`);
for (const f of ["yaz.html", "yaz.css", "cekirdek.css", "taş.svg"]) fs.copyFileSync(`web/${f}`, path.join(V, f));
fs.cpSync("tohum", "dist/tohum", { recursive: true });
await Promise.all([
  build({ entryPoints: ["web/cekirdek.js", "web/heic.js"], bundle: true, minify: true, format: "iife", target: "es2022", outdir: V, external: ["fs", "path", "crypto"] }),
  build({ entryPoints: ["web/yaz.js"], plugins: [cmOnar], bundle: true, minify: true, format: "iife", target: "es2022", outfile: `${V}/yaz.js` }),
  build({ entryPoints: ["src/server.mjs", "src/bahce.mjs"], bundle: true, platform: "node", target: "node22", format: "esm", outdir: "dist", outExtension: { ".js": ".mjs" }, banner: { js: 'import{createRequire as __c}from"node:module";const require=__c(import.meta.url);' } })]);
console.log(fs.readdirSync("dist").join(" "), `yaz.js ${(fs.statSync(`${V}/yaz.js`).size / 1024) | 0} KB`);
