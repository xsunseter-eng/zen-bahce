<h1 align="center">🪨 Zen Bahçe</h1>

<p align="center"><b>Cümleyle yazılan, cümleyle tasarlanan kişisel blog.</b><br>
Sen anlatırsın, ajanın kodunu yazar, karar yine senin olur.</p>

<p align="center">
<a href="https://github.com/xsunseter-eng/zen-bahce/actions/workflows/test.yml"><img src="https://github.com/xsunseter-eng/zen-bahce/actions/workflows/test.yml/badge.svg" alt="Testler"></a>
<img src="https://img.shields.io/badge/node-%E2%89%A5%2022.13-3f6425" alt="Node 22.13 ya da yenisi">
<a href="LICENSE"><img src="https://img.shields.io/badge/lisans-MIT-3f6425" alt="MIT lisansı"></a>
</p>

<p align="center"><a href="README.md">English</a> · <b>Türkçe</b></p>

<p align="center"><img src="belgeler/gorsel/tr/cumle.gif" width="860" alt="Ana sayfa tarifine bir cümle yazılıyor: bahçe durgun bir gölet olsun. Şimdiki sayfa ile aday karşılaştırılıyor, aday kabul ediliyor ve taşlar nilüfer yaprağına dönüyor"><br><sub>Gerçek masada çekildi. Ajanın çalıştığı bölüm kesildi: bu göleti Claude Code aynı cümleden önceden yapmıştı.</sub></p>

<p align="center"><b><a href="https://xsunseter-eng.github.io/zen-bahce/tr/">▶ Canlı demoyu aç</a> · <a href="https://xsunseter-eng.github.io/zen-bahce/tr/cumleyi-degistir/">Cümleyi kendin değiştir</a></b><br><sub>Kayıt yok. Altı hazır cümleyi dene, figürleri oynat, kıyafeti değiştir. Yazı masası ve ajan kendi bilgisayarında çalışır.</sub></p>

<p align="center">
<a href="#beş-dakikada-kur">Kur</a> · <a href="#nasıl-çalışır">Nasıl çalışır</a> · <a href="#ajanını-seç">Ajanını seç</a> · <a href="#her-şeyi-düzenle">Düzenle</a> · <a href="PROMPT.tr.md">Hazır komutlar</a> · <a href="#pdf-rehberler">PDF rehberler</a>
</p>

---

Ana sayfadaki her taş bir yazıdır. Tırmık çizgileri taşların çevresinden dolaşır. Yazı olgunlaştıkça taşı yosun tutar. Bunların hiçbiri motorda yazılı değil: hepsi şu türden cümlelerden çıkıyor.

> *“Her yazı bir taştır. Taş yassı, köşesiz, hafif düzensiz bir çakıldır. Uzun yazının taşı büyüktür. Taş, yazı olgunlaştıkça yosun tutar.”*

Cümleyi değiştirirsin, sayfa değişir.

## Neler yapar?

| | |
|---|---|
| **Yazı masası** | Tam ekran, sakin, baştan sona klavyeyle. Metin defter hücrelerine ayrılır; formül ve grafik sen yazarken oluşur. |
| **Bahçe** | Okurun gördüğü ayrı adres. Yalnız yayımladığın kopyayı bilir. RSS, JSON beslemesi, geri bağlar ve IndieWeb işaretleri hazır. |
| **Bahçıvan** | Kendi kodlama ajanın. Yazının içine bıraktığın notları yapar, sayfaları cümlelerinden koda çevirir. |
| **Tarifler** | Menü, ana sayfa, renkler dahil her görünüş düz Türkçe bir dosyadır. Kod ondan derlenir. |

<table><tr>
<td width="50%"><img src="belgeler/gorsel/tr/m-defter.jpg" alt="Yazı masası: başlık, formül ve yazarken çizilen grafik"><br><sub>Yazı masası. Ekranda yalnız metnin var.</sub></td>
<td width="50%"><img src="belgeler/gorsel/tr/m-oneri1.jpg" alt="Notun altında canlı duran grafik önerisi, Kabul et ve Reddet düğmeleri"><br><sub>Öneri notun altında canlı durur. Kabul et ya da nedenini yazıp reddet.</sub></td>
</tr></table>

