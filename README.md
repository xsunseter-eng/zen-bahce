<h1 align="center">🪨 Zen Bahçe</h1>

<p align="center"><b>A personal blog you write, and design, in plain sentences.</b><br>
You describe it, your own coding agent writes the code, and you make the call.</p>

<p align="center">
<a href="https://github.com/xsunseter-eng/zen-bahce/actions/workflows/test.yml"><img src="https://github.com/xsunseter-eng/zen-bahce/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
<img src="https://img.shields.io/badge/node-%E2%89%A5%2022.13-3f6425" alt="Node 22.13 or newer">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3f6425" alt="MIT licence"></a>
</p>

<p align="center"><b>English</b> · <a href="README.tr.md">Türkçe</a></p>

<p align="center"><img src="belgeler/gorsel/cumle.gif" width="860" alt="A sentence is typed into the home page recipe: turn the garden into a still pond. The current page and the candidate are compared, the candidate is accepted, and the stones have become lily pads"><br><sub>Recorded on the real desk. The agent's part is cut: Claude Code had made this pond beforehand, from the same sentence.</sub></p>

<p align="center"><b><a href="https://xsunseter-eng.github.io/zen-bahce/">▶ Open the live demo</a> · <a href="https://xsunseter-eng.github.io/zen-bahce/change-a-sentence/">Change a sentence yourself</a></b><br><sub>No sign-up. Try six ready-made sentences, move the figures, change the look. The desk and the agent run on your own computer.</sub></p>

<p align="center">
<a href="#install">Install</a> · <a href="#your-first-ten-minutes">First ten minutes</a> · <a href="#how-it-works">How it works</a> · <a href="#pick-your-agent">Agents</a> · <a href="#limits">Limits</a> · <a href="CONTRIBUTING.md">Contribute</a>
</p>

---

Zen Bahçe is Turkish for “Zen garden”. It is a self-hosted blog: your server, your Markdown files, no account. Every stone on the home page is a post. Rake lines bend around the stones, and stones gather moss as posts mature. The engine knows nothing about stones. The page comes from a text file with sentences like this one:

> *“Each post is a stone: a flat, rounded, slightly irregular pebble. Longer posts have larger stones. A stone gathers moss as its post matures.”*

Change the sentence, and your agent changes the page. You switch between the old and the new page, then decide. Nothing goes live before that.

