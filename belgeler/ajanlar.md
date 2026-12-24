# Ajanlar: hangi araçla olursa olsun aynı Bahçıvan

[English](agents.md)

Bahçıvan bir program değil, bir **iş tanımıdır**. Kuralları [AGENTS.md](../AGENTS.md) dosyasında, elleri `./bahce` komutundadır. Dosya okuyabilen, kabuk komutu çalıştırabilen her kodlama ajanı bu işi yapabilir.

## Nasıl çalışır?

1. Masada `Ctrl+Enter` dersin.
2. Sunucu, isteği seçtiğin aracın komutuna verir. İstekler sıraya girer; iki ajan aynı anda çalışmaz.
3. Araç bu klasörde açılır, `AGENTS.md`yi okur, `./bahce` ile notu ya da tarifi alır.
4. Yaptığını **öneri** ya da **aday** olarak bırakır. Karar masanda belirir.

Son çalışmanın çıktısı `veri/ajan/son.log` dosyasındadır.

## Desteklenen araçlar

| Araç | `.env` | Kuralları nereden okur | Hazır izin dosyası |
|---|---|---|---|
| Claude Code | `BAHCE_AJAN=claude` | `CLAUDE.md` → `AGENTS.md` | `.claude/settings.json` |
| Codex CLI | `BAHCE_AJAN=codex` | `AGENTS.md` | komuttaki `workspace-write` kum havuzu |
| Gemini CLI | `BAHCE_AJAN=gemini` | `GEMINI.md` → `AGENTS.md` | `ajanlar/gemini.toml` |
| OpenCode | `BAHCE_AJAN=opencode` | `AGENTS.md` | `opencode.json` |
| Cursor CLI | `BAHCE_AJAN=cursor` | `.cursor/rules/bahce.mdc` | `.cursor/cli.json` |
| T3 Code | `BAHCE_AJAN=t3` | `AGENTS.md` | T3 sohbetinin kendi izinleri |
| GitHub Copilot, Cline, Aider | elle | `.github/copilot-instructions.md`, `.clinerules`, `.aider.conf.yml` | aracın kendisi |
| Başka her şey | `BAHCE_AJAN_KOMUT` | `AGENTS.md`yi oku demen yeter | aracın kendisi |

> **Ne kadar denendi?** Günlük kullanım T3 Code içindeki bir ajanla yapıldı. Öteki bağlayıcılarda iletinin doğru komuta, bozulmadan ve doğru klasörde ulaştığı otomatik testle sınanıyor; ama her araçla baştan sona gerçek bir iş yapılmadı. Araçların seçenekleri değişebilir. İlk iş `npm run agent` çalıştır; takılırsan sorun bildir.

## Listede olmayan bir araç

Komutu JSON dizisi olarak yaz. `{mesaj}` geçen yere istek konur; geçmiyorsa istek standart girdiye yazılır.

```bash
BAHCE_AJAN_KOMUT=["benim-ajanim","--sessiz","{mesaj}"]
```

Kalıcı eklemek istersen `src/ajan.mjs` içindeki `HAZIR` listesine tek satır yaz.

## T3 Code

T3 Code isteği açık bir sohbete alır, bu yüzden sohbetin kimliğini bilmesi gerekir. Bu klasörde bir sohbet aç ve kimliğini `veri/t3_config.json` dosyasına yaz:

```json
{ "thread_id": "SOHBET_KIMLIGI" }
```

Sunucu `t3 thread send` komutunu çalıştırır. Komut ya da veri klasörü başka yerdeyse `.env` içinde `T3_BIN` ve `T3_BASE_DIR` (varsayılan `~/.t3`) ver. `npm run agent` T3'ü sınamaz; masadan bir not gönder.

## Elle çalışmak

Hiçbir şey bağlamadan da olur. Aracını bu klasörde aç ve söyle:

```text
AGENTS.md'yi oku, ./bahce status ile bekleyen işlere bak ve açık notları yap.
```

## İzinler

Ajanın ihtiyacı olan üç şey vardır, fazlası yoktur:

- `./bahce …` çalıştırmak,
- `veri/atolye/` içine yazmak,
- figür betiği için `node veri/atolye/…` çalıştırmak.

`icerik/` klasörüne yazması gerekmez ve hazır izin dosyaları mümkün olan yerde bunu engeller. Ajan yine de kurallar dışına çıkarsa: yazıların `icerik/` git geçmişinde durur, elle değiştirilmiş sayfa kodunu `./bahce status` bildirir.

Aracını “her şeye izin ver” kipinde çalıştırma. Kaynak dosyalarındaki ya da web sayfalarındaki metin ajanı kandırmaya çalışabilir; dar izin bu yüzden vardır.

**Codex notu:** kum havuzunda `./bahce view` tarayıcı açamayabilir. O zaman ajan “gözle bakılmadı” der; adayı masada kendin gör.

## Hangi model?

Yazı notları için orta boy bir model yeter. Etkileşimli figürler ve sayfa tasarımı için güçlü bir model ve yüksek düşünme düzeyi belirgin fark yaratıyor: ilk figürlerimiz düşük düzeyle sönük çıkmıştı. Görüntü okuyabilen bir model seç, çünkü Bahçıvan yaptığına bakıp düzeltir.

## Bahçıvan'ı değiştirmek

- **Üslubu ve öncelikleri:** `AGENTS.md`. Yalnız burayı değiştir; öteki dosyalar oraya yönlendirir.
- **Sana özel tercihler:** “Bunu hafızana yaz: başlıklarda ünlem kullanma” de. `HAFIZA.md` dosyasına geçer, 3000 karakterle sınırlıdır.
- **Reddetmek de öğretir:** ret nedenini yaz. Sonraki denemede ilk onu okur.
