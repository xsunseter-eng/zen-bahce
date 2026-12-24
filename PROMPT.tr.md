# Doğal dille blog: hazır komutlar

Üç komut var. Kopyala, köşeli ayraçları doldur, ajanına ver. ([English](PROMPT.md))

## 1. Kur ve bana göre ayarla

```text
https://github.com/xsunseter-eng/zen-bahce deposunu bu bilgisayara kur.

1. README.tr.md, belgeler/kurulum.md ve belgeler/ajanlar.md dosyalarını oku.
2. Node sürümünü kontrol et, npm install çalıştır, npm test ile sına.
3. .env dosyasını .env.example'dan oluştur; içinde BAHCE_DIL=tr olsun. Ajan olarak [claude / codex / gemini / opencode / cursor] kullanacağım.
4. npm run agent ile bağlantıyı dene, npm start ile başlat, iki adresin de açıldığını doğrula.
5. Sonra AGENTS.md'ye geç ve Bahçıvan olarak site tarifini bana göre düzenle:
   ad [Kuzey Defteri], alt başlık [Matematik, dağlar ve ekmek], yazar [Deniz],
   menü [Dersler, Kitaplar, Arşiv], duygu [eski bir deniz haritası gibi].
   Sonucu aday olarak bırak; kabul etmeden önce ben bakacağım.

Masayı (8793) internete açma. Benden parola ya da anahtar isteme. Bir şey indirmeden ya da sistem ayarı değiştirmeden önce sor.
```

## 2. Sıfırdan kendi bahçeni yaptır

Bu depoyu kullanmadan, aynı fikri kendi zevkinle kurdurmak için:

```text
Bana doğal dille yönetilen kişisel bir blog yap. Dersler ve hobiler üzerine yazacağım.
IndieWeb ve web 2.0 ruhunda olsun: benim sunucumda, benim dosyalarımda, benim zevkimde.

Yazma: Tam ekran, sakin, klavyeyle yönetilen bir yazı masası. Metin defter hücreleri gibi
bölünsün; formül ve grafik ben yazarken oluşsun. Fareye ihtiyacım olmasın.

Okuma: Okur ayrı bir adreste yalnız yayımladığımı görsün. Ana sayfa bir kuru bahçe olsun:
her yazı bir taş, tırmık çizgileri taşların çevresinden dolaşsın, yazı olgunlaştıkça taş yosun tutsun.

Ajan: Yazının içine %% grafik: hız eğrisini çiz %% gibi not bırakabileyim. Ajan metnime
doğrudan yazmasın; önerisi notun altında canlı dursun, ben kabul edeyim ya da nedenimi yazıp reddedeyim.

Tasarım: Her sayfanın görünüşü düz Türkçe bir tarif dosyası olsun, kod o tariften derlensin.
Menü, ana sayfa ve renkler dahil. Motor yalnız veri versin, hiçbir görünüşü sabitlemesin.
Bir cümle değişince yalnız ona karşılık gelen satırlar değişsin. Sonuç önce aday olsun,
eskisiyle yan yana bakayım, geri alabileyim.

Tutarlılık: Renklerin tek yeri olsun; grafik ve figürler oradan miras alsın.
Karşıtlığı, telefonu, klavyeyi ve hareket azaltmayı her değişiklikte denetle.

Güvenlik: Masa yalnız bana açık olsun, okur sayfasından taslak ya da not sızmasın.

Önce mimariyi kısaca anlat ve kararsız kaldığın en çok üç şeyi sor. Sonra kur, gerçek
tarayıcıda dene, gördüğün kusurları düzelt. Denemediğin şeyi denedim deme.
```

## 3. Gündelik cümleler

| Ne istiyorsun | Söyle |
|---|---|
| Sayfa düzeni | “Ana sayfada son yazılar iki sütunlu kart olsun, telefonda tek sütun.” |
| Yeni sayfa | “/okuduklarim diye bir sayfam olsun: kitap etiketli yazılar raf gibi dizilsin.” |
| Yeni kıyafet | “Sonbahar adında bir kıyafet ekle: soluk saman zemin, koyu nar vurgu.” |
| Tek yazı | “Bu yazının başlığı gazete manşeti gibi dursun, ötekilere dokunma.” |
| Grafik | `%% grafik: üç demleme yönteminin çözünen maddesini karşılaştır %%` |
| Figür | `%% görsel: okur açıyı değiştirsin, kanadın üstündeki hava hızlansın %%` |
| Metin | `%% düzelt: bu paragraf çok uzun, anlamı bozmadan yarıya indir %%` |
| Kaynak | `%% kaynak: bu sayıyı ders notlarımda bul ve dipnot ver %%` |
| Kalıcı tercih | “Hafızana yaz: ‘lift’ yerine hep ‘taşıma’ diyorum.” |

**İyi sonuç için:** sonucu anlat, yöntemi değil. Neye dokunulmayacağını söyle. Ölçü verebiliyorsan ver (“bir tık” da bir ölçüdür). Reddederken nedenini yaz.
