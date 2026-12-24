# Güvenlik

[English](SECURITY.md)

## Sınırlar

- **İki ayrı kapı.** Okur (8791) yalnız yayımlanmış kopyaları sunar. Masa (8793) yazma yetkilidir ve **internete hiçbir zaman açılmaz**.
- **Masa varsayılan olarak yalnız bu bilgisayardan açılır.** Uzaktan erişim `BAHCE_SAHIP` ile Tailscale kimliğine bağlanır. Bilinmeyen alan adları ve tünel başlıkları reddedilir.
- **Figürler kum havuzunda çalışır.** Dışarıya bağlanamaz, masaya ulaşamazlar.
- **Notların okura gitmez.** `%% … %%` yayın kopyasından silinir; kapanmamış not yayını durdurur.
- **Fotoğraftaki konum silinir.**

## Bilmen gerekenler

- `BAHCE_MASA_HERKESE=1`, masayı ağındaki **herkese** açar. Yalnız önüne kendi kimlik denetimini koyduysan kullan.
- `BAHCE_KUMSUZ=1`, ajanın bakış tarayıcısını `--no-sandbox` ile açar. Tarayıcı yalnız kendi bahçeni açar ve dış ağı kapalıdır, ama figürdeki kötü niyetli kod tarayıcı açığı bulursa seni koruyan katman kalmaz. Mümkünse kum havuzunu çalışır hale getir.
- Ajanın, senin kullanıcı yetkilerinle çalışır. Dar izin ver; `kaynaklar/` içine güvenmediğin dosya koymadan önce düşün.
- `.env`, `icerik/`, `veri/`, `kaynaklar/` depoya girmez. Çatallarken bunu koru.

## Açık bildirmek

Herkese açık sorun kaydına ayrıntı yazma. Depodaki **Security → Report a vulnerability** yolunu kullan.
