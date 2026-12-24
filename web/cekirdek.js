import { ipucuKur } from "./ipucu.js";
// Kıyafet seçimi, figürlere kıyafet iletme, figür yüksekliği. Sayfa tasarımından bağımsız.
const k = document.documentElement, L = JSON.parse(document.currentScript.dataset.kiyafetler), sabit = k.hasAttribute("data-kiyafet");
const oku = () => { try { return localStorage.getItem("kiyafet"); } catch { return null; } }, sec = () => { const s = L.some((x) => x.id === istenen) ? istenen : oku(); return L.some((x) => x.id === s) ? s : (matchMedia("(prefers-color-scheme: dark)").matches && L.find((x) => x.koyu)?.id) || "varsayilan"; };
// ?look=night: bağlantıyla kıyafet seçer ve hatırlar.
const istenen = new URLSearchParams(location.search).get("look"); if (!sabit && L.some((x) => x.id === istenen)) try { localStorage.setItem("kiyafet", istenen); } catch { /* özel pencere */ }
if (!sabit) k.dataset.kiyafet = sec();
const yolla = (w) => w?.postMessage({ kiyafet: k.dataset.kiyafet }, "*"), hepsi = () => document.querySelectorAll(".figur iframe").forEach((f) => yolla(f.contentWindow));
addEventListener("message", (e) => { if (!e.data?.figur) return; const f = [...document.querySelectorAll(".figur iframe")].find((x) => x.contentWindow === e.source); if (!f) return; yolla(e.source); if (e.data.boy > 60) f.style.height = `${Math.min(2400, Math.ceil(e.data.boy))}px`; });
addEventListener("DOMContentLoaded", () => {
  ipucuKur(document.body);
  for (const s of document.querySelectorAll("[data-kiyafet-sec]")) { s.replaceChildren(...L.map((x) => new Option(x.ad, x.id))); s.value = k.dataset.kiyafet; s.onchange = () => { k.dataset.kiyafet = s.value; try { localStorage.setItem("kiyafet", s.value); } catch { /* özel pencere */ } hepsi(); dispatchEvent(new Event("kiyafet")); }; }
});
