# Motoru geliştirmek

[English](CONTRIBUTING.md)

Bu belge blogu kullanan değil, **motorun kodunu değiştiren** kişi ve ajanlar içindir. Blogun ajanı `AGENTS.md`yi izler ve `src/`ye dokunmaz.

```bash
npm install
npm test            # önce derler, sonra sınar; testler dist/ kullanır
npm start           # derler ve çalıştırır
npm run pdf         # belgeler/pdf/ klasörünü yeniden üretir (Chromium gerekir)
```

| Dosya | İş |
|---|---|
| `src/server.mjs` | İki kapı: okur ve masa. Kimlik denetimi, CSP, medya |
| `src/depo.mjs` | Dosya deposu: taslak, yayın, öneri |
| `src/tasarim.mjs` | Tarif → kod düzeni: atölye, denetim, aday, geri alma |
| `src/sayfalar.mjs`, `src/sablon.mjs` | Sayfa verisi ve şablon dili. Görünüş yoktur |
| `src/grafik.mjs`, `src/isle.mjs`, `src/metin.mjs` | Grafik blokları, Markdown, notlar |
| `src/ajan.mjs` | Ajan bağlayıcıları |
| `src/bahce.mjs`, `src/bakis.mjs` | `./bahce` komutu ve tarayıcıyla görüntü alma |
| `src/dil.mjs`, `src/dil-tr.mjs` | Dil: kaynak cümleler İngilizce, sözlük Türkçe |
| `web/` | Yazı masası (CodeMirror 6) |
| `tohum/` | Yeni bahçenin ilk tarif ve kodları (İngilizce); `tohum/tr/` yalnız Türkçede farklı olan dosyalar |
| `ornek/`, `ornek/tr/` | `npm run sample` içeriği, iki dilde; `ornek/demo/` canlı demonun ek sayfası |
| `araclar/disa-aktar.mjs`, `araclar/demo.mjs` | Durağan dışa aktarma ve onunla kurulan canlı demo (`npm run demo`) |

## İlkeler

1. **Motorda görünüş olmaz.** Sayfada görünen her şey tariften çıkar. Yeni bir görünüş istiyorsan `tohum/`daki tarifi ve kodu değiştir, `src/`yi değil.
2. **Okur kapısı yalnız yayını bilir.** Taslak, not ve masa dosyası oradan hiçbir yoldan çıkmamalı; testler bunu sınar.
3. **Ajan karar vermez.** Metne giden yol öneri, sayfaya giden yol adaydır.
4. **Bağımlılıklar derlemede kalır.** Çalışan sunucu `dist/` dışında paket istemez.
5. Yeni davranış yeni testle gelir.
6. **Kullanıcının gördüğü cümle `` _`…` `` içinde İngilizce yazılır**, Türkçesi `src/dil-tr.mjs`ye eklenir. Eksik kalırsa test durdurur.

`build.mjs` içinde CodeMirror için küçük bir onarım vardır; paket güncellenip kalıp bulunamazsa derleme bilerek durur ve nedenini söyler.
