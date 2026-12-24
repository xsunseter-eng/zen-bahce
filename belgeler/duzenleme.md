# Her şeyi nasıl düzenlersin?

[English](editing.md)

Kısa cevap: cümleyle. Bu sayfa hangi cümlenin nereye yazıldığını, elle düzenlemek istersen hangi dosyanın açılacağını anlatır.

## İki katman: tarif ve kod

Görünen her şeyin iki hali vardır. **Tarif** düz Türkçedir ve kaynaktır. **Kod** ondan çıkar. Motor yalnız veri verir; ana sayfadaki taşları, tırmık çizgilerini ve menüyü bile tariften çıkan kod çizer.

```text
"Taşlar bir tık daha iri dursun."
        ↓  tarif   icerik/tarifler/ana.md        (cümle değişir)
        ↓  kod     icerik/kod/ana/sayfa.js       (yalnız gereken satır değişir)
        ↓  aday    masada eskiyle değiştirerek bak (sen karar verirsin)
      canlı
```

| Hedef | Tarif | Kod | Neyi anlatır |
|---|---|---|---|
| `site` | `tarifler/site.md` | `kod/site/` | ad, menü, renkler, kıyafetler, yazı tipi, üst ve alt |
| `ana` | `tarifler/ana.md` | `kod/ana/` | ana sayfa |
| `liste` | `tarifler/liste.md` | `kod/liste/` | dersler, hobiler, arşiv, etiket |
| `yazi` | `tarifler/yazi.md` | `kod/yazi/` | bütün yazılar |
| `yok` | `tarifler/yok.md` | `kod/yok/` | bulunamayan sayfa |
| `sayfa:<ad>` | `tarifler/sayfalar/<ad>.md` | `kod/sayfalar/<ad>/` | kendi adresi olan yeni bir sayfa |
| `yazi:<yazı>` | `tarifler/yazilar/<yazı>.md` | `kod/yazilar/<yazı>/` | tek yazının görünüşü |
| `figur:<ad>` | `tarifler/figurler/<ad>.md` | `figurler/<ad>/` | tek figür |

## Üç yol

1. **Sohbet.** Ajana “ana sayfada son yazılar beş tane olsun” de.
2. **Tarif.** Masada `Ctrl+Shift+O`, cümleyi değiştir, `Ctrl+Enter`.
3. **Not.** Tarifin ya da yazının içine `%% stil: başlık daha sakin dursun %%` bırak.

Üçü de aday üretir. Adayda `Boşluk` eski ile yeniyi değiştirir, `Enter` canlıya alır, `Delete` nedeniyle reddeder. “Önceki derlemeye dön” komutu geri alır.

## Gerçek denemeler

Bunlar bu bahçede söylendi ve ajan yaptı:

| Söylenen | Değişen |
|---|---|
| Son yazılar beş tane olsun yeter. | 1 satır |
| Taşlar bir tık daha iri dursun, yosun biraz daha soluk. | 4 satır |
| Menüde Arşiv yerine “Bütün yazılar” yazsın, Hobiler en sona gitsin. | yalnız `site.json` |
| Bir de /zaman diye bir sayfam olsun: yazılarım yıllara göre dikey bir çizgide dursun. | yeni sayfa, kendi tarifiyle |

![Üç cümle sonra: daha iri taşlar, değişen menü](gorsel/tr/a-deneme.jpg)

![Tek cümleyle istenen Zaman sayfası](gorsel/tr/a-zaman.jpg)

## Renk ve kıyafet

Renklerin tek yeri `icerik/kod/site/degiskenler.css` dosyasıdır. Bir kıyafet şöyle görünür:

```css
[data-kiyafet="night"] {
  --ad: "Gece";
  color-scheme: dark;
  --zemin: #14191a;
  --yuzey: #1d2425;
  --metin: #d8ddd8;
  /* … */
}
```

