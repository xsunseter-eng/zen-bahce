# Changelog

Notable changes, newest first.

## Unreleased

### Added
- **[Change a sentence](https://xsunseter-eng.github.io/zen-bahce/change-a-sentence/)**, a page in the live demo: pick one of six sentences and see the home page before and after, with the recipe sentences and code lines that changed. The results were made beforehand by Claude Code; nothing is generated while you click.
- A 15-second recording of the desk at the top of the README, also as MP4 (`belgeler/gorsel/cumle.mp4`).

## 0.2.0 (2026-12-24)

First tagged release.

### Changed
- **English is now the main language**, Turkish the second. The desk, starter pages, sample garden, dates, feeds, agent rules and documents exist in both.
- Existing gardens stay Turkish. `npm run language -- en` or `tr` switches a garden; `BAHCE_DIL` sets the language of a new one.
- `./bahce` has English command, option and target names, and its output is English. The Turkish names still work.
- Look ids in the starter pages are English (`night`, `newspaper`…). Your own pages are not changed.

### Added
- **Live demo** in both languages: https://xsunseter-eng.github.io/zen-bahce/
- **Static export:** `npm run export` writes the readers' garden as plain files, also under a path. Drafts, notes and the desk stay out.
- `?look=night` at the end of an address opens the garden in that look.
- Guide to writing on the desk: every key, note kinds, photos, sentences to try.
- Note types, chart words, figure links and photo sizes in English, next to the Turkish ones.
- English README as the front page (Turkish: `README.tr.md`), English installation guide, contributing and security pages, issue forms.
- Setup steps for T3 Code, which were missing from the documentation.

### Fixed
- Links between posts showed as “not written yet” in the JSON feed.
- `npm test` failed in a fresh clone because it needed a build first. It now builds by itself.
- `npm install` changed `package-lock.json` in a fresh clone.
- A malformed address on the desk returned 500; it now returns 400.
- A port already in use now gives a message that says which setting to change.

## 0.1.0 (not tagged)

First public version: writing desk, reader garden, recipes compiled to page code by your own agent, eight looks, charts, figures, feeds and IndieWeb markup.