## Sekiz kıyafet, sekiz cümle

<p align="center"><img src="belgeler/gorsel/tr/kiyafetler.gif" width="860" alt="Aynı ana sayfa sekiz ayrı kıyafetle: Kum, Gece, 2006, Yıldızlı 98, Terminal, Pencere 95, Gazete ve Şeker 2002"></p>

Yazılar da HTML de aynı. Her kıyafet tarifte bir cümle olarak yazıldı. Tıkla, canlı gör:

| Kıyafet | Tarifte |
|---|---|
| [Kum](https://xsunseter-eng.github.io/zen-bahce/tr/?look=varsayilan) | Soluk gri-yeşil kum, neredeyse siyah metin, yosun yeşili bağlantılar. |
| [Gece](https://xsunseter-eng.github.io/zen-bahce/tr/?look=night) | Çok koyu yeşilimsi siyah zemin, kırık beyaz metin, açık yosun vurgu. |
| [2006](https://xsunseter-eng.github.io/zen-bahce/tr/?look=2006) | Açık mavi gökyüzü, beyaz kâğıt, parlak mavi başlık şeridi, turuncu taşlar. |
| [Yıldızlı 98](https://xsunseter-eng.github.io/zen-bahce/tr/?look=starry-98) | Yıldızlı siyah gök, ortada lacivert tablo, kabartma çerçeve, sarı başlık. |
| [Terminal](https://xsunseter-eng.github.io/zen-bahce/tr/?look=terminal) | Siyah ekranda yeşil fosfor, eş aralıklı yazı, hafif tarama çizgileri. |
| [Pencere 95](https://xsunseter-eng.github.io/zen-bahce/tr/?look=window-95) | Camgöbeği masaüstü, gri kabartma pencere, lacivert başlık çubuğu ve üç düğme. |
| [Gazete](https://xsunseter-eng.github.io/zen-bahce/tr/?look=newspaper) | Krem kâğıt, ortalanmış büyük serifli ad, çift çizgi, iki sütun haber düzeni. |
| [Şeker 2002](https://xsunseter-eng.github.io/zen-bahce/tr/?look=candy-2002) | Lila-pembe gökyüzü, yuvarlak beyaz baloncuklar, noktalı pembe çerçeve, hap biçimli menü. |

Grafik ve figürler de uyar. Figür “kiremit” ya da “mavi” demez, “birinci seri rengi” der.

## Beş dakikada kur

Node.js 22.13+ ve git yeter. Yazmak ve yayınlamak için ajan gerekmez.

```bash
git clone https://github.com/xsunseter-eng/zen-bahce.git
cd zen-bahce
npm install
cp .env.example .env    # içinde BAHCE_DIL=tr yap
npm run sample          # isteğe bağlı örnek bahçe
npm start
```

- Yazı masası: `http://127.0.0.1:8793`
- Okurun gördüğü bahçe: `http://127.0.0.1:8791`

Durdurmak için `Ctrl+C`. Sonra ajanını ikinci bir uçbirimde bağla ve `npm start`ı yeniden başlat; `.env` açılışta okunur:

```bash
# .env içinde BAHCE_AJAN=claude (ya da codex, gemini, opencode, cursor)
npm run agent           # bağlantıyı sınar, hiçbir şeyi değiştirmez
```

**İlk deneme:** masada `Ctrl+O` ile örnek taslak *Roket Neden Basamaklı*'yı aç. İçinde üç not bekliyor. `Ctrl+Enter` onları ajanına gönderir, `Ctrl+J` gelen öneriye götürür. Tasarım için `Ctrl+Shift+O` ile *Ana sayfa* tarifini aç, bir cümleyi değiştir, yine `Ctrl+Enter`.

Kurulumu da ajanına yaptırabilirsin: [PROMPT.tr.md](PROMPT.tr.md) içindeki ilk komutu yapıştır. Sunucu, Tailscale, Cloudflare tüneli, güncelleme ve sorun giderme [kurulum belgesinde](belgeler/kurulum.md).

> [!WARNING]
> İnternete yalnız okur kapısını (8791) aç. Masa (8793) yazma yetkilidir, tünele hiçbir zaman bağlanmaz. Ayrıntı: [GUVENLIK.md](GUVENLIK.md).

### Düz dosya olarak yayınla

Okurun sunucuya ihtiyacı yok. Bu komut bahçeyi GitHub Pages, Netlify ya da herhangi bir barındırma için durağan dosyalara yazar:

```bash
npm run export -- --url https://blog.example.com    # site/ klasörüne yazar
```

Yalnız okurun zaten gördükleri yazılır: taslak, not ve masa çıkmaz. Yeni yazı yayınlayınca yeniden çalıştır. [Canlı demo](https://xsunseter-eng.github.io/zen-bahce/tr/) böyle yapıldı.

### Dil

Bahçenin ana dili İngilizce, ikinci dili Türkçedir. Türkçe için ilk çalıştırmadan önce `.env` içinde `BAHCE_DIL=tr` yaz ya da istediğin zaman değiştir:

```bash
npm run language -- tr
```

Masa, tarihler, sayı biçimi ve beslemeler değişir. Dokunmadığın başlangıç sayfaları da Türkçeye geçer; kendi tasarladıklarının yazısı kalır.

## Nasıl çalışır?

```mermaid
flowchart LR
  Y([Sen]) -->|yazı ve notlar| M[Yazı masası]
  Y -->|cümle| T[Tarif]
  M --> A{{Bahçıvan<br>senin ajanın}}
  T --> A
  A -->|öneri| K{Kararın}
  A -->|sayfa adayı| K
  K -->|kabul| C[(icerik/)]
  K -->|ret ve nedeni| A
  C -->|yalnız yayımlananlar| O[Okurun bahçesi]
```

**Yazarken** uğraşmak istemediğin yere not bırakırsın:

```text
%% grafik: basamak sayısına göre taşınabilen yük oranı, kabaca %%
%% soru: Ay'a gidiş kaç km/s ister? %%
```

`Ctrl+Enter` notları ajanına gönderir. Ajan metnine doğrudan yazamaz; her şey öneri olarak gelir.

**Tasarlarken** tarifteki cümleyi değiştirirsin ya da sohbette söylersin. Sonuç hemen yayına girmez, **aday** olur: eski ve yeni hali aynı ekranda değiştirerek bakar, sonra karar verirsin.

<table><tr>
<td width="50%"><img src="belgeler/gorsel/tr/m-tarif.jpg" alt="Site tarifi: kimlik, duygu ve renkler düz Türkçe yazılmış"><br><sub>Sitenin kaynağı: düz Türkçe bir tarif.</sub></td>
<td width="50%"><img src="belgeler/gorsel/tr/m-aday2.jpg" alt="Son yazıların kartlı hali, üstte Şimdiki ve Aday düğmeleri"><br><sub>“Son yazılar kart olsun” dedikten sonra gelen aday.</sub></td>
</tr></table>

### Küçük istek neden bütün siteyi bozmuyor?

- Her sayfanın son derlendiği tarif saklanır. **Yalnız değişen tarif derlenir**; noktalama düzeltmesi hiçbir şeyi yeniden yapmaz.
- Tarifte bir cümle değişip kodun çoğu yeniden yazılmışsa **aday geri çevrilir**.
- Renklerin **tek yeri** vardır. Grafik ve figürler oradan miras alır; paleti değiştirmek hiçbir figürü yeniden çizdirmez.
- Karşıtlık, dış kaynak, bozuk şablon ve hareket azaltma her adayda **otomatik denetlenir**.
- Her derlemenin önceki hali durur; geri alabilirsin.

Denetim kimseye acımaz. Pencere 95'in ilk halini şöyle geri çevirdi:

```text
Pencere 95: --metin / --zemin karşıtlığı 4.4, en az 7 olmalı
Pencere 95: --vurgu / --zemin karşıtlığı 2.8, en az 4.5 olmalı
```

## Ajanını seç

Bahçıvan bir program değil, bir iş tanımıdır: kuralları [AGENTS.md](AGENTS.md), elleri `./bahce` komutu. Hangi aracı kullanırsan kullan aynı kurallarla çalışır.

| Araç | Ayar |
|---|---|
| Claude Code | `BAHCE_AJAN=claude` |
| Codex CLI | `BAHCE_AJAN=codex` |
| Gemini CLI | `BAHCE_AJAN=gemini` |
| OpenCode | `BAHCE_AJAN=opencode` |
| Cursor CLI | `BAHCE_AJAN=cursor` |
| T3 Code | `BAHCE_AJAN=t3` ve [küçük bir dosya](belgeler/ajanlar.md#t3-code) |
| Başka bir araç | `BAHCE_AJAN_KOMUT=["araç","seçenek","{mesaj}"]` |
| Bağlamadan | Ajanını bu klasörde aç: “AGENTS.md'yi oku, açık notları yap.” |

Her aracın kuralları nereden okuduğu, dar izin dosyaları ve hangi bağlantının ne kadar denendiği [ajanlar.md](belgeler/ajanlar.md) içinde. Kısaca: günlük kullanım T3 Code ile yapıldı; ötekilerde iletinin doğru ulaştığı testle sınanıyor, baştan sona gerçek iş her araçla yapılmadı.

## Her şeyi düzenle

| Söyle | Olan |
|---|---|
| “Son yazılar beş tane olsun yeter.” | 1 satır kod değişir |
| “Taşlar bir tık iri, yosun biraz soluk olsun.” | 4 satır değişir |
| “Menüde Arşiv yerine ‘Bütün yazılar’ yazsın.” | Yalnız menü ayarı değişir |
| “/zaman diye bir sayfam olsun, yazılar çizgide dursun.” | Yeni sayfa, kendi tarifiyle |
| “Biraz daha sıcak yap. Gece ve 2006'ya dokunma.” | Yalnız renk dosyası değişir; figürler kendiliğinden uyar |
| Nedeniyle ret: “İtalik olmasın.” | Yeni adayda italik yoktu |

Bunlar gerçek denemelerin sonucu. Zaman sayfası:

<p align="center"><img src="belgeler/gorsel/tr/a-zaman.jpg" width="640" alt="Zaman sayfası: yazılar yıllara göre dikey bir çizgide"></p>

Renk değişkenleri, menü ayarı, şablon dili ve elle kod yazma yolu: [duzenleme.md](belgeler/duzenleme.md).

## Yazının içinde

Bütün tuşlar, not türleri, fotoğraflar ve denemek için beş cümle: [Masada yazmak](belgeler/yazmak.md).

<table><tr>
<td width="50%"><img src="belgeler/gorsel/tr/kanat.gif" alt="Kanat akışı figürü: açı arttıkça üstteki hava hızlanıyor"><br><sub>Etkileşimli figür. Çizgiler elle çizilmedi, akış hesaplanıyor.</sub></td>
<td width="50%"><img src="belgeler/gorsel/tr/g1.jpg" alt="Kuram ile gerçek kanadın karşılaştırıldığı grafik"><br><sub>Grafik düz metinden çıkar; renk, eksen ve veri tablosu kendiliğinden gelir.</sub></td>
</tr></table>

````text
```grafik
başlık: Kuram nerede gerçekten ayrılır?
x: hücum açısı (derece) 0..18
y: C_L
çizgi "ince kanat kuramı": 0.1097x
çizgi "temsili gerçek kanat": 0 0; 4 0.42; 8 0.82; 14 1.2; 18 0.8
referans "en çok": 1.2
```
````

Fotoğraf, video, iPhone HEIC dosyaları, KaTeX formülleri, dipnotlar ve `[[yazılar arası bağlar]]` da hazır. Fotoğraftaki konum bilgisi silinir.

### anatomy yalnız bir örnek

Aşağıdaki Güneş düzeneği, [anatomy](https://github.com/wheresryan22/anatomy) adlı ayrı bir çizim becerisiyle yapıldı. **Bu proje ona bağlı değildir.** Depoya konmadı, kurman gerekmez; ajanın düz SVG ve canvas ile de çizer, yukarıdaki kanat figürü öyle yapıldı. anatomy, bir takımın nasıl bağlandığını gösteren örnektir.

<p align="center"><img src="belgeler/gorsel/tr/f-gunes-varsayilan.jpg" width="620" alt="Kollu Güneş düzeneği: gezegenler gerçek sürelerle dönüyor"></p>

three.js, D3, p5.js ya da kendi takımını bağlamak, anatomy'yi kurmak veya tümüyle çıkarmak: [TAKIMLAR.md](TAKIMLAR.md).

## PDF rehberler

| Rehber | İçinde |
|---|---|
| 📘 [Resimli rehber](belgeler/pdf/tr/1-resimli-rehber.pdf) | Masa, Bahçıvan, figürler ve sekiz kıyafet, bol görselle |
| 📗 [Kurulum ve ajanlar](belgeler/pdf/tr/2-kurulum-ve-ajanlar.pdf) | Kurulum, sunucu, güvenlik, her ajan aracı |
| 📙 [Düzenleme ve çizim takımları](belgeler/pdf/tr/3-duzenleme-ve-takimlar.pdf) | Tarifler, renkler, menü, anatomy ve kendi takımın, hazır komutlar |

## Sana göre mi?

**Büyük olasılıkla evet**, dosyaların sende dursun, siten kimseninkine benzemesin istiyorsan ve zaten bir kodlama ajanı kullanıyorsan.

**Büyük olasılıkla hayır**, şunlardan biri gerekiyorsa:

- **Yorum, bülten, üyelik ya da çok yazar.** Ghost ve WordPress bunları yapar.
- **Hiç bakım istememek.** Bear gibi hazır bir hizmet daha kolaydır.

## Sınırlar

- Dil değiştirmek yazılarını ve kendi tasarladığın sayfaları çevirmez.
- `./bahce` komutunun çıktısı ve `AGENTS.md` İngilizcedir; ajan seninle yine Türkçe konuşur.
- Defter hücrelerinde kod çalışmaz, yalnız gösterilir. Yorum ve webmention yoktur.
- Yazı türleri (ders, hobi, not) motorda sabittir. Yeni bölüm için etiket kullan.
- Linux'ta geliştirildi ve denendi. macOS ve WSL denenmedi; Windows'ta doğrudan çalışmaz.
- Telefon görünüşü tarayıcıda telefon genişliğinde denendi, gerçek telefonda değil.
- Ajanın çıktısı ajana bağlıdır. Bu yüzden her değişiklik senin onayından geçer.

## Bunu kim yaptı?

Fikir, zevk ve kararlar deponun sahibinin. Kodun, örnek yazıların ve bu belgelerin çoğunu Claude (Anthropic), sahibiyle konuşa konuşa yazdı. Ana sayfanın kodunu ise bahçenin kendi ajanı, eski kodu görmeden, yalnız Türkçe tariften sıfırdan yazdı. Proje kendi iddiasını böyle sınadı.

Örnek yazılardaki ölçümler gösterim içindir, gerçek deney verisi sayma.

## Katkı ve lisans

En çok işe yarayacaklar: farklı ajanlarla gerçek denemeler, macOS ve WSL denemeleri, gerçek telefonda bakış. [CONTRIBUTING.md](CONTRIBUTING.md#türkçe) ile başla; motorun haritası [GELISTIRME.md](GELISTIRME.md) içinde. Değişiklikler: [CHANGELOG.md](CHANGELOG.md). Kod [MIT](LICENSE) lisanslıdır; kullanılan paketler [UCUNCU_TARAF.md](UCUNCU_TARAF.md) içindedir.
