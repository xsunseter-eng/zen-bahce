// Başsız Chromium'u boru üstünden sürer: açık hata ayıklama kapısı yok, dış ağ kapalı.
import { spawn } from "node:child_process";
import fs from "node:fs";

const TUS = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27, Tab: 9, Home: 36, End: 35, PageUp: 33, PageDown: 34, Space: 32 };
const nokta = (s) => { const m = /^(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/.exec(s ?? ""); if (!m) throw new Error(`A point must be x,y: ${s ?? "(none)"}`); return { x: +m[1], y: +m[2] }; };

const ADIM = { click: "tıkla", hover: "üstüne", drag: "sürükle", key: "tuş", wait: "bekle", shot: "çek" };
/** "click 300,420; drag 100,500 300,500; key ArrowRight*5; hover 90,90; wait 800; shot" (Türkçe adları da geçerli) */
export function adimlar(s) {
  return String(s ?? "").split(";").map((x) => x.trim()).filter(Boolean).slice(0, 40).map((x) => {
    const [ne0, a, b] = x.split(/\s+/), ne = ADIM[ne0] ?? ne0;
    if (ne === "tıkla" || ne === "üstüne") return { ne, a: nokta(a) };
    if (ne === "sürükle") return { ne, a: nokta(a), b: nokta(b) };
    if (ne === "bekle") return { ne, ms: Math.min(6000, Math.max(0, Number(a) || 0)) };
    if (ne === "çek") return { ne };
    const t = ne === "tuş" && /^(\w+)(?:\*(\d+))?$/.exec(a ?? ""); if (t && (TUS[t[1]] || /^[a-z0-9]$/i.test(t[1]))) return { ne, tus: t[1], kez: Math.min(100, Number(t[2]) || 1) };
    throw new Error(`Unknown step: ${x}. Available: click x,y · hover x,y · drag x,y x,y · key Name*times · wait ms · shot`);
  });
}

export async function bakis({ chromium, kumsuz, profil, adres, en, boy, cerceve, yakin, adim = [], az, png }) {
  const c = spawn(chromium, ["--headless", ...(kumsuz ? ["--no-sandbox"] : []), "--remote-debugging-pipe", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "--disable-background-networking", "--no-first-run", "--disable-extensions", "--hide-scrollbars", "--mute-audio", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", `--user-data-dir=${profil}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"], detached: true });
  let hata = "", tampon = "", sira = 0; const bekleyen = new Map(), sorun = new Set(), cikti = [];
  const oldur = () => { try { process.kill(-c.pid, "SIGKILL"); } catch { /* kapanmış */ } };
  const coktu = new Promise((_, x) => { c.on("error", x); c.on("exit", () => x(new Error(`Chromium closed: ${hata.slice(-300)}`))); }); coktu.catch(() => {});
  c.stderr.on("data", (b) => { hata = (hata + b).slice(-2000); }); c.stdio[3].on("error", () => {});
  const de = (method, params = {}, sessionId) => Promise.race([coktu, new Promise((ok, x) => { const id = ++sira; bekleyen.set(id, [ok, x]); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0"); })]);
  const dinle = (m) => {
    if (m.id) { const b = bekleyen.get(m.id); bekleyen.delete(m.id); return m.error ? b?.[1](new Error(m.error.message)) : b?.[0](m.result); }
    if (m.method === "Target.attachedToTarget" && m.params.targetInfo.type === "iframe") { const s = m.params.sessionId; for (const y of ["Runtime.enable", "Log.enable"]) de(y, {}, s).catch(() => {}); if (az) de("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }, s).catch(() => {}); de("Runtime.runIfWaitingForDebugger", {}, s).catch(() => {}); }
    if (m.method === "Runtime.exceptionThrown") { const e = m.params.exceptionDetails; sorun.add(`${e.exception?.description?.split("\n")[0] ?? e.text} (line ${e.lineNumber + 1})`); }
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") sorun.add(m.params.entry.text.slice(0, 200));
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") sorun.add(m.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200));
  };
  c.stdio[4].setEncoding("utf8").on("data", (b) => { tampon += b; let i; while ((i = tampon.indexOf("\0")) >= 0) { const m = tampon.slice(0, i); tampon = tampon.slice(i + 1); dinle(JSON.parse(m)); } });
  const sure = setTimeout(oldur, 75000), dur = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    const { targetId } = await de("Target.createTarget", { url: "about:blank" }), { sessionId: S } = await de("Target.attachToTarget", { targetId, flatten: true });
    await de("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, S); await de("Page.enable", {}, S);
    const olcek = yakin ? Math.min(4, Math.max(1, Math.min(1400 / yakin.en, 1400 / yakin.boy))) : 1, js = async (expression) => (await de("Runtime.evaluate", { expression, returnByValue: true }, S)).result.value;
    const ekran = (width, height) => de("Emulation.setDeviceMetricsOverride", { width: Math.round(width), height: Math.round(height), deviceScaleFactor: 1, mobile: false }, S);
    await ekran(en, boy);
    await de("Page.navigate", { url: adres }, S); 
    for (let i = 0; ; i++) { // yavaş sunucuda bütün çerçeveler yüklenmeden çekme
      await dur(200); if (await js("!!window.hazir&&document.querySelectorAll('iframe').length>0&&window.hazir.size===document.querySelectorAll('iframe').length").catch(() => false)) break;
      if (i > 150) throw new Error("the page did not load in 30 seconds");
    }
    await dur(1600);
    const cek = async () => {
      let w = en, h = boy;
      if (yakin) { // yalnız istenen yer büyütülür; çerçevenin düzeni değişmez, bellek küçük kalır
        w = Math.round(yakin.en * olcek); h = Math.round(yakin.boy * olcek); await js(`document.body.style.cssText="width:${en - 24}px;transform-origin:0 0;transform:scale(${olcek}) translate(${-yakin.x}px,${-yakin.y}px);position:absolute;top:0;left:0;margin:0;padding:12px"`); await ekran(w, h); await dur(500);
      } else if (cerceve) h = Math.min(boy, await js("Math.ceil(Math.max(...[...document.querySelectorAll('iframe')].map(f=>f.getBoundingClientRect().bottom)))+12"));
      const clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
      await de("Page.captureScreenshot", { format: "jpeg", quality: 1, clip }, S); await dur(250); // ilk çekim karoları tazeler
      const { data } = await de("Page.captureScreenshot", { format: "png", clip }, S), f = cikti.length ? png.replace(/\.png$/, `-${cikti.length + 1}.png`) : png; fs.writeFileSync(f, Buffer.from(data, "base64")); cikti.push(f);
      if (yakin) { await js("document.body.style.cssText=''"); await ekran(en, boy); await dur(100); }
    };
    const fare = (type, p, o = {}) => de("Input.dispatchMouseEvent", { type, ...p, ...o }, S), bas = { button: "left", buttons: 1, clickCount: 1 };
    let son = false;
    for (const a of adim) {
      son = a.ne === "çek";
      if (a.ne === "çek") await cek(); else if (a.ne === "bekle") await dur(a.ms);
      else if (a.ne === "üstüne") await fare("mouseMoved", a.a);
      else if (a.ne === "tıkla") { await fare("mouseMoved", a.a); await fare("mousePressed", a.a, bas); await fare("mouseReleased", a.a, { ...bas, buttons: 0 }); await dur(150); }
      else if (a.ne === "sürükle") { await fare("mouseMoved", a.a); await fare("mousePressed", a.a, bas); for (let i = 1; i <= 16; i++) { await fare("mouseMoved", { x: a.a.x + (a.b.x - a.a.x) * i / 16, y: a.a.y + (a.b.y - a.a.y) * i / 16 }, { button: "left", buttons: 1 }); await dur(16); } await fare("mouseReleased", a.b, { ...bas, buttons: 0 }); await dur(150); }
      else for (let i = 0; i < a.kez; i++) { const v = TUS[a.tus] ?? a.tus.toUpperCase().charCodeAt(0), key = a.tus === "Space" ? " " : a.tus, o = { key, code: TUS[a.tus] ? a.tus : /\d/.test(a.tus) ? `Digit${a.tus}` : `Key${a.tus.toUpperCase()}`, windowsVirtualKeyCode: v, ...(TUS[a.tus] && a.tus !== "Space" ? {} : { text: key }) }; await de("Input.dispatchKeyEvent", { type: o.text ? "keyDown" : "rawKeyDown", ...o }, S); await de("Input.dispatchKeyEvent", { type: "keyUp", ...o, text: undefined }, S); await dur(30); }
    }
    if (!son) { if (adim.length) await dur(500); await cek(); }
    return { cikti, sorun: [...sorun] };
  } finally { clearTimeout(sure); const bitti = new Promise((r) => (c.exitCode !== null || c.signalCode ? r() : c.once("exit", r))); oldur(); await Promise.race([bitti, dur(3000)]); }
}
