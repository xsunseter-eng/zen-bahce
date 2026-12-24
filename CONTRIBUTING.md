# Contributing

[Türkçe](#türkçe)

Thank you for looking. Issues and pull requests are welcome in English or Turkish. Questions and ideas fit well in [Discussions](https://github.com/xsunseter-eng/zen-bahce/discussions). Everyone follows the [code of conduct](CODE_OF_CONDUCT.md).

## What helps most

These are known gaps, not promises:

- **Real agent runs.** The connectors are tested with stand-in commands only. Run a note and a page change with your tool, then open an *Agent report* issue. A failure is as useful as a success.
- **macOS and WSL.** Nobody has reported a run yet.
- **Real phones.** The layout was checked only at phone width in a desktop browser.
- **Another language.** See below; open an issue first so we agree on the approach.
- **Documentation** that confused you, in either language.

## Set up

You need Node.js 22.13+ and git.

```bash
npm install
npm test          # builds, then runs all tests
npm run sample    # sample garden
npm start
```

Names and comments in the code are Turkish. This map is enough to find your way:

| File | Job |
|---|---|
| `src/server.mjs` | The two ports: garden and desk. Access control, CSP, media |
| `src/depo.mjs` | File storage: drafts, published copies, proposals |
| `src/tasarim.mjs` | Recipe to code: workshop, checks, candidates, undo |
| `src/sayfalar.mjs`, `src/sablon.mjs` | Page data and template language. No looks here |
| `src/grafik.mjs`, `src/isle.mjs`, `src/metin.mjs` | Chart blocks, Markdown, notes |
| `src/ajan.mjs` | Agent connectors |
| `src/bahce.mjs`, `src/bakis.mjs` | The `./bahce` command and browser screenshots |
| `src/dil.mjs`, `src/dil-tr.mjs` | Language: source sentences are English, the dictionary is Turkish |
| `web/` | The desk (CodeMirror 6) |
| `tohum/` | Recipes and code a new garden starts with; `tohum/tr/` holds only the files that differ in Turkish |
| `ornek/`, `ornek/tr/` | The sample garden in both languages; `ornek/demo/` is the extra page of the live demo |
| `araclar/disa-aktar.mjs`, `araclar/demo.mjs` | Static export, and the live demo built with it (`npm run demo`) |

## Rules of the engine

1. **No looks in the engine.** Whatever readers see comes from a recipe. Change `tohum/`, not `src/`.
2. **The garden knows only published copies.** No draft, note or desk file may leak through 8791. Tests check this.
3. **The agent does not decide.** Text goes through proposals, pages through candidates.
4. **Dependencies stay in the build.** The running server needs nothing outside `dist/`.
5. **New behaviour comes with a new test.**
6. Do not loosen the desk's access control.
7. **Sentences people see are written in English inside `` _`…` ``**, with the Turkish added to `src/dil-tr.mjs`. A test fails if one is missing. Output of `./bahce` is English only.

**Using a coding agent?** `AGENTS.md` turns agents into the blog's gardener, who must not touch `src/`. Tell yours: “I am working on the engine. Follow CONTRIBUTING.md instead of AGENTS.md.” You are responsible for what you submit, so read it and run it first.

## Adding a language

1. Copy `src/dil-tr.mjs`, translate the right-hand sides and register it in `src/dil.mjs`.
2. Put the starter files that differ into `tohum/<code>/`: recipes, `kabuk.html`, `site.json`, the page templates and `degiskenler.css`.
3. Optionally add sample posts in `ornek/<code>/`.
4. Extend `test/dil.test.mjs`.

## Pull requests

- One topic per pull request. Open an issue first for anything large.
- Say what you tested and what you did not.
- Include a screenshot if something visible changed.
- Never include your own `icerik/`, `veri/`, `kaynaklar/` or `.env`.
- Contributions are accepted under the [MIT licence](LICENSE).

## Conduct

Be kind and specific. Criticise the work, not the person. Harassment, insults and sharing someone's private information are not accepted; such comments are removed and repeat behaviour is blocked.

---

## Türkçe

Sorun bildirimi ve katkılar Türkçe ya da İngilizce olabilir.

**En çok işe yarayacaklar:** kendi ajanınla baştan sona gerçek bir deneme (başarısız olsa da), macOS ve WSL denemesi, gerçek telefonda bakış, yeni bir dil (önce sorun kaydı aç, yolu birlikte seçelim), seni şaşırtan belgeler.

Motorun haritası ve ilkeleri [GELISTIRME.md](GELISTIRME.md) içinde. Kısaca:

- `npm test` hem derler hem sınar. Yeni davranış yeni testle gelir.
- Her istek tek konu olsun. Neyi denediğini, neyi denemediğini yaz. Görünen bir şey değiştiyse görüntü ekle.
- Ajanla çalışıyorsan söyle: “Motoru geliştiriyorum. AGENTS.md yerine GELISTIRME.md'yi izle.” Gönderdiğinden sen sorumlusun; önce oku ve çalıştır.
- Kendi `icerik/`, `veri/`, `kaynaklar/` klasörlerini ve `.env` dosyanı ekleme.
- Katkılar [MIT](LICENSE) lisansıyla kabul edilir.

**Davranış:** nazik ve açık ol. Kişiyi değil işi eleştir. Taciz, hakaret ve başkasının özel bilgisini paylaşmak kabul edilmez; böyle yorumlar silinir, sürdüren engellenir.
