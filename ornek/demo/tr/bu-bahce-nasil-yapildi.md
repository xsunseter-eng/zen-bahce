---
baslik: "Bu Bahçe Nasıl Yapıldı?"
tur: "sayfa"
olgunluk: "ağaç"
etiketler: []
ozet: "Bu demoda neler canlı, her kıyafetin arkasındaki cümle ve ajandan istenince nelerin değiştiği."
olusturma: "2026-12-24T10:00:00.000Z"
yayin: "2026-12-24T10:00:00.000Z"
---

Bu, düz cümlelerle yazılan ve tasarlanan bir blogun, [Zen Bahçe](https://github.com/xsunseter-eng/zen-bahce)'nin canlı demosu. Her şeyi okuyabilir, figürleri oynatabilir, kıyafeti değiştirebilirsin.

Yazı masası ve ajan burada yok, çünkü onlar senin bilgisayarında çalışır. Yazılar örnektir, ölçümler gösterim içindir.

## Sekiz kıyafet, sekiz cümle

Yazılar da HTML de aynı. Her kıyafet böyle bir cümleden çıkıyor. Giydirmek için adına tıkla:

| Kıyafet | Tarifteki cümle |
|---|---|
| [Kum](/?look=varsayilan) | Soluk gri-yeşil kum, neredeyse siyah metin, yosun yeşili bağlantılar. |
| [Gece](/?look=night) | Çok koyu yeşilimsi siyah zemin, kırık beyaz metin, açık yosun vurgu. |
| [2006](/?look=2006) | Web 2.0 günlerine selam: açık mavi gökyüzü, beyaz kâğıt, parlak mavi başlık şeridi, turuncu taşlar. |
| [Yıldızlı 98](/?look=starry-98) | Yıldızlı siyah gök, ortada lacivert tablo, kabartma çerçeve, sarı başlık, altta “yapım aşamasında” şeridi. |
| [Terminal](/?look=terminal) | Siyah ekranda yeşil fosfor, eş aralıklı yazı, hafif tarama çizgileri. Başlıkların önünde > işareti, bağlantılar köşeli ayraç içinde. |
| [Pencere 95](/?look=window-95) | Camgöbeği masaüstü, gri kabartma pencere, lacivert başlık çubuğu ve sağında üç düğme. |
| [Gazete](/?look=newspaper) | Krem kâğıt, ortalanmış büyük serifli ad, çift çizgi, iki sütun haber düzeni. |
| [Şeker 2002](/?look=candy-2002) | Lila-pembe gökyüzü, yuvarlak beyaz baloncuklar, noktalı pembe çerçeve, hap biçimli menü. |

Figürler de kıyafet değiştirir. Figür “kiremit” ya da “mavi” demez, “birinci seri rengi” der; rengi site verir. Bir kıyafet seç, sonra [Kanat Havayı Nasıl Büker?](/kanat-havayi-nasil-buker) yazısını aç.

## İsteyince ne oluyor?

[Cümleyi değiştir](/cumleyi-degistir) sayfasında dene: altı cümle, her birinde sayfanın önceki ve sonraki hali.

Bunlar bir bahçenin ajanından gerçekten istendi:

| İstek | Değişen |
|---|---|
| “Son yazılar beş tane olsun yeter.” | 1 satır kod |
| “Taşlar bir tık iri, yosun biraz soluk olsun.” | 4 satır |
| “Biraz daha sıcak yap. Gece ve 2006'ya dokunma.” | yalnız renk dosyası; figürler kendiliğinden uydu |
| Nedeniyle reddedildi: “İtalik olmasın.” | yeni adayda italik yoktu |

Hiçbir şey kendiliğinden yayına girmez. Şimdiki sayfa ile adayı değiştirerek bakar, sonra karar verirsin:

![[desk-candidate-A1|Son yazıların kartlı hali karar bekliyor]]

Yazarken `%% grafik: basamak sayısına göre yük oranı %%` gibi bir not bırakıp devam edersin. Cevap notun altında belirir:

![[desk-proposal-A1|Notun altında önerilen grafik, kabul ve ret düğmeleriyle]]

## Denetim hayır diyor

Karşıtlık her kıyafette ölçülür. Denetim, Pencere 95'in ilk halini şöyle geri çevirdi:

```text
Pencere 95: --metin / --zemin karşıtlığı 4.4,
            en az 7 olmalı
Pencere 95: --vurgu / --zemin karşıtlığı 2.8,
            en az 4.5 olmalı
```

## Kendi bahçen

[Kurulum](https://github.com/xsunseter-eng/zen-bahce/blob/main/README.tr.md) beş komut. Bu demo da `npm run export` ile yapılmış düz dosyalardan oluşuyor.
