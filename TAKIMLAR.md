# Çizim takımları: anatomy yalnız bir örnek

[English](KITS.md)

Etkileşimli figürler bir kütüphaneye bağlı **değildir**. Bir figür, tek bir HTML dosyasıdır; onu neyin ürettiği seni ilgilendirir, bahçeyi ilgilendirmez.

Bu depodaki [anatomy](https://github.com/wheresryan22/anatomy) desteği bunun nasıl yapılacağını gösteren bir örnektir. Anatomy bu projenin parçası değildir, depoya konmamıştır, kurman gerekmez. Başkasının MIT lisanslı çalışmasıdır.

Örnek bahçedeki üç figür farkı gösterir:

| Figür | Nasıl yapıldı |
|---|---|
| `kanat-akisi` | Takımsız: düz canvas ve biraz matematik, 6 KB |
| `dalga-girisimi` | Takımsız: canvas ve SVG, 4 KB |
| `gunes-duzenegi` | anatomy ile; kaynağı `kaynak.mjs`, çıktısı 88 KB |

![Takımsız yazılmış kanat akışı figürü](belgeler/gorsel/tr/kanat.gif)

![anatomy ile yapılmış Güneş düzeneği](belgeler/gorsel/tr/f-gunes-varsayilan.jpg)

## Bir figürün uyması gerekenler

Hangi takımı seçersen seç, çıktı şunları sağlamalıdır:

- Tek dosya: `figurler/<ad>/index.html`, en çok 4 MB. Kütüphane kodu **dosyanın içine gömülür**.
- Dış istek yok. Figür kum havuzunda çalışır; CDN, `fetch` ve `localStorage` yoktur.
- `<title>` ve `viewport` etiketi vardır.
- Renkler sitenin değişkenlerinden gelir: `--zemin --yuzey --metin --ikincil --cizgi --vurgu --seri-1…4`.
- Hareket varsa `prefers-reduced-motion` desteklenir.
- 342 piksel genişlikte taşmaz, klavyeyle kullanılır.

`./bahce check figur:<ad>` bunların ölçülebilenlerini kontrol eder.

## anatomy'yi kurmak (isteğe bağlı)

```bash
git clone --depth 1 https://github.com/wheresryan22/anatomy.git .claude/skills/anatomy
```

Hepsi bu. `AGENTS.md` takımı bu klasörde arar; Claude dışındaki ajanlar da aynı yolu okur. Kaldırmak için klasörü sil. Var olan figürler çalışmaya devam eder, çünkü gereken kod içlerindedir.

## Kendi takımını eklemek

Örnek: üç boyutlu sahneler için three.js.

**1. Kütüphaneyi kur.** Yalnız derlerken gerekir:

```bash
npm install --save-dev three
```

**2. `AGENTS.md` §4'teki “Çizim takımı” maddesine bir satır ekle:**

```text
- **three.js**: gerçek 3B hacim gerekiyorsa. Kaynak `veri/atolye/figurler/<ad>/kaynak.mjs`;
  esbuild ile paketleyip `index.html` içine göm. Renkleri getComputedStyle ile oku,
  `kiyafet` olayında yeniden çiz.
```

**3. Kaynak betiği tek dosya üretsin.** İskelet:

```js
// kaynak.mjs: node veri/atolye/figurler/<ad>/kaynak.mjs
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const k = import.meta.dirname;
const r = await build({ entryPoints: [path.join(k, "sahne.js")], bundle: true, minify: true, format: "iife", write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
fs.writeFileSync(path.join(k, "index.html"), `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Figürün adı</title>
<style>body{background:var(--yuzey);color:var(--metin);font-family:var(--yt-baslik)}canvas{width:100%;display:block}</style>
</head><body><canvas id="c"></canvas><script>${js}</script></body></html>`);
```

**4. Renkleri siteden al.** Canvas ve WebGL, CSS değişkenini kendisi okuyamaz:

```js
const renk = (ad) => getComputedStyle(document.documentElement).getPropertyValue(`--${ad}`).trim();
let seri = renk("seri-1");
addEventListener("kiyafet", () => { seri = renk("seri-1"); ciz(); });
```

**5. Dene:** `./bahce view figur:<ad>`, `--look night`, `--screen phone`.

| Takım | Ne zaman | Dikkat |
|---|---|---|
| Düz SVG ya da canvas | Çoğu fikir için en iyisi | Yok |
| D3 | Veri ağırlıklı, özel grafik | Yalnız gereken modülleri paketle |
| p5.js | Çabuk eskiz, üretken çizim | Yazı ve klavye erişimini sen eklersin |
| three.js | Gerçek 3B | Boyut ve telefon hızı |
| anime.js, GSAP | Sıralı animasyon | Hareket azaltmayı elle destekle; lisansını oku |
| anatomy | Nesne ve düzenek kesitleri | Ajan becerisi olarak çalışır |

anatomy dışındakiler bu depoda denenmedi; yukarıdaki yol, figürlerin uyduğu kurallardan türetilmiştir.

## anatomy desteğini tümüyle çıkarmak

1. `.claude/skills/anatomy` klasörünü sil.
2. `AGENTS.md` §4 içindeki “Örnek takım: anatomy” maddelerini sil.
3. İstersen `src/server.mjs` içindeki `anatomiKopru` fonksiyonunu ve kullanıldığı yeri sil. Bu parça yalnız anatomy'nin renk değişkenlerini kıyafetlere bağlar. anatomy ile yapılmış figürün varsa bırak.
