<h1 align="center">🪨 Zen Bahçe</h1>

<p align="center"><b>A personal blog you write, and design, in plain sentences.</b><br>
You describe it, your coding agent writes the code, and you make the call.</p>

<p align="center"><a href="README.md">Türkçe</a> · <b>English</b></p>

<p align="center"><img src="belgeler/gorsel/kiyafetler.gif" width="860" alt="The same home page in eight outfits, from sand and night to 1998, terminal and newspaper"></p>

*Zen Bahçe* is Turkish for “Zen Garden”. Every stone on the home page is a post. Rake lines bend around the stones, and stones gather moss as posts mature. None of that is hard-coded; it comes from sentences like this one:

> *“Each post is a stone: a flat, rounded, slightly irregular pebble. Longer posts have larger stones. A stone gathers moss as its post matures.”*

Change the sentence and the page changes.

> [!NOTE]
> The interface, commands and starter pages are in Turkish. Agents handle that well: write your notes and recipes in English and ask yours to translate the pages' visible text. The desk's own labels live in `web/`.

## What you get

| | |
|---|---|
| **Desk** | Calm, full-screen, keyboard-driven. Text splits into notebook cells; formulas and charts render as you type. |
| **Garden** | A separate address for readers that only knows published copies. Atom and JSON feeds, backlinks and IndieWeb markup included. |
| **Gardener** | Your own coding agent. It carries out notes you leave in drafts and compiles your sentences into page code. |
| **Recipes** | Every look, including the menu, home page and colours, is a plain-language file. Code is compiled from it. |

<table><tr>
<td width="50%"><img src="belgeler/gorsel/m-defter.jpg" alt="The writing desk with a formula and a live chart"><br><sub>The desk: only your text on screen.</sub></td>
<td width="50%"><img src="belgeler/gorsel/m-oneri1.jpg" alt="A live chart proposal under a note, with accept and reject buttons"><br><sub>Proposals appear live under your note.</sub></td>
</tr></table>

## Install

You need Node.js 22.13+ and git. Developed and tested on Linux; macOS and WSL are untested, and native Windows is not supported.

```bash
git clone https://github.com/xsunseter-eng/zen-bahce.git
cd zen-bahce
npm install
npm run ornek     # optional sample garden
npm start
```

Desk: `http://127.0.0.1:8793` · Garden: `http://127.0.0.1:8791`

Connect your agent:

```bash
cp .env.example .env    # set BAHCE_AJAN=claude, codex, gemini, opencode, cursor or t3
npm run ajan            # checks the connection, changes nothing
```

Any other tool works through `BAHCE_AJAN_KOMUT=["tool","flag","{mesaj}"]`, where `{mesaj}` becomes the request. Without it, the request goes to standard input. You can also connect nothing: open your agent in this folder and say “Read AGENTS.md and do the open notes.”

Day-to-day use happened through T3 Code. For the other tools, tests confirm that the request arrives intact, but a full real job has not been run with each one.

> [!WARNING]
> Expose only the reader port (8791) to the internet, never the desk (8793). See [GUVENLIK.md](GUVENLIK.md).

## How it works

1. Leave a note in a draft, such as `%% grafik: load ratio by number of stages %%`, or change a sentence in a recipe.
2. Press `Ctrl+Enter`. Your agent opens in this folder and reads [AGENTS.md](AGENTS.md).
3. It never writes into your text or live pages. Text changes arrive as **proposals**, page changes as **candidates** you compare side by side.
4. Accept, or reject with a reason that the agent reads next time. Every compile can be undone.

Small requests stay small: only changed recipes are compiled, and a candidate that rewrites most of a file for a one-sentence change is refused. Colours live in one file, so changing the palette restyles every chart and figure without redrawing any. Contrast, external resources and reduced motion are checked automatically.

<p align="center"><img src="belgeler/gorsel/kanat.gif" width="560" alt="Interactive wing-flow figure: air over the wing speeds up as the angle grows"></p>

## anatomy is only an example

One sample figure was made with [anatomy](https://github.com/wheresryan22/anatomy), a separate MIT-licensed drawing skill. **This project does not depend on it.** It is not bundled, and the wing figure above uses plain canvas. A figure is just one self-contained HTML file, so you can use SVG, D3, p5.js, three.js or anything else you can inline. [TAKIMLAR.md](TAKIMLAR.md) (Turkish) shows how to add or remove a kit.

To install it anyway:

```bash
git clone --depth 1 https://github.com/wheresryan22/anatomy.git .claude/skills/anatomy
```

## Where to edit things

| You want to change | Say it to your agent, or open |
|---|---|
| Name, tagline, menu | `icerik/kod/site/site.json` |
| Colours, fonts, outfits | `icerik/kod/site/degiskenler.css` |
| Home page | `icerik/tarifler/ana.md`, then `icerik/kod/ana/` |
| Agent rules | `AGENTS.md` |
| Agent connectors | `src/ajan.mjs` |

Your writing lives in `icerik/`, `kaynaklar/` and `veri/`, none of which enter this repository.

## Ready-made prompts and guides

[PROMPT.md](PROMPT.md#english) has English prompts for installing this garden and for building your own from scratch. The detailed documents and [PDF guides](belgeler/pdf) are in Turkish.

## Who made this?

The idea, taste and decisions belong to the repository owner. Claude (Anthropic) wrote most of the code, sample posts and documentation in conversation with them. The garden's own agent wrote the home page from the Turkish recipe alone, without seeing the previous code. Measurements in the sample posts are illustrative.

[MIT](LICENSE) · [Third-party notices](UCUNCU_TARAF.md)
