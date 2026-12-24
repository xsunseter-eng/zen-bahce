import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { notlariBul, notlariSil, slugYap, ayir, birlestir } from "../src/metin.mjs";
import { isle } from "../src/isle.mjs";
import { depo } from "../src/depo.mjs";
const gecici = () => depo(fs.mkdtempSync(path.join(os.tmpdir(), "bahce-")));
const yazili = (d, govde, ad = "Deneme Yazısı") => { const z = d.yeni(ad); return d.kaydet(z.slug, { meta: {}, govde, temel: z.surum }); };

test("Türkçe slug", () => assert.equal(slugYap("Işığın Kırılması: Çığ & Ölçü"), "isigin-kirilmasi-cig-olcu"));
test("ön bilgi gidip gelir", () => { const r = ayir(birlestir({ baslik: 'a: "b"', etiketler: ["x"], sira: 2 }, "gövde\n")); assert.deepEqual(r.meta, { baslik: 'a: "b"', etiketler: ["x"], sira: 2 }); assert.equal(r.govde, "gövde\n"); });
test("not bulma: tür, özel, kod", () => {
  const n = notlariBul("a %%görsel: çiz%% b `%%kod%%`\n\n```matlab\n%% hücre\n```\n\n%%! bana %% son");
  assert.deepEqual(n.map((x) => [x.metin, x.tur, x.ozel]), [["görsel: çiz", "görsel", false], ["bana", "serbest", true]]);
});
test("kapanmamış not sonraki paragrafı ve sonraki notu yutmaz", () => {
  const s = "bir %% gizli\n\niki %%öteki sır%% üç";
  assert.equal(notlariBul(s)[0].kapali, false); assert.equal(notlariSil(s), "bir \n\niki  üç".replace("bir \n", "bir\n"));
});
test("işlenen HTML'de not kalmaz", () => { const h = isle("x %%sır%% y\n\n- a %%sır2%%\n\n> %%sır3"); assert.ok(!/sır|%%/.test(h), h); });
test("matematik, para, bağ, figür", () => {
  const h = isle("$x^2$ ve 5$ ile 10$ [[Var Olan|ad]] [[yok]]\n\n$$\n\\int_0^1 x\n$$\n\n![[figur:kum-saati|Kum|300]]", { cozumle: (s) => s === "var-olan" && "Var" });
  assert.equal(h.match(/class="katex"/g).length, 2); assert.match(h, /5\$ ile 10\$/); assert.match(h, /href="\/var-olan">ad/); assert.match(h, /ekilmemis/); assert.match(h, /src="\/figur\/kum-saati\/".*height="300"/);
});
test("yayın kopyası notsuz; taslak sonradan değişse de yayın değişmez", () => {
  const d = gecici(), z = yazili(d, "Merhaba %%görsel: çiz%% dünya");
  const p = d.yayinla(z.slug); assert.ok(!d.yayindakiler()[0].ham.includes("çiz"));
  d.kaydet(z.slug, { meta: {}, govde: "yarım cüm", temel: p.surum }); assert.match(d.yayindakiler()[0].govde, /Merhaba/);
  d.geriCek(z.slug); assert.equal(d.yayindakiler().length, 0);
});
test("kapanmamış notla yayın reddedilir", () => { const d = gecici(), z = yazili(d, "a %% sır"); assert.throws(() => d.yayinla(z.slug), { kod: 422 }); });
test("eski sürümle kayıt 409 döner", () => { const d = gecici(), z = d.yeni("a"); d.kaydet("a", { meta: {}, govde: "1", temel: z.surum }); assert.throws(() => d.kaydet("a", { meta: {}, govde: "2", temel: z.surum }), { kod: 409 }); });
test("öneri: taslağa dokunmaz, kabulde yerine geçer, retten sonra not geri açılır", () => {
  const d = gecici(), z = yazili(d, "A %%genişlet: B%% C"), [n] = d.acikNotlar(z);
  const o = d.oner({ slug: z.slug, not: n.id, yeni: "uzun B", ozet: "genişletildi" });
  assert.equal(d.yazi(z.slug).surum, z.surum); assert.equal(d.acikNotlar(z).length, 0);
  d.karar(o.id, "ret", "fazla uzun"); assert.equal(d.acikNotlar(z)[0].retler[0].neden, "fazla uzun");
  const o2 = d.oner({ slug: z.slug, not: n.id, yeni: "$& B", ozet: "kısa" });
  assert.equal(d.karar(o2.id, "kabul").govde.trim(), "A $& B C"); assert.throws(() => d.karar(o2.id, "kabul"), { kod: 404 });
});
test("yazar o arada başka yeri değiştirse de öneri uygulanır; dayanak silindiyse 409", () => {
  const d = gecici(), z = yazili(d, "A %%x%%"), o = d.oner({ slug: z.slug, not: d.acikNotlar(z)[0].id, yeni: "Y", ozet: "o" });
  const z2 = d.kaydet(z.slug, { meta: {}, govde: "Baş A %%x%%", temel: z.surum }); assert.equal(d.karar(o.id, "kabul").govde.trim(), "Baş A Y");
  const z3 = d.kaydet(z.slug, { meta: {}, govde: "%%k%%", temel: d.yazi(z.slug).surum }), p = d.oner({ slug: z.slug, not: d.acikNotlar(z3)[0].id, yeni: "Y", ozet: "o" });
  d.kaydet(z.slug, { meta: {}, govde: "boş", temel: z3.surum }); assert.throws(() => d.karar(p.id, "kabul"), { kod: 409 });
});
test("öneri kapıları: %% ve olmayan figür", () => { const d = gecici(), z = yazili(d, "%%x%%"), not = d.acikNotlar(z)[0].id; assert.throws(() => d.oner({ slug: z.slug, not, yeni: "%%y%%", ozet: "o" }), { kod: 422 }); assert.throws(() => d.oner({ slug: z.slug, not, yeni: "![[figur:yok]]", ozet: "o" }), { kod: 422 }); });
test("yol kaçışı reddedilir", () => assert.throws(() => gecici().yazi("../../etc/passwd"), { kod: 400 }));