| Değişken | Nerede |
|---|---|
| `--zemin`, `--yuzey` | sayfa zemini, kart ve figür zemini |
| `--metin`, `--ikincil` | asıl yazı, tarih ve açıklama |
| `--cizgi`, `--vurgu` | ince çizgiler, bağlantı ve düğme |
| `--seri-1` … `--seri-4` | grafik ve figürlerdeki veri |
| `--tas`, `--yosun`, `--tirmik` | ana sayfadaki bahçe |
| `--yt-baslik`, `--yt-metin`, `--kose` | yazı tipleri, köşe yuvarlaklığı |

Yeni bir kıyafet için cümle yeter: “Sonbahar adında bir kıyafet ekle: kiremit zemin değil, soluk saman; vurgu koyu nar.” Denetim, metin ile zemin arasındaki karşıtlığı her kıyafette ölçer (metin en az 7, bağlantı en az 4,5) ve geçmeyen rengi geri çevirir.

Figürler bu değişkenleri canlı miras alır. Paleti değiştirince hiçbir figürü yeniden çizmek gerekmez.

Kıyafetlerin kimlikleri İngilizcedir (`night`, `starry-98`, `newspaper`…); okurun gördüğü ad `--ad` satırındadır.

## Menü ve bölümler

`icerik/kod/site/site.json`:

```json
"bolumler": [
  { "ad": "Dersler", "yol": "/dersler", "tur": "ders" },
  { "ad": "Kitaplar", "yol": "/kitaplar", "etiket": "kitap" },
  { "ad": "Gök Mekaniği", "yol": "/gok", "dizi": "Gök Mekaniği" },
  { "ad": "Arşiv", "yol": "/arsiv" }
]
```

Süzgeç `tur` (ders, hobi, not), `etiket` ya da `dizi` olabilir. Hiçbiri yoksa bütün yazılar gelir. `"menu": false` adresi açık tutar ama menüde göstermez. Yazı türleri motorda sabittir; yeni bir “tür” yerine etiket kullan.

## Yazıların içi

**Grafik**, düz metinden çizilir ve sen yazarken güncellenir:

````text
```grafik
başlık: Serbest düşüşte yol
x: zaman (s) 0..3
y: yol (m)
çizgi "hava yok": 4.9x^2
nokta "ölçüm": 1 4.8; 2 19.3
referans "tavan": 44
```
````

`sütun "ortalama": V60 1.35; Aeropress 1.42` karşılaştırma yapar. En çok dört seri olur.

| Yazarsın | Çıkar |
|---|---|
| `$E = mc^2$`, `$$ … $$` | formül |
| `[[Yazı Adı]]` | yazılar arası bağ ve karşı yazıda geri bağ |
| `[^1]` | dipnot |
| `![[foto.webp\|Açıklama\|küçük]]` | fotoğraf; boylar: küçük, boş (geniş), tam |
| `![[figur:kanat-akisi\|Altyazı\|520]]` | figür; son sayı çerçeve yüksekliği |
| `%% grafik: … %%` | ajana iş |
| `%%! … %%` | yalnız sana ait not |

Not türleri: `grafik`, `görsel`, `stil`, `genişlet`, `düzelt`, `kaynak`, `bağla`, `soru` ya da türsüz. Notlar okura hiçbir zaman gitmez. Kapanmamış `%%` varsa yayın durur.

## Elle kod yazmak istersen

Serbestsin. Kodu ajanın çalıştığı yoldan geçirmek en temizi, çünkü denetim ve geri alma da gelir:

```bash
./bahce workshop home            # tarifin ve kodun çalışma kopyası
# veri/atolye/ içindeki dosyaları düzenle
./bahce check home             # "OK." diyene dek
./bahce view home               # görüntüsünü al
./bahce candidate home --summary "ne değişti"
```

Şablon dili küçüktür: `{{alan}}`, `{{{ham}}}`, `{{#liste}}…{{/liste}}`, `{{#liste:5}}…{{/liste}}`, `{{^yoksa}}…{{/yoksa}}`. Alanların tam listesi [AGENTS.md](../AGENTS.md) §4b içindedir.
