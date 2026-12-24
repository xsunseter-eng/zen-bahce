# Masada yazmak

[English](writing.md)

Masa, metnin ve küçük bir durum satırının olduğu tam ekran bir sayfadır. Her şey kendiliğinden kaydedilir. Fareye hiç gerek yok.

## Hücreler

Boş satırlar metni defterdeki gibi hücrelere ayırır. İmlecin olduğu hücre kaynak halindedir, ötekiler okurun göreceği gibi durur. Formül ve grafik sen yazarken oluşur.

| Tuş | İş |
|---|---|
| `Shift+Enter` | Hücreyi göster, sonrakine geç |
| `Alt+N` · `Ctrl+O` | Yeni yazı · yazı aç |
| `Ctrl+M` | Ajana not |
| `Ctrl+Enter` | Notları gönder |
| `Ctrl+J` | Sıradaki öneri |
| `Ctrl+Shift+J` | Ara alan: bekleyen öneriler, sayfa adayları ve notlar |
| `Ctrl+Shift+O` | Tarif aç |
| `Ctrl+Shift+F` | Fotoğraf ya da dosya ekle |
| `Ctrl+P` · `Ctrl+Shift+Enter` | Önizle · yayınla |
| `Ctrl+K` | Bütün komutlarda ve yazılarda ara |

`Esc` hücre kipine geçirir, `?` oradaki tuşları gösterir:

| Tuş | İş | Tuş | İş |
|---|---|---|---|
| `↑` `↓` | Hücreler arasında gez | `M` | Not hücresi |
| `Enter` | Hücreyi düzenle | `G` | Grafik iste |
| `A` `B` | Üste ya da alta hücre ekle | `F` | Fotoğraf ya da dosya ekle |
| `Alt+↑` `Alt+↓` | Hücreyi taşı | `Y` `N` | Alttaki öneriyi kabul et ya da reddet |
| `D` `D` | Hücreyi sil | `Z` | Geri al |

## Ajana notlar

Durmak istemediğin yere not bırak:

```text
%% grafik: basamak sayısına göre taşınabilen yük oranı, 1 ile 3 basamak, kabaca %%
```

| Tür | Ne ister |
|---|---|
| `grafik`, `görsel` | çizim ya da oynatılabilen figür |
| `stil` | yalnız bu yazıya özel görünüş |
| `genişlet`, `düzelt` | metin |
| `kaynak`, `bağla` | dipnot, ilgili yazı |
| `soru` | cevap; metnine dokunulmaz |

Öneri notun altında canlı durur: figürü karar vermeden oynatabilirsin, metin değişikliği farkını satır satır gösterir. Reddedersen ajan bir sonraki denemede nedenini okur.

Notlar okura hiç gitmez, kapanmamış `%%` yayını durdurur. `%%! … %%` yalnız senin içindir; ajan onu atlar.

## Yazılar arası bağ

`[[Yazı Adı]]` başka bir yazıya bağlanır, o yazıda geri bağ kendiliğinden belirir. Henüz yazmadığın bir yazıya verdiğin bağ kesik çizgiyle “ekilmemiş” görünür. Erken yayınlayabilirsin: yazı tohum, filiz ya da ağaçtır; olgunlaştıkça taşı yosun tutar.

## Fotoğraf, video, ses

Yapıştır, sürükle ya da `Ctrl+Shift+F` ile seç.

```text
![[liman.webp|Limanda ilk çay]]
![[tepe.webp|Tepeye çıkan yol]]
![[mola.webp|Dönüşte mola|küçük]]
```

- Alt alta yazılan fotoğraflar yan yana durur. Boylar: `küçük`, boş (geniş), `tam`.
- iPhone fotoğrafı (HEIC) kendiliğinden çevrilir. Fotoğraf en çok 2400 piksele iner; video ve ses 500 MB'a kadar olur.
- Fotoğrafın çekim ve konum bilgisi, videonun konum etiketi okura gitmez.

## Sınırını söyleyen figürler

Örnek figürler elle çizilmedi, hesaplanıyor; neyi dışarıda bıraktıklarını da söylüyorlar. Kanat modeli tutunma kaybını bilmez, bu yüzden açı 12 derecede biter ve alttaki grafik kuramla gerçeğin nerede ayrıldığını gösterir. Güneş düzeneği gerçek sürelerle döner, altyazısı uzaklıkların ölçekli olmadığını söyler. Ajanın kuralları senin figürlerinden de bunu ister.

## Denemek için beş cümle

1. Bir yazıda, sayabildiğin bir şey için: `%% grafik: … %%`
2. “Ana sayfadaki son yazılar iki sütunlu kart olsun.”
3. “Biraz daha sıcak yap. Gece'ye dokunma.”
4. “Sonbahar diye bir kıyafet ekle.”
5. “Pencere 95'i kaldır.”
