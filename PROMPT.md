# A blog in plain language: ready-made prompts

[Türkçe](PROMPT.tr.md)

Two prompts and a list of everyday sentences. Copy one, fill in the square brackets and give it to your agent.

## 1. Install and make it mine

```text
Install https://github.com/xsunseter-eng/zen-bahce on this computer.

1. Read README.md, belgeler/installation.md and belgeler/agents.md.
2. Check the Node version, run npm install, then npm test.
3. Create .env from .env.example. My agent is [claude / codex / gemini / opencode / cursor].
4. Test the connection with npm run agent, start with npm start, confirm both addresses open.
5. Then switch to AGENTS.md and, as the gardener, rewrite the site recipe for me:
   name [Northern Notebook], tagline [Maths, mountains and bread], author [Deniz],
   menu [Lessons, Books, Archive], mood [an old sea chart].
   Leave the result as a candidate; I will look before accepting.

Never expose the desk (8793) to the internet. Never ask me for passwords or keys. Ask before downloading anything or changing system settings.
```

## 2. Build your own from scratch

To have the same idea built to your own taste, without using this repository:

```text
Build me a personal blog that I run in plain language. I write about lessons and hobbies.
IndieWeb and web 2.0 in spirit: my server, my files, my taste.

Writing: a calm, full-screen, keyboard-driven desk. Text splits into notebook cells; formulas and charts render as I type.
Reading: readers see only what I publish, at a separate address. The home page is a dry garden: each post is a stone,
rake lines bend around it, and stones gather moss as posts mature.
Agent: I can leave notes like %% chart: draw the speed curve %% in a draft. The agent never writes into my text directly;
its proposal appears live under the note, and I accept it or reject it with a reason.
Design: every page's look is a plain-language recipe file, and the code is compiled from it, including the menu, home page
and colours. The engine supplies data only and hard-codes no look. Changing one sentence changes only the matching lines.
Results arrive as candidates I can compare side by side and undo.
Consistency: colours live in one place; charts and figures inherit them. Check contrast, phone layout, keyboard use and
reduced motion on every change.
Safety: the desk is mine alone; no draft or note may leak through the reader site.

First explain the architecture briefly and ask at most three questions you cannot settle yourself. Then build it, try it in a
real browser and fix what you see. Do not claim to have tested what you did not test.
```

## 3. Everyday sentences

| You want | Say |
|---|---|
| Page layout | “Show recent posts on the home page as two columns of cards, one column on a phone.” |
| A new page | “I want a page at /reading: posts tagged book, lined up like a shelf.” |
| A new look | “Add a look called Autumn: pale straw ground, dark pomegranate accent.” |
| One post | “Make this post's title look like a newspaper headline; leave the others alone.” |
| Chart | `%% chart: compare the dissolved solids of three brewing methods %%` |
| Figure | `%% figure: the reader changes the angle and the air above the wing speeds up %%` |
| Text | `%% fix: this paragraph is too long, halve it without losing the meaning %%` |
| Source | `%% source: find this number in my lecture notes and add a footnote %%` |
| Lasting preference | “Remember: I write ‘aeroplane’, not ‘airplane’.” |

**For good results:** describe the result, not the method. Say what must not be touched. Give a measure if you can (“a touch” is a measure too). When you reject something, write why.
