// Turns the list of links into a before/after window. Nothing is generated here: every page was made beforehand.
(() => {
const kok = document.querySelector(".deneme"), cerceve = kok?.querySelector(".cerceve");
if (!cerceve) return;
const [onceDugme, sonraDugme] = kok.querySelectorAll(".dugmeler a"), cumleler = [...kok.querySelectorAll(".cumle")];
const pencere = (sinif, ad) => { const f = document.createElement("iframe"); f.className = sinif; f.title = ad; cerceve.append(f); return f };
const eski = pencere("eski", cerceve.dataset.once), yeni = pencere("yeni", cerceve.dataset.sonra);
kok.classList.add("canli");

// The desktop page made smaller; on a narrow screen the phone page as it is
function boyla() {
  const w = cerceve.clientWidth, g = w < 560 ? w : 1200, s = w / g;
  for (const f of [eski, yeni]) Object.assign(f.style, { width: g + "px", height: cerceve.clientHeight / s + "px", transform: `scale(${s})` });
}
new ResizeObserver(boyla).observe(cerceve);

function giydir(f) {
  try {
    if (cerceve.clientWidth < 560) f.contentWindow.scrollTo({ top: f.contentDocument.querySelector(".bahce").offsetTop, behavior: "instant" });
    f.contentDocument.documentElement.dataset.kiyafet = document.documentElement.dataset.kiyafet; f.contentWindow.dispatchEvent(new Event("kiyafet")) } catch { /* another origin */ }
}
addEventListener("kiyafet", () => { giydir(eski); giydir(yeni) });
eski.addEventListener("load", () => giydir(eski));

function goster(sonra) {
  yeni.classList.toggle("acik", sonra);
  onceDugme.setAttribute("aria-pressed", String(!sonra));
  sonraDugme.setAttribute("aria-pressed", String(sonra));
}
let bekle;
yeni.addEventListener("load", () => { giydir(yeni); clearTimeout(bekle); bekle = setTimeout(goster, 600, true) });
function sec(a) {
  clearTimeout(bekle);
  goster(false);
  for (const c of cumleler) { c.closest("li").classList.toggle("secili", c === a); if (c === a) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current") }
  sonraDugme.href = a.href;
  const f = () => yeni.contentWindow.location.replace(a.href); // the back button leaves the page, not the window
  try { f() } catch { yeni.src = a.href }
}
const bizim = e => !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button);
for (const a of cumleler) a.addEventListener("click", e => { if (!bizim(e)) return; e.preventDefault(); sec(a); try { history.replaceState(null, "", "#" + a.dataset.id) } catch { /* preview */ } });
for (const d of [onceDugme, sonraDugme]) {
  d.setAttribute("role", "button");
  d.addEventListener("click", e => { if (bizim(e)) { e.preventDefault(); clearTimeout(bekle); goster(d === sonraDugme) } });
  d.addEventListener("keydown", e => { if (e.key === " ") { e.preventDefault(); d.click() } });
}
eski.src = onceDugme.href;
sec(cumleler.find(a => "#" + a.dataset.id === location.hash) ?? cumleler[0]);
})();
