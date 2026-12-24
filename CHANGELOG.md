# Changelog

Notable changes, newest first. Nothing has been tagged yet.

## Unreleased

### Added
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
