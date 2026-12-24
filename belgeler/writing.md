# Writing on the desk

[Türkçe](yazmak.md)

The desk is a full-screen page with your text and one small status line. Everything saves itself. You never need the mouse.

## Cells

Blank lines split the text into cells, as in a notebook. The cell with the cursor shows its source; the others look the way readers will see them. Formulas and charts appear while you type.

| Key | Does |
|---|---|
| `Shift+Enter` | Show the cell, go to the next one |
| `Alt+N` · `Ctrl+O` | New post · open a post |
| `Ctrl+M` | Note to the agent |
| `Ctrl+Enter` | Send the notes |
| `Ctrl+J` | Next proposal |
| `Ctrl+Shift+J` | Side panel: waiting proposals, page candidates and notes |
| `Ctrl+Shift+O` | Open a recipe |
| `Ctrl+Shift+F` | Add a photo or file |
| `Ctrl+P` · `Ctrl+Shift+Enter` | Preview · publish |
| `Ctrl+K` | Search every command and post |

`Esc` switches to cell mode, `?` lists its keys:

| Key | Does | Key | Does |
|---|---|---|---|
| `↑` `↓` | Move between cells | `M` | Note cell |
| `Enter` | Edit the cell | `G` | Ask for a chart |
| `A` `B` | Add a cell above or below | `F` | Add a photo or file |
| `Alt+↑` `Alt+↓` | Move the cell | `Y` `N` | Accept or reject the proposal below |
| `D` `D` | Delete the cell | `Z` | Undo |

## Notes to the agent

Leave a note where you do not want to stop:

```text
%% chart: payload fraction by number of stages, 1 to 3, roughly %%
```

| Kind | Asks for |
|---|---|
| `chart`, `figure` | a drawing or an interactive figure |
| `style` | a look for this post only |
| `expand`, `fix` | text |
| `source`, `link` | a footnote, a related post |
| `question` | an answer; your text is not touched |

The proposal appears under the note, live: a figure can be moved before you decide, and a text change shows its difference line by line. If you reject one, the agent reads your reason at the next attempt.

Notes never reach readers, and an unclosed `%%` stops publishing. `%%! … %%` is only for you; the agent skips it.

## Links between posts

`[[Post Title]]` links to another post, and that post shows a backlink by itself. A link to a post you have not written yet appears dashed, marked as not planted. You can publish early: a post is a seed, a sprout or a tree, and its stone gathers moss as it matures.

## Photos, video, sound

Paste, drag, or press `Ctrl+Shift+F`.

```text
![[harbour.webp|First tea at the harbour]]
![[hill.webp|The road up the hill]]
![[stop.webp|On the way back|small]]
```

- Photos on consecutive lines stand side by side. Sizes: `small`, empty (wide), `full`.
- iPhone photos (HEIC) are converted. Photos are reduced to at most 2400 pixels; video and sound can be up to 500 MB.
- Camera data and the location of photos, and the location tag of videos, do not reach readers.

## Figures that admit their limits

The sample figures are computed, not drawn by hand, and they say what they leave out. The wing model knows no stall, so its angle stops at 12 degrees and a chart below shows where theory and reality part. The orrery turns in the real periods, and its caption says that distances are not to scale. The agent's rules ask for the same in your figures.

## Five sentences to try

1. In a post: `%% chart: … %%` about something you can count.
2. “Show recent posts on the home page as two columns of cards.”
3. “Make it a little warmer. Do not touch Night.”
4. “Add a look called Autumn.”
5. “Remove Window 95.”
