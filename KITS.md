# Drawing kits: anatomy is only an example

[Türkçe](TAKIMLAR.md)

Interactive figures are **not** tied to a library. A figure is a single HTML file; what produced it is your business, not the garden's.

The [anatomy](https://github.com/wheresryan22/anatomy) support here is an example of how to connect a kit. Anatomy is not part of this project, is not bundled and does not have to be installed. It is someone else's MIT-licensed work.

The three figures in the sample garden show the difference:

| Figure | How it was made |
|---|---|
| `wing-flow` | No kit: plain canvas and a little maths, 6 KB |
| `wave-interference` | No kit: canvas and SVG, 4 KB |
| `orrery` | With anatomy; its source is `kaynak.mjs`, its output 88 KB |

![Wing flow figure, written without a kit](belgeler/gorsel/kanat.gif)

![Orrery, made with anatomy](belgeler/gorsel/f-gunes-varsayilan.jpg)

## What a figure must do

Whichever kit you choose, the output must:

- be one file, `figurler/<name>/index.html`, at most 4 MB. Library code is **inlined into it**;
- make no outside requests. Figures run in a sandbox without CDN, `fetch` or `localStorage`;
- have a `<title>` and a `viewport` tag;
- take colours from the site's variables: `--zemin --yuzey --metin --ikincil --cizgi --vurgu --seri-1…4` ([what each one is](belgeler/editing.md#colours-and-looks));
- support `prefers-reduced-motion` if it moves;
- fit 342 pixels without overflow and work with a keyboard.

`./bahce check figure:<name>` checks the measurable ones.

## Installing anatomy (optional)

```bash
git clone --depth 1 https://github.com/wheresryan22/anatomy.git .claude/skills/anatomy
```

That is all. `AGENTS.md` looks for the kit in that folder, and agents other than Claude read the same path. To remove it, delete the folder. Existing figures keep working because the code they need is inside them.

## Adding your own kit

Example: three.js for 3D scenes.

**1. Install the library.** It is needed only while building:

```bash
npm install --save-dev three
```

**2. Add a line to the “Drawing kit” item in `AGENTS.md` §4:**

```text
- **three.js**: when real 3D volume is needed. Source `veri/atolye/figurler/<name>/kaynak.mjs`;
  bundle with esbuild and inline into `index.html`. Read colours with getComputedStyle and
  redraw on the `kiyafet` event.
```

**3. Make the source script produce one file.** Skeleton:

```js
// kaynak.mjs: node veri/atolye/figurler/<name>/kaynak.mjs
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const k = import.meta.dirname;
const r = await build({ entryPoints: [path.join(k, "scene.js")], bundle: true, minify: true, format: "iife", write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
fs.writeFileSync(path.join(k, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Name of the figure</title>
<style>body{background:var(--yuzey);color:var(--metin);font-family:var(--yt-baslik)}canvas{width:100%;display:block}</style>
</head><body><canvas id="c"></canvas><script>${js}</script></body></html>`);
```

**4. Take colours from the site.** Canvas and WebGL cannot read CSS variables themselves:

```js
const colour = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
let series = colour("seri-1");
addEventListener("kiyafet", () => { series = colour("seri-1"); draw(); }); // fires when the look changes
```

**5. Try it:** `./bahce view figure:<name>`, `--look night`, `--screen phone`.

| Kit | When | Watch out for |
|---|---|---|
| Plain SVG or canvas | Best for most ideas | Nothing |
| D3 | Data-heavy, custom charts | Bundle only the modules you need |
| p5.js | Quick sketches, generative drawing | You add text and keyboard access yourself |
| three.js | Real 3D | Size and speed on phones |
| anime.js, GSAP | Sequenced animation | Support reduced motion by hand; read the licence |
| anatomy | Cutaways of objects and mechanisms | Works as an agent skill |

Only anatomy has been tried in this repository. The steps above follow from the rules every figure obeys.

## Removing anatomy support completely

1. Delete the `.claude/skills/anatomy` folder.
2. Delete the “Example kit: anatomy” items in `AGENTS.md` §4.
3. If you like, delete the `anatomiKopru` function in `src/server.mjs` and the place that uses it. It only maps anatomy's colour variables to the looks. Keep it if you have a figure made with anatomy.
