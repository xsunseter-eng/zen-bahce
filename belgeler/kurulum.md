# Kurulum

[English](installation.md)

Sıfırdan çalışan bir bahçeye, sonra kendi sunucuna ve internete. Her adım kendi başına yeter; ilk bölümde durabilirsin.

## 1. Gerekenler

| Ne | Neden | Zorunlu mu |
|---|---|---|
| Node.js 22.13 ya da yenisi | Sunucu, derleme, SQLite okuma | Evet |
| git | Depoyu almak; içeriğinin kendi geçmişini tutmak | Evet |
| Bir kodlama ajanı | Notlarını ve sayfa tariflerini işlemek | Yazmak için hayır, doğal dille tasarım için evet |
| Chromium ya da Chrome | Ajanın yaptığı figüre bakabilmesi (`./bahce view`) | Önerilir |
| `pdftotext` (poppler) | `kaynaklar/` içindeki PDF'lerin okunması | İsteğe bağlı |

Linux'ta geliştirildi ve denendi. macOS'ta çalışması beklenir ama denenmedi. Windows'ta WSL kullan, o da denenmedi; `./bahce` bir kabuk betiğidir.

## 2. İlk çalıştırma

```bash
git clone https://github.com/xsunseter-eng/zen-bahce.git
cd zen-bahce
npm install
cp .env.example .env    # içinde BAHCE_DIL=tr yap: bahçe Türkçe başlar
npm run sample     # isteğe bağlı: altı yazı, üç figür ve notlu bir taslak
npm start
```

| Adres | Ne |
|---|---|
| `http://127.0.0.1:8793` | Yazı masası, yalnız sen |
| `http://127.0.0.1:8791` | Bahçe, okurun gördüğü |

Dili sonradan da değiştirebilirsin: `npm run language -- tr`.

Durdurmak için `Ctrl+C`. `npm run sample` var olan hiçbir dosyanın üstüne yazmaz. Örnekleri sonra silmek istersen yazıları masadan sil; dosyalar `icerik/cop/` klasörüne taşınır.

## 3. Bahçeyi kendinin yap

Masada `Ctrl+Shift+O` ile **Site** tarifini aç ve Kimlik bölümünü değiştir:

> Sitenin adı Kuzey Defteri. Alt başlığı: "Matematik, dağlar ve ekmek." Yazarı Deniz.

`Ctrl+Enter` ajana gönderir, sonuç aday olarak gelir. Ajansız yapmak istersen aynı bilgiyi `icerik/kod/site/site.json` dosyasına da elle yazabilirsin.

## 4. Ajanı bağla

`.env` dosyasında tek satır yeter (dosya yoksa: `cp .env.example .env`):

```bash
BAHCE_AJAN=claude      # ya da codex, gemini, opencode, cursor, t3
```

Sonra bağlantıyı sına ve sunucuyu yeniden başlat:

```bash
npm run agent
npm start
```

`npm run agent` hiçbir şeyi değiştirmez; ajandan yalnız durumu okumasını ister. Araç başına ayrıntı [ajanlar.md](ajanlar.md) dosyasındadır. Bağlamak istemezsen boş bırak: ajanını bu klasörde kendin açıp “açık notları yap” demen de yeter.

## 5. Kendi içeriğin nerede?

| Klasör | İçinde |
|---|---|
| `icerik/yazilar` | Taslakların, düz Markdown |
| `icerik/yayin` | Okurun gördüğü kopyalar, notlardan arındırılmış |
| `icerik/tarifler`, `icerik/kod` | Sayfaların doğal dildeki tarifi ve ondan çıkan kod |
| `icerik/figurler`, `icerik/medya` | Figürler, fotoğraf ve videolar |
| `kaynaklar/` | Ajana verdiğin ders notu, PDF, CSV, JSON, SQLite |
| `veri/` | Öneriler, adaylar, ajanın çalışma masası, geri alma geçmişi |

Bunların hiçbiri bu depoya girmez (`.gitignore`). `icerik/` kendi git geçmişini kendisi tutar. **Yedek için `icerik/`, `kaynaklar/`, `HAFIZA.md` ve `.env` yeter.**

## 6. Sunucuda sürekli çalıştırmak

Kullanıcı servisi olarak, `~/.config/systemd/user/zen-bahce.service`:

```ini
[Unit]
Description=Zen Bahce
After=network-online.target

[Service]
WorkingDirectory=%h/zen-bahce
ExecStart=/usr/bin/npm start
Restart=on-failure

[Install]
WantedBy=default.target
```

```bash
systemctl --user enable --now zen-bahce
loginctl enable-linger "$USER"
journalctl --user -u zen-bahce -f
```

