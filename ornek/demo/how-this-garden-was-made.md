---
baslik: "How This Garden Was Made"
tur: "sayfa"
olgunluk: "ağaç"
etiketler: []
ozet: "What is live in this demo, the sentence behind each look, and what the agent changed when it was asked."
olusturma: "2026-12-24T10:00:00.000Z"
yayin: "2026-12-24T10:00:00.000Z"
---

This is a live demo of [Zen Bahçe](https://github.com/xsunseter-eng/zen-bahce), a blog you write, and design, in plain sentences. You can read everything, move the figures and change the look.

The writing desk and the agent are not here, because they run on your own computer. The posts are samples and their measurements are illustrative.

## Eight looks, eight sentences

Same posts, same HTML. Each look comes from a sentence like these. Click a name to put it on:

| Look | What the recipe says |
|---|---|
| [Sand](/?look=varsayilan) | Pale grey-green sand, almost black text, moss green links. |
| [Night](/?look=night) | Very dark greenish black ground, off-white text, light moss accent. |
| [2006](/?look=2006) | A nod to the web 2.0 days: light blue sky, white paper, a glossy blue header, orange stones. |
| [Starry 98](/?look=starry-98) | Starry black sky, a navy table in the middle, bevelled frames, yellow headings, an “under construction” strip at the bottom. |
| [Terminal](/?look=terminal) | Green phosphor on a black screen, monospaced type, faint scan lines. A > before headings, links in square brackets. |
| [Window 95](/?look=window-95) | Teal desktop, a grey bevelled window, a navy title bar with three buttons on its right. |
| [Newspaper](/?look=newspaper) | Cream paper, a large centred serif name, double rules, a two-column news layout. |
| [Candy 2002](/?look=candy-2002) | Lilac-pink sky, round white bubbles, dotted pink frames, a pill-shaped menu. |

Figures change clothes too. A figure never says “brick” or “blue”; it says “first series colour”, and the site supplies the colour. Pick a look, then open [How a Wing Bends Air](/how-a-wing-bends-air).

## What happens when you ask

Try it on [Change a sentence](/change-a-sentence): six sentences, each with the page before and after.

These were real requests to one garden's agent, made in Turkish:

| Request | What changed |
|---|---|
| “Five recent posts are enough.” | 1 line of code |
| “Make the stones a touch bigger and the moss a bit paler.” | 4 lines |
| “Make it a little warmer. Do not touch Night and 2006.” | only the colour file; figures followed by themselves |
| Rejected with a reason: “No italics.” | the next candidate had no italics |

Nothing goes live by itself. You switch between the current page and the candidate, then decide:

![[desk-candidate-A1|The home page with recent posts as cards, waiting for a decision]]

While you write, you leave a note such as `%% chart: payload by number of stages %%` and carry on. The answer appears under the note:

![[desk-proposal-A1|A chart proposed under a note, with accept and reject]]

## The check says no

Contrast is measured in every look. This is how the check sent back the first version of Window 95:

```text
Window 95: --metin / --zemin contrast is 4.4,
           at least 7 is needed
Window 95: --vurgu / --zemin contrast is 2.8,
           at least 4.5 is needed
```

(`metin` is text, `zemin` is ground, `vurgu` is accent.)

## Your own garden

The [installation steps](https://github.com/xsunseter-eng/zen-bahce#install) take five commands. This demo itself is plain files, made with `npm run export`.