The interface is English, with Turkish as a second language. [Changing it](#language) takes one command.

## What you get

| | |
|---|---|
| **Desk** | A calm, full-screen writing page driven by the keyboard. Text splits into notebook cells; formulas and charts render as you type. |
| **Garden** | A separate address for readers. It only knows published copies. Atom and JSON feeds, backlinks and IndieWeb markup are included. |
| **Gardener** | Your own coding agent. It carries out the notes you leave in drafts and turns recipes into page code. |
| **Recipes** | The menu, home page, colours and every other look are described in plain-language files. Code is compiled from them. |

<table><tr>
<td width="50%"><img src="belgeler/gorsel/m-oneri1.jpg" alt="A chart proposal shown live under a note, with accept and reject buttons"><br><sub>You left a note asking for a chart. The proposal appears under it, live. Accept, or reject with a reason.</sub></td>
<td width="50%"><img src="belgeler/gorsel/m-aday2.jpg" alt="The home page with recent posts as cards, and buttons that switch between the current page and the candidate"><br><sub>You asked for recent posts as cards. Switch between the current page and the candidate, then decide.</sub></td>
</tr></table>

## Eight looks, eight sentences

<p align="center"><img src="belgeler/gorsel/kiyafetler.gif" width="860" alt="The same home page in eight looks, from sand and night to 1998, terminal and newspaper"></p>

Same posts, same HTML. Each look was written as a sentence in the recipe. Click one to see it live:

| Look | In the recipe |
|---|---|
| [Sand](https://xsunseter-eng.github.io/zen-bahce/?look=varsayilan) | Pale grey-green sand, almost black text, moss green links. |
| [Night](https://xsunseter-eng.github.io/zen-bahce/?look=night) | Very dark greenish black ground, off-white text, light moss accent. |
| [2006](https://xsunseter-eng.github.io/zen-bahce/?look=2006) | Light blue sky, white paper, a glossy blue header, orange stones. |
| [Starry 98](https://xsunseter-eng.github.io/zen-bahce/?look=starry-98) | Starry black sky, a navy table in the middle, bevelled frames, yellow headings. |
| [Terminal](https://xsunseter-eng.github.io/zen-bahce/?look=terminal) | Green phosphor on a black screen, monospaced type, faint scan lines. |
| [Window 95](https://xsunseter-eng.github.io/zen-bahce/?look=window-95) | Teal desktop, a grey bevelled window, a navy title bar with three buttons. |
| [Newspaper](https://xsunseter-eng.github.io/zen-bahce/?look=newspaper) | Cream paper, a large centred serif name, double rules, a two-column news layout. |
| [Candy 2002](https://xsunseter-eng.github.io/zen-bahce/?look=candy-2002) | Lilac-pink sky, round white bubbles, dotted pink frames, a pill-shaped menu. |

Charts and figures change with them. A figure never says “brick” or “blue”; it says “first series colour”.

## Install

You need Node.js 22.13 or newer and git. An agent is optional: writing and publishing work without one.

```bash
git clone https://github.com/xsunseter-eng/zen-bahce.git
cd zen-bahce
npm install
npm run sample    # optional: a sample garden, six posts and a draft
npm start
```

| Address | What |
|---|---|
| `http://127.0.0.1:8793` | The desk, only for you |
| `http://127.0.0.1:8791` | The garden, what readers see |

Stop it with `Ctrl+C`. Developed and tested on Linux. macOS and WSL are untested; native Windows is not supported.

You can also let your agent install it: paste the first prompt in [PROMPT.md](PROMPT.md). Running on a server, remote access, a public address, updates and troubleshooting: [installation guide](belgeler/installation.md).

> [!WARNING]
> Expose only the garden (8791) to the internet, never the desk (8793). The desk can write. See [SECURITY.md](SECURITY.md).

### Publish as plain files

Readers do not need the server. This writes the garden as static files for GitHub Pages, Netlify or any web host:

```bash
npm run export -- --url https://blog.example.com    # writes site/
```

Only what readers can already see is written: no drafts, no notes, no desk. Run it again after you publish. The [live demo](https://xsunseter-eng.github.io/zen-bahce/) is made this way.

## Your first ten minutes

1. **Connect your agent.** In a second terminal:
   ```bash
   cp .env.example .env    # set BAHCE_AJAN=claude, codex, gemini, opencode or cursor
   npm run agent           # checks the connection, changes nothing
   ```
   Then restart `npm start`, because `.env` is read at startup.
2. **Try a note.** On the desk press `Ctrl+O` and open *Why Rockets Have Stages*, a sample draft with three notes waiting. `Ctrl+Enter` sends them to your agent.
3. **Decide.** Proposals appear under the notes. `Ctrl+J` jumps to the next one; accept or reject.
4. **Change the design.** Press `Ctrl+Shift+O`, open *Home page*, edit a sentence, press `Ctrl+Enter`.
5. **Publish** a post with `Ctrl+Shift+Enter`.

## How it works

```mermaid
flowchart LR
  Y([You]) -->|text and notes| M[Desk]
  Y -->|a sentence| T[Recipe]
  M --> A{{Gardener<br>your agent}}
  T --> A
  A -->|proposal| K{Your decision}
  A -->|page candidate| K
  K -->|accept| C[(icerik/)]
  K -->|reject, with a reason| A
  C -->|published posts only| O[Readers' garden]
```

You leave a note where you do not want to stop writing:

```text
%% chart: payload fraction by number of stages, roughly %%
%% question: what delta-v does a trip to the Moon need? %%
```

By its rules the agent never writes into your text or live pages. Text changes arrive as **proposals**, page changes as **candidates**. The ready-made permission files enforce this where the tool allows it.

**Why a small request does not wreck the site**

- The recipe behind each compiled page is kept, so only changed recipes are compiled.
- If one sentence changed but most of the code was rewritten, the candidate is refused.
- Colours live in one file. Charts and figures inherit them, so a new palette redraws nothing.
- Contrast, external resources, broken templates and reduced motion are checked on every candidate.
- The state before each compile is kept, so you can go back.

The check spares no one. This is how it sent back the first version of Window 95 (`metin` is text, `zemin` ground, `vurgu` accent):

```text
Window 95: --metin / --zemin contrast is 4.4, at least 7 is needed
Window 95: --vurgu / --zemin contrast is 2.8, at least 4.5 is needed
```

These were real requests to the garden's agent:

| Request (made in Turkish) | What changed |
|---|---|
| “Five recent posts are enough.” | 1 line of code |
| “Make the stones a touch bigger and the moss a bit paler.” | 4 lines |
| “In the menu, say ‘All posts’ instead of ‘Archive’.” | only the menu setting |
| “I want a page at /zaman with my posts on a timeline.” | a new page with its own recipe |
| “Make it a little warmer. Do not touch Night and 2006.” | only the colour file; figures followed by themselves |
| Rejected with a reason: “No italics.” | the next candidate had no italics |

## Pick your agent

The gardener is a job description, not a program: its rules are in [AGENTS.md](AGENTS.md) and its hands are the `./bahce` command.

| Tool | Setting |
|---|---|
| Claude Code | `BAHCE_AJAN=claude` |
| Codex CLI | `BAHCE_AJAN=codex` |
| Gemini CLI | `BAHCE_AJAN=gemini` |
| OpenCode | `BAHCE_AJAN=opencode` |
| Cursor CLI | `BAHCE_AJAN=cursor` |
| T3 Code | `BAHCE_AJAN=t3`, plus [one small file](belgeler/installation.md#t3-code) |
| Any other tool | `BAHCE_AJAN_KOMUT=["tool","flag","{message}"]` |
| Not connected | Open your agent in this folder: “Read AGENTS.md and do the open notes.” |

**How far this is tested:** daily use was with T3 Code. For the other tools, tests with stand-in commands confirm that the request arrives intact. A full real job has not been run with each of them. If you try one, [tell us how it went](https://github.com/xsunseter-eng/zen-bahce/issues/new/choose).

Your agent runs with your own account and usage limits for that tool. Unless you use a local model, what it reads is sent to the model's provider.

## Inside a post

<p align="center"><img src="belgeler/gorsel/kanat.gif" width="560" alt="Interactive wing figure: air above the wing speeds up as the angle grows"><br><sub>An interactive figure. The lines are computed, not drawn by hand.</sub></p>

Charts are written as plain text; colours, axes and a data table come with them:

````text
```chart
title: Where does theory really break?
x: angle of attack (deg) 0..18
y: C_L
line "thin airfoil theory": 0.1097x
line "illustrative real wing": 0 0; 4 0.42; 8 0.82; 14 1.2; 18 0.8
```
````

Photos, video, iPhone HEIC files, KaTeX formulas, footnotes and `[[links between posts]]` work too. Location data is removed from photos.

A figure is one self-contained HTML file, so it can be made with SVG, canvas, D3, p5.js, three.js or anything you can inline. One sample figure was made with [anatomy](https://github.com/wheresryan22/anatomy), a separate MIT-licensed drawing skill. **It is only an example.** This project does not depend on it or bundle it. [KITS.md](KITS.md) shows how to add or remove a drawing kit.

## Is this for you?

**Probably yes**, if you like owning your files, want a site that looks like nobody else's, and already use a coding agent.

**Probably not**, if you need any of these:

- **Comments, newsletters, members or several authors.** Ghost and WordPress do that.
- **Zero maintenance.** A hosted service such as Bear is simpler.

## Limits

- File, field and CSS variable names are Turkish (`icerik/`, `{{baslik}}`, `--zemin`), and so are the code comments. [AGENTS.md](AGENTS.md) has a glossary.
- Changing the language does not translate your posts or the pages you designed.
- Notebook cells show code but do not run it. There are no comments or webmentions.
- Post types (lesson, hobby, note) are fixed. Use tags for new sections.
- The phone layout was checked at phone width in a browser, not on a real phone.
- Results depend on your agent. That is why every change waits for your approval.

## Keys

`Alt+N` new post · `Ctrl+O` open · `Ctrl+M` note to the agent · `Ctrl+P` preview · `Ctrl+Enter` send to the agent · `Ctrl+Shift+Enter` publish · `Esc` then `?` cell keys · [all of them](belgeler/writing.md)

## Language

A new garden is English. For Turkish, set `BAHCE_DIL=tr` in `.env` before the first start, or switch at any time:

```bash
npm run language -- tr    # back to English: en
```

The desk, dates, number format and feeds follow. Starter pages you have not touched switch as well; pages you designed keep their text.

## Where things live

| You want to change | Ask your agent, or open |
|---|---|
| Name, tagline, menu | `icerik/kod/site/site.json` |
| Colours, fonts, looks | `icerik/kod/site/degiskenler.css` |
| Home page | `icerik/tarifler/ana.md`, then `icerik/kod/ana/` |
| Agent rules | `AGENTS.md` |

Your own content lives in `icerik/`, `kaynaklar/` and `veri/`. Git ignores all three here, so updates do not touch your writing.

## Read more

| | |
|---|---|
| [Installation](belgeler/installation.md) | Server, remote access, public address, updates, troubleshooting |
| [Writing on the desk](belgeler/writing.md) | Cells, every key, notes, photos, sentences to try |
| [Agents](belgeler/agents.md) | Each tool, permissions, what has been tested |
| [Editing everything](belgeler/editing.md) | Recipes, colours, menu, charts, page code |
| [Drawing kits](KITS.md) | anatomy as an example, and how to connect your own |
| [Ready-made prompts](PROMPT.md) | Copy, fill in, give to your agent |
| PDF guides | [Illustrated guide](belgeler/pdf/1-illustrated-guide.pdf) · [Installation and agents](belgeler/pdf/2-installation-and-agents.pdf) · [Editing and drawing kits](belgeler/pdf/3-editing-and-kits.pdf) |
| [Changelog](CHANGELOG.md) | What changed |

## Contributing

Contributions are welcome in English or Turkish. Real runs with different agents, macOS and WSL reports, and checks on real phones would help most. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Who made this?

The idea, taste and decisions belong to the repository owner. Claude (Anthropic) wrote most of the code, sample posts and documentation in conversation with them. The garden's own agent wrote the home page from the Turkish recipe alone, without seeing the previous code. Measurements in the sample posts are illustrative.

[MIT](LICENSE) · [Third-party notices](UCUNCU_TARAF.md)
