import { writeFileSync } from "node:fs";
import * as k from "../../../../.claude/skills/anatomy/kit/iso-kit.mjs";
import { kitScript } from "../../../../.claude/skills/anatomy/scripts/inline-kit.mjs";
const W = 720, H = 430, PL = { x: -118, y: -118, w: 236, d: 236, r: 14 }, T = 104, Z = 10;
const G = [{ ad: "Merkür", r: 34, yil: .241, b: 3.6, z: 33, faz: .4 }, { ad: "Venüs", r: 54, yil: .615, b: 5.6, z: 27, faz: 2.3 }, { ad: "Dünya", r: 75, yil: 1, b: 6, z: 21, faz: 4.1, renk: "mavi" }, { ad: "Mars", r: 95, yil: 1.881, b: 4.6, z: 15, faz: 5.5, renk: "kirmizi" }], BALL = 48;
const P = k.fitProjection([...k.boxCorners(PL, -14, 0), [0, 0, 66]], W, H, { pad: 22 });
const S = k.solidSvg, L = k.lineSvg, D = k.dotsSvg, at = (p) => k.iso(p, P);
const o = [`<path class="iso-halo" d="${k.haloOf(PL, -14, 14, P)}"/>`];
for (const [x, y] of k.corners(PL, 20)) o.push(S(k.cylinder(x, y, 8, -18, 6, P, 28), { tone: "mid" }));
o.push(S(k.slabOf(PL, -12, 12, P, 8, 1.8), { tone: "mid" }), L(k.planOutline(k.insetPlan(PL, 5), 0, P), { tone: "faint" }));
const v = k.corners(PL, 13); o.push(L(v.map(([x, y]) => k.ring(x, y, 4, 0, P, 20) + k.lineOnTop([x - 2.4, y - 2.4], [x + 2.4, y + 2.4], 0, P)).join(""), { tone: "mid" }));
o.push(S(k.cylinder(0, 0, T + 4, 0, 4, P, 96, .8), { tone: "mid" }), S(k.cylinder(0, 0, T, 4, Z - 4, P, 96, 1), { tone: "hi", crease: "lo" }));
const t = k.radialTicks(0, 0, T - 2, 72, 6, Z, [2.4, 5.5], P); o.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
for (const g of G) o.push(L(k.ring(0, 0, g.r, Z, P, 96), { tone: "lo", dashed: true }));
const et = { x: 52, y: 107, w: 46, d: 8, r: 1.5 }; o.push(S(k.slabOf(et, 0, 1, P, 3), { tone: "lo", crease: "none" }), k.faceTextSvg(k.topMatrix([75, 113], 1, P, "x"), "GÜNEŞ DÜZENEĞİ", { size: 4, tone: "hi", anchor: "middle" }));
const kn = [-102, 78]; o.push(S(k.cylinder(kn[0], kn[1], 9, 0, 3, P, 32), { tone: "mid" }), S(k.cylinder(kn[0], kn[1], 7, 3, 9, P, 32, .8), { tone: "hi" }), L(k.knurl(kn[0], kn[1], 7, 4, 11, 40, P), { tone: "lo" }), L(k.lineOnTop([kn[0], kn[1]], [kn[0] + 6, kn[1]], 12, P), { tone: "hi" }));
const svg = k.figureSvg({ width: W, height: H, label: "Dört gezegenin kollarla Güneş çevresinde döndüğü masa üstü düzenek", body: [...o, '<g id="canli"></g>'] });
const live = `
const P=${JSON.stringify(P)},G=${JSON.stringify(G)},Z=${Z},BALL=${BALL},S=solidSvg,g=document.getElementById("canli"),gun=document.getElementById("gun"),dug=document.getElementById("oynat"),oku=document.querySelector("[data-readout]"),az=matchMedia("(prefers-reduced-motion: reduce)");
const kure=(p,r,renk)=>{const [x,y]=iso(p,P),R=r*P.scale;return '<circle class="kure '+(renk||"")+'" cx="'+x+'" cy="'+y+'" r="'+R+'"/><ellipse class="isik" cx="'+(x-R*.32)+'" cy="'+(y-R*.38)+'" rx="'+R*.34+'" ry="'+R*.24+'"/>'};
function ciz(){const n=+gun.value,q=[];
for(const e of G){const a=e.faz-n/365.25/e.yil*Math.PI*2,c=Math.cos(a),s=Math.sin(a),w=2.1,u=e.r+3.5,pl=[];for(const [r,y] of [[4,-w],[u-1,-w],[u,-w+1],[u,w-1],[u-1,w],[4,w]])pl.push([c*r-s*y,s*r+c*y]);
const x=c*e.r,y=s*e.r;q.push([depthOf([c*e.r*.5,s*e.r*.5,0],P),S(extrude(pl,e.z,2.6,P),{tone:"mid"})]);
q.push([depthOf([x,y,0],P)+.5,S(cylinder(x,y,2.6,e.z+2.6,2.4,P,18),{tone:"mid"})+S(cylinder(x,y,1.1,e.z+5,BALL-e.z-5-e.b*.8,P,12),{tone:"mid",crease:"none"})+kure([x,y,BALL],e.b,e.renk)+(e.ad==="Dünya"?ay(x,y,n):"")])}
q.push([depthOf([0,0,0],P),S(cylinder(0,0,9,Z,4,P,36),{tone:"mid"})+G.slice().reverse().map(e=>S(cylinder(0,0,5.2,e.z-.6,3.8,P,28,.4),{tone:"mid"})).join("")+S(cylinder(0,0,2,37,6,P,18),{tone:"mid"})+kure([0,0,52],12.5,"gunes")]);
q.sort((a,b)=>a[0]-b[0]);g.innerHTML=q.map(x=>x[1]).join("");
const f=(y)=>(n/365.25/y).toLocaleString("tr",{minimumFractionDigits:2,maximumFractionDigits:2});oku.textContent="gün "+Math.round(n)+" · Merkür "+f(.241)+" · Dünya "+f(1)+" · Mars "+f(1.881)+" tur"}
function ay(x,y,n){const a=-n/27.3*Math.PI*2;return kure([x+Math.cos(a)*10,y+Math.sin(a)*10,BALL+1],1.7,"")}
let son=0,ac=false;const don=t=>{if(!ac)return;gun.value=(+gun.value+(son?Math.min(50,t-son):0)*.03)%730;son=t;ciz();requestAnimationFrame(don)};
dug.onclick=()=>{ac=!ac;dug.textContent=ac?"Durdur":"Çalıştır";son=0;if(ac)requestAnimationFrame(don)};gun.oninput=ciz;ciz();if(!az.matches&&!location.hash)dug.click();`;
const body = k.plateHtml({ fig: "", title: "Güneş düzeneği", hint: "", readout: "", body: `<div class="iso-stage">${svg}</div>` });
const css = `<style>.iso-plate.iso-plate.iso-plate{padding:34px 14px 40px}.kure{fill:var(--anatomy-top);stroke:var(--anatomy-hi);stroke-width:1px}.kure.mavi{fill:var(--seri-2)}.kure.kirmizi{fill:var(--seri-1)}.kure.gunes{fill:var(--seri-3)}.isik{fill:var(--yuzey);opacity:.55}.denet{display:flex;gap:1rem;align-items:center;padding:.4rem 20px 18px;background:var(--yuzey);color:var(--metin)}.denet label{flex:1;display:flex;gap:.8rem;align-items:center}.denet input{flex:1;min-width:0}.iso-plate-corner[data-corner="readout"]{white-space:nowrap}</style>`;
writeFileSync(new URL("index.html", import.meta.url), k.pageHtml({ title: "Güneş düzeneği", theme: "light", body: css + body + '<div class="denet"><label>Gün <input id="gun" type="range" min="0" max="730" step="0.1" value="60"></label><button id="oynat">Çalıştır</button></div>', script: kitScript() + live }).replace('lang="en"', 'lang="tr"'));
