# Changelog

Notable changes, newest first. Nothing has been tagged yet.

## Unreleased

### Changed
- **English is now the main language**, Turkish the second. The desk, starter pages, sample garden, dates, feeds, agent rules and documents exist in both.
- Existing gardens stay Turkish. `npm run language -- en` or `tr` switches a garden; `BAHCE_DIL` sets the language of a new one.
- `./bahce` has English command, option and target names, and its output is English. The Turkish names still work.
- Look ids in the starter pages are English (`night`, `newspaper`…). Your own pages are not changed.

### Added
- Note types, chart words, figure links and photo sizes in English, next to the Turkish ones.
- English README as the front page (Turkish: `README.tr.md`), English installation guide, contributing and security pages, issue forms.
- Setup steps for T3 Code, which were missing from the documentation.

### Fixed
- Links between posts showed as “not written yet” in the JSON feed.
- `npm test` failed in a fresh clone because it needed a build first. It now builds by itself.
- `npm install` changed `package-lock.json` in a fresh clone.
- A malformed address on the desk returned 500; it now returns 400.
- A port already in use now gives a message that says which setting to change.

## 0.1.0

First public version: writing desk, reader garden, recipes compiled to page code by your own agent, eight looks, charts, figures, feeds and IndieWeb markup.
