# Doğal dille blog: hazır komutlar

Üç komut var. Kopyala, köşeli ayraçları doldur, ajanına ver. ([English versions below](#english))

## 1. Kur ve bana göre ayarla

```text
https://github.com/xsunseter-eng/zen-bahce deposunu bu bilgisayara kur.

1. README.md, belgeler/kurulum.md ve belgeler/ajanlar.md dosyalarını oku.
2. Node sürümünü kontrol et, npm install çalıştır, npm test ile sına.
3. .env dosyasını .env.example'dan oluştur. Ajan olarak [claude / codex / gemini / opencode / cursor] kullanacağım.
4. npm run ajan ile bağlantıyı dene, npm start ile başlat, iki adresin de açıldığını doğrula.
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

---

## English

**1. Install and make it mine**

```text
Install https://github.com/xsunseter-eng/zen-bahce on this computer.

1. Read README.en.md, belgeler/kurulum.md and belgeler/ajanlar.md.
2. Check the Node version, run npm install, then npm test.
3. Create .env from .env.example. My agent is [claude / codex / gemini / opencode / cursor].
4. Test the connection with npm run ajan, start with npm start, confirm both addresses open.
5. Then switch to AGENTS.md and, as the gardener, rewrite the site recipe for me:
   name [Northern Notebook], tagline [Maths, mountains and bread], author [Deniz],
   menu [Lessons, Books, Archive], mood [an old sea chart]. Translate the pages' visible text to English.
   Leave the result as a candidate; I will look before accepting.

Never expose the desk (8793) to the internet. Never ask me for passwords or keys. Ask before downloading anything or changing system settings.
```

**2. Build one from scratch**

```text
Build me a personal blog that I run in plain language. I write about lessons and hobbies.
IndieWeb and web 2.0 in spirit: my server, my files, my taste.

Writing: a calm, full-screen, keyboard-driven desk. Text splits into notebook cells; formulas and charts render as I type.
Reading: readers see only what I publish, at a separate address. The home page is a dry garden: each post is a stone,
rake lines bend around it, and stones gather moss as posts mature.
Agent: I can leave notes like %% chart: draw the speed curve %% in a draft. The agent never writes into my text directly;
its proposal appears live under the note, and I accept it or reject it with a reason.
Design: every page's look is a plain-language recipe file, and the code is compiled from it, including the menu, home page
and colours. The engine supplies data only and hard-codes no look. Changing one sentence changes only the matching lines.
Results arrive as candidates I can compare side by side and undo.
Consistency: colours live in one place; charts and figures inherit them. Check contrast, phone layout, keyboard use and
reduced motion on every change.
Safety: the desk is mine alone; no draft or note may leak through the reader site.

First explain the architecture briefly and ask at most three questions you cannot settle yourself. Then build it, try it in a
real browser and fix what you see. Do not claim to have tested what you did not test.
```
