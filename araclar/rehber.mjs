// Resimli rehberin düzeni (yatay A4). araclar/pdf.mjs çağırır; sayfalar rehber-en.mjs ve rehber-tr.mjs içindedir.
import en from "./rehber-en.mjs";
import tr from "./rehber-tr.mjs";

export function rehber({ gorsel: GORSEL, yazi, dil }) {
const g=(n,h,o='')=>`<img src="${GORSEL}/${n}.jpg" style="${h?`height:${h}mm;`:''}${o}">`;
const fig=(n,h,a,o='')=>`<figure>${g(n,h,o)}${a?`<figcaption>${a}</figcaption>`:''}</figure>`;
const s=(b,ic,sinif='')=>`<section class="${sinif}"><h2>${b}</h2>${ic}</section>`;
const iki=(a,b,o='1fr 1fr')=>`<div class="iki" style="grid-template-columns:${o}">${[a,b].map(x=>`<div>${x}</div>`).join('')}</div>`;
const tus=(l)=>`<table class="tus">${l.map(([a,b])=>`<tr><td>${a.split('|').map(x=>`<kbd>${x}</kbd>`).join(' ')}</td><td>${b}</td></tr>`).join('')}</table>`;
const kod=(t)=>`<pre>${t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>`;
const stil=(id,ad,yil,p,cumle)=>s(ad,`<p class="giris">${p}</p><div class="stil">${g('u-'+id+'-ana',0)}${g('u-'+id+'-yazi',0)}${g('k-'+id+'-tel',0)}</div><p class="tarif"><b>${dil==='tr'?'Tarifteki cümle':'In the recipe'}:</b> ${cumle}</p>`);
const S1=(dil==='tr'?tr:en)({g,fig,s,iki,tus,kod,stil});
return `<!doctype html><html lang="${dil}"><head><meta charset="utf-8"><title>Zen Bahçe: ${dil==="tr"?"resimli rehber":"illustrated guide"}</title><link rel="stylesheet" href="${yazi}"><style>
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;color:#20292b;font:12pt/1.5 "Source Serif 4 Variable",serif;counter-reset:s;-webkit-print-color-adjust:exact;print-color-adjust:exact}
section{width:297mm;height:210mm;padding:13mm 16mm 14mm;background:#f3f4f1;break-after:page;position:relative;overflow:hidden;counter-increment:s}section:last-child{break-after:auto}section:not(.kapak)::after{content:counter(s);position:absolute;right:16mm;bottom:6.5mm;font:9.5pt "Schibsted Grotesk Variable";color:#4a5759}
h1,h2,h3,th,figcaption,kbd,.tus{font-family:"Schibsted Grotesk Variable",sans-serif}h2{font-size:23pt;line-height:1.15;letter-spacing:-.015em;margin:0 0 5mm}h3{font-size:13pt;margin:0 0 2mm}h3:not(:first-child){margin-top:6mm}p{margin:0 0 3mm}.giris{font-size:13pt;max-width:215mm}
.iki{display:grid;gap:9mm;align-items:start}div.iki:not([style]){grid-template-columns:1fr 1fr}img{display:block;border-radius:1mm;max-width:100%}figure{margin:0 0 3mm;min-width:0}figcaption{font-size:9.5pt;color:#4a5759;margin-top:1.5mm;line-height:1.35}
.uc{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin-bottom:4mm}.uc.iki2{grid-template-columns:1fr 1fr}.uc img{width:100%;object-fit:cover;object-position:top}
.bol{padding-left:5mm;margin:0 0 3mm}.bol li{margin-bottom:2.2mm}code,pre{font:9.3pt/1.5 "JetBrains Mono","JetBrainsMono NF",monospace}code{background:#e4e7e0;padding:.2mm 1mm;border-radius:.6mm}pre{background:#e4e7e0;padding:3mm 4mm;border-radius:1mm;margin:0 0 4mm;white-space:pre-wrap}
table{border-collapse:collapse;width:100%;font-size:11.2pt;margin:0 0 4mm}th{text-align:left;font-size:9.8pt}td,th{border-bottom:.25mm solid #c6ccc4;padding:1.5mm 3mm 1.5mm 0;vertical-align:top;line-height:1.4}.tus td:first-child{white-space:nowrap;width:1%;padding-right:5mm}kbd{font-size:9pt;font-weight:600;border:.25mm solid #9ba49b;border-radius:.9mm;padding:.2mm 1.4mm;background:#fff}
.akis{list-style:none;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:5mm;margin:6mm 0 9mm}.akis li{border-top:1mm solid #3f6425;padding-top:2.5mm;font-size:10.6pt;line-height:1.42}.akis b{display:block;font:650 13pt "Schibsted Grotesk Variable";margin-bottom:1mm}.kutu{background:#e4e7e0;padding:4mm 5mm;border-radius:1mm;margin-top:7mm;font-size:10.6pt}
.kapak{padding:0;background:#dfe1dc}.kapak img{width:297mm;height:auto;border-radius:0;margin-top:-24mm}.kapak div{position:absolute;inset:auto 0 0;background:#20292b;color:#eceeea;padding:12mm 16mm 13mm}.kapak h1{font-size:44pt;line-height:1;margin:0 0 4mm;letter-spacing:-.02em}.kapak p{font-size:15pt;max-width:190mm;margin:0}.kapak .kucuk{font-size:11pt;margin-top:3mm;color:#bcc4bd}
.stil{display:grid;grid-template-columns:1fr 1fr 48.5mm;gap:5mm;align-items:start;margin:2mm 0 5mm}.stil img{width:100%}.tarif{background:#e4e7e0;border-radius:1mm;padding:3mm 5mm;max-width:none}
.sekiz{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm 5mm;margin-bottom:4mm}.alti{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm 6mm;margin-bottom:3mm}.alti img{width:100%;height:auto}.cift{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:4mm}.cift.ust{align-items:start;margin-top:0}.cift.ust img{max-height:155mm;object-fit:cover;object-position:top}.kirp{overflow:hidden;border-radius:1mm}.kirp img{max-width:none}
.tel{display:flex;justify-content:space-between;margin-bottom:4mm}.tel img{border-radius:3mm}.genis td{width:50%}
</style></head><body>${S1.join('\n')}</body></html>`;
}
