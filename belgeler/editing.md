# How do you change everything?

[Türkçe](duzenleme.md)

Short answer: with a sentence. This page shows which sentence ends up where, and which file to open if you prefer to edit by hand.

## Two layers: recipe and code

Everything visible exists twice. The **recipe** is plain language and is the source. The **code** comes from it. The engine only supplies data; even the stones, the rake lines and the menu are drawn by code compiled from a recipe.

```text
"Make the stones a touch bigger."
        ↓  recipe     icerik/tarifler/ana.md      (a sentence changes)
        ↓  code       icerik/kod/ana/sayfa.js     (only the lines that need it)
        ↓  candidate  compare old and new on the desk (you decide)
      live
```

| Target | Recipe | Code | What it describes |
|---|---|---|---|
| `site` | `tarifler/site.md` | `kod/site/` | name, menu, colours, looks, typefaces, top and bottom |
| `home` | `tarifler/ana.md` | `kod/ana/` | home page |
| `list` | `tarifler/liste.md` | `kod/liste/` | lessons, hobbies, archive, tags |
| `post` | `tarifler/yazi.md` | `kod/yazi/` | all posts |
| `missing` | `tarifler/yok.md` | `kod/yok/` | page not found |
| `page:<name>` | `tarifler/sayfalar/<name>.md` | `kod/sayfalar/<name>/` | a new page with its own address |
| `post:<post>` | `tarifler/yazilar/<post>.md` | `kod/yazilar/<post>/` | the look of one post |
| `figure:<name>` | `tarifler/figurler/<name>.md` | `figurler/<name>/` | one figure |

Folder and field names are Turkish; [AGENTS.md](../AGENTS.md) has a glossary at the end of §4b.

## Three ways

1. **Chat.** Tell your agent “show five recent posts on the home page”.
2. **Recipe.** Press `Ctrl+Shift+O` on the desk, change the sentence, press `Ctrl+Enter`.
3. **Note.** Leave `%% style: a calmer title %%` in a recipe or post.

All three produce a candidate. There, `Space` switches between old and new, `Enter` makes it live, `Delete` rejects it with a reason. The “Go back to the previous version” command undoes it.

## Real trials

These were said in this garden (in Turkish), and the agent did them:

| Said | Changed |
|---|---|
| Five recent posts are enough. | 1 line |
| Make the stones a touch bigger and the moss a bit paler. | 4 lines |
| In the menu, say “All posts” instead of Archive, and move Hobbies to the end. | only `site.json` |
| I also want a page at /zaman: my posts on a vertical line by year. | a new page with its own recipe |

![After three sentences: bigger stones and a changed menu, in the Turkish garden](gorsel/tr/a-deneme.jpg)

![The timeline page that one sentence produced, in the Turkish garden](gorsel/tr/a-zaman.jpg)

## Colours and looks

The only place for colours is `icerik/kod/site/degiskenler.css`. A look is written like this:

```css
[data-kiyafet="night"] {
  --ad: "Night";
  color-scheme: dark;
  --zemin: #14191a;
  --yuzey: #1d2425;
  --metin: #d8ddd8;
  /* … */
}
```

| Variable | Used for |
|---|---|
| `--zemin`, `--yuzey` | page ground; ground of cards and figures |
| `--metin`, `--ikincil` | main text; dates and descriptions |
| `--cizgi`, `--vurgu` | thin lines; links and buttons |
| `--seri-1` … `--seri-4` | data in charts and figures |
| `--tas`, `--yosun`, `--tirmik` | stone, moss and rake lines on the home page |
| `--yt-baslik`, `--yt-metin`, `--kose` | heading and reading typefaces, corner radius |

A sentence is enough for a new look: “Add a look called Autumn: not a brick ground but pale straw; the accent is dark pomegranate.” The check measures contrast between text and ground in every look (text at least 7, links at least 4.5) and sends back colours that fail.

Figures inherit these variables live. Changing the palette redraws no figure.

## Menu and sections

`icerik/kod/site/site.json`:

```json
"bolumler": [
  { "ad": "Lessons", "yol": "/lessons", "tur": "ders" },
  { "ad": "Books", "yol": "/books", "etiket": "book" },
  { "ad": "Celestial Mechanics", "yol": "/sky", "dizi": "Celestial Mechanics" },
  { "ad": "Archive", "yol": "/archive" }
]
```

`ad` is the name, `yol` the address. The filter is `tur` (type: `ders` lesson, `hobi` hobby, `not` note), `etiket` (tag) or `dizi` (series); with none, all posts appear. `"menu": false` keeps the address but hides it from the menu. Post types are fixed in the engine; use a tag instead of a new type.

## Language

```bash
npm run language -- tr    # or: en
```

This changes the desk, dates, number format, feeds and tag addresses. Starter pages you have not touched switch too. Pages you designed keep their text; the command names them, and your agent can translate them. Posts are never translated.

## Inside posts

A **chart** is drawn from plain text and updates as you type:

````text
```chart
title: Distance in free fall
x: time (s) 0..3
y: distance (m)
line "no air": 4.9x^2
points "measured": 1 4.8; 2 19.3
reference "ceiling": 44
```
````

`bars "average": V60 1.35; Aeropress 1.42` makes a comparison. At most four series.

| You write | You get |
|---|---|
| `$E = mc^2$`, `$$ … $$` | a formula |
| `[[Post Title]]` | a link between posts, and a backlink in the other one |
| `[^1]` | a footnote |
| `![[photo.webp\|Description\|small]]` | a photo; sizes: small, empty (wide), full |
| `![[figure:wing-flow\|Caption\|520]]` | a figure; the last number is the frame height |
| `%% chart: … %%` | a job for the agent |
| `%%! … %%` | a note only for you |

Kinds of note: `chart`, `figure`, `style`, `expand`, `fix`, `source`, `link`, `question`, or none. Notes never reach readers. An unclosed `%%` stops publishing.

The Turkish words (`grafik`, `çizgi`, `görsel`, …) work in an English garden too, and the other way round.

## Writing code by hand

You are free to. The cleanest way is the path your agent uses, because checks and undo come with it:

```bash
./bahce workshop home            # working copy of the recipe and code
# edit the files in veri/atolye/
./bahce check home               # until it says "OK."
./bahce view home                # take a picture
./bahce candidate home --summary "what changed"
```

The template language is small: `{{field}}`, `{{{raw}}}`, `{{#list}}…{{/list}}`, `{{#list:5}}…{{/list}}`, `{{^missing}}…{{/missing}}`. All fields are listed in [AGENTS.md](../AGENTS.md) §4b.