`npm` başka yerdeyse `command -v npm` çıktısını kullan. Servis, ajan komutunu da bulabilmelidir; bulamazsa `[Service]` altına `Environment=PATH=…` ekle.

Docker imajı yok. Masa yalnız kendi bilgisayarından ya da senin Tailscale kimliğinden gelene güvenir, ajan da yanında çalışmalıdır; kap ikisini de bozar.

## 7. Masaya uzaktan erişmek

Masa varsayılan olarak yalnız çalıştığı bilgisayardan açılır. İki güvenli yol var.

**SSH tüneli**, ek ayar istemez:

```bash
ssh -L 8793:127.0.0.1:8793 -L 8791:127.0.0.1:8791 sunucun
```

**Tailscale**, sürekli erişim için. `.env`:

```bash
BAHCE_BAGLAN=127.0.0.1,100.x.y.z          # sunucunun Tailscale adresi
BAHCE_HOSTLAR=sunucu,sunucu.agin.ts.net   # kullanacağın adlar
BAHCE_SAHIP=sen@ornek.com                 # Tailscale oturum adın
```

Masa, bağlanan cihazın sahibini `tailscale whois` ile sorar ve yalnız `BAHCE_SAHIP` ile aynıysa açılır. Okur sayfasını ise ağındaki herkes görür. `BAHCE_SAHIP` boşken dışarıdan gelen herkes 403 alır.

## 8. İnternete açmak

**Dışarıya yalnız okur kapısı (8791) bağlanır. 8793 hiçbir zaman bağlanmaz.** Cloudflare Tunnel örneği, `~/.cloudflared/config.yml`:

```yaml
tunnel: TUNEL_KIMLIGI
credentials-file: /home/KULLANICI/.cloudflared/TUNEL_KIMLIGI.json
ingress:
  - hostname: blog.ornek.com
    service: http://127.0.0.1:8791
  - service: http_status:404
```

Sonra `icerik/site.json` dosyasına kalıcı adresini yaz; RSS ve kalıcı bağlantılar onu kullanır:

```json
{ "adres": "https://blog.ornek.com" }
```

Yanlışlıkla 8793'ü tünele bağlarsan masa, tünelin eklediği başlıkları görüp 403 döner. Bu yalnız emniyet kemeridir, güvenme.

### Ya da düz dosya yayınla

Dışarı açık sunucu istemiyorsan her şey evde kalsın, yalnız durağan dosyaları yükle:

```bash
npm run export -- --url https://blog.example.com
```

Sonuç `site/` klasöründedir (`--out` ile başka klasör seçilir). Adreste yol olabilir, örneğin `https://kullanici.github.io/blog`. Komut okurun bahçesini gezip bulduğunu yazar; bu yüzden taslak ve notlar çıkmaz. Bir yere varmayan bağlantıları listeler. Her yayından sonra yeniden çalıştır.

Sunucudan iki farkı var: güvenlik başlıkları `<meta>` etiketine dönüşür ve figürlerdeki yazı tipi için barındırıcının `Access-Control-Allow-Origin` göndermesi gerekir (GitHub Pages gönderir). Göndermezse figürler sistem yazı tipini kullanır.

## 9. Güncelleme

```bash
git pull
npm install
npm start
```

Yazıların, tariflerin ve sayfa kodun değişmez. `tohum/` yalnız eksik sayfaları ilk kez kurar.

## 10. Sorun çıkarsa

| Belirti | Neden ve çözüm |
|---|---|
| `Bağlı ajan yok` | `.env` içinde `BAHCE_AJAN` boş. Seç ve sunucuyu yeniden başlat |
| `Ajan komutu bulunamadı` | Araç kurulu değil ya da servisin `PATH`inde yok |
| `Ajan hata verdi` | `veri/ajan/son.log` dosyasına bak. Çoğunlukla araçta oturum açılmamıştır |
| Ajan “izin gerekiyor” deyip duruyor | [ajanlar.md](ajanlar.md) içindeki izin bölümü |
| `Yazı masası yalnız sahibine açık` | Uzaktan geliyorsun; 7. bölüm |
| `Bilinmeyen adres` (421) | Kullandığın adı `BAHCE_HOSTLAR`a ekle |
| `Could not take the picture` | Chromium yok ya da adı farklı: `BAHCE_CHROMIUM=google-chrome` |
| Sunucuda Chromium “No usable sandbox” diyor | Önce kullanıcı ad alanlarını aç. Olmuyorsa `BAHCE_KUMSUZ=1`; ne anlama geldiği [GUVENLIK.md](../GUVENLIK.md) içinde |
| `T3 sohbeti bağlanmamış` | `veri/t3_config.json` yok; [ajanlar.md](ajanlar.md#t3-code) |
| `kapısı kullanımda` | `BAHCE_OKUR` ya da `BAHCE_MASA` ile değiştir |
