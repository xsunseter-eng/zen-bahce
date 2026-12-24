# Installation

[Türkçe](kurulum.md)

From nothing to a running garden, then to your own server and the internet. You can stop after any section.

## 1. Requirements

| What | Why | Required |
|---|---|---|
| Node.js 22.13 or newer | Server, build, reading SQLite | Yes |
| git | Getting the repository, keeping your content's history | Yes |
| A coding agent | Carrying out notes and page recipes | Not for writing; yes for plain-language design |
| Chromium or Chrome | Lets the agent look at what it made (`./bahce view`) | Recommended |
| `pdftotext` (poppler) | Reading PDFs in `kaynaklar/` | Optional |

Developed and tested on Linux. macOS should work but is untested. On Windows use WSL, also untested: `./bahce` is a shell script.

## 2. First run

```bash
git clone https://github.com/xsunseter-eng/zen-bahce.git
cd zen-bahce
npm install
npm run sample    # optional: six posts, three figures and a draft with notes
npm start
```

| Address | What |
|---|---|
| `http://127.0.0.1:8793` | Writing desk, only you |
| `http://127.0.0.1:8791` | Garden, what readers see |

`Ctrl+C` stops it. `npm run sample` never overwrites a file. To remove the samples later, delete the posts from the desk; the files move to `icerik/cop/`.

## 3. Make it yours

Press `Ctrl+Shift+O` on the desk, open the **Site** recipe and change the *Identity* section:

> The site is called Northern Notebook. Tagline: “Maths, mountains and bread.” Author: Deniz.

`Ctrl+Enter` sends it to your agent and the result comes back as a candidate. Without an agent, edit `icerik/kod/site/site.json` by hand.

A new garden is English. For Turkish, set `BAHCE_DIL=tr` in `.env` before the first start, or run `npm run language -- tr` later. The desk, dates, numbers and feeds follow, and so do starter pages you have not touched. Gardens made before the language setting existed stay Turkish; `npm run language -- en` switches them.

## 4. Connect your agent

```bash
cp .env.example .env
```

One line in `.env` is enough:

```bash
BAHCE_AJAN=claude      # or codex, gemini, opencode, cursor, t3
```

Test the connection, then restart the server:

```bash
npm run agent
npm start
```

`npm run agent` changes nothing; it only asks the agent to read the status. For a tool that is not listed, write the command as a JSON array. `{message}` becomes the request; without it the request goes to standard input:

```bash
BAHCE_AJAN_KOMUT=["my-agent","--quiet","{message}"]
```

You can also leave it empty, open your agent in this folder and say “Read AGENTS.md and do the open notes.”

Requests run one at a time. Output of the last run is in `veri/ajan/son.log`. Ready-made permission files let an agent run `./bahce` and write to `veri/atolye/`, and block `icerik/` where the tool allows it. Do not run your agent in an “allow everything” mode: text in source files or web pages may try to trick it.

### T3 Code

T3 Code receives requests in an existing chat, so it needs that chat's id. Open a chat in this folder and write its id to `veri/t3_config.json`:

```json
{ "thread_id": "CHAT_ID" }
```

The server runs `t3 thread send`. If the command or its data folder is elsewhere, set `T3_BIN` and `T3_BASE_DIR` (default `~/.t3`) in `.env`. `npm run agent` does not test T3; send a note from the desk instead.

## 5. Where your content is

| Folder | Contents |
|---|---|
| `icerik/yazilar` | Drafts, plain Markdown |
| `icerik/yayin` | Published copies, notes removed |
| `icerik/tarifler`, `icerik/kod` | Page recipes and the code compiled from them |
| `icerik/figurler`, `icerik/medya` | Figures, photos and video |
| `kaynaklar/` | Sources you give the agent: notes, PDF, CSV, JSON, SQLite |
| `veri/` | Proposals, candidates, the agent's workshop, undo history |

None of these enter this repository. `icerik/` keeps its own git history. **For a backup, `icerik/`, `kaynaklar/`, `HAFIZA.md` and `.env` are enough.**

## 6. Run it on a server

As a user service, `~/.config/systemd/user/zen-bahce.service`:

```ini
[Unit]
Description=Zen Bahce
After=network-online.target

[Service]
WorkingDirectory=%h/zen-bahce
ExecStart=/usr/bin/npm start
Restart=on-failure

[Install]
WantedBy=default.target
```

```bash
systemctl --user enable --now zen-bahce
loginctl enable-linger "$USER"
journalctl --user -u zen-bahce -f
```

If `npm` is elsewhere, use the output of `command -v npm`. The service must also find your agent's command; if it does not, add `Environment=PATH=…` under `[Service]`.

There is no Docker image. The desk only trusts connections from its own computer or your Tailscale identity, and the agent has to run beside it. A container breaks both assumptions.

## 7. Reach the desk remotely

By default the desk opens only on the computer it runs on. There are two safe ways in.

**SSH tunnel**, no extra settings:

```bash
ssh -L 8793:127.0.0.1:8793 -L 8791:127.0.0.1:8791 your-server
```

**Tailscale**, for permanent access. In `.env`:

```bash
BAHCE_BAGLAN=127.0.0.1,100.x.y.z          # the server's Tailscale address
BAHCE_HOSTLAR=server,server.your-tailnet.ts.net   # the names you will use
BAHCE_SAHIP=you@example.com               # your Tailscale login
```

The desk asks `tailscale whois` who owns the connecting device and opens only for `BAHCE_SAHIP`. Everyone on your tailnet can see the garden. While `BAHCE_SAHIP` is empty, remote visitors get 403.

## 8. Go public

**Connect only the garden (8791). Never connect 8793.** Cloudflare Tunnel example, `~/.cloudflared/config.yml`:

```yaml
tunnel: TUNNEL_ID
credentials-file: /home/USER/.cloudflared/TUNNEL_ID.json
ingress:
  - hostname: blog.example.com
    service: http://127.0.0.1:8791
  - service: http_status:404
```

Then write the permanent address to `icerik/site.json`. Feeds and canonical links use it:

```json
{ "adres": "https://blog.example.com" }
```

If you connect 8793 by mistake, the desk sees the tunnel's headers and answers 403. That is a seat belt, not a plan.

### Or publish plain files

If you do not want to run a public server, keep everything at home and upload static files:

```bash
npm run export -- --url https://blog.example.com
```

The result is in `site/` (`--out` picks another folder). The address may contain a path, such as `https://user.github.io/blog`. The command walks the readers' garden and writes what it finds, so drafts and notes are not included. It lists links that lead nowhere. Run it again after each publish.

Two differences from the server: security headers become a `<meta>` tag, and your host must send `Access-Control-Allow-Origin` for fonts inside figures (GitHub Pages does). Without it figures use a system font.

## 9. Update

```bash
git pull
npm install
npm start
```

Your posts, recipes and page code do not change. `tohum/` only fills in missing pages.

## 10. Troubleshooting

| Message | Cause and fix |
|---|---|
| `No agent is connected` | Set `BAHCE_AJAN` in `.env` and restart |
| `Agent command not found` | The tool is not installed or not in the service's `PATH` |
| `The agent failed` | See `veri/ajan/son.log`. Usually the tool is not signed in |
| `No T3 chat is connected` | `veri/t3_config.json` is missing; see section 4 |
| `The desk is open only to its owner` | You are remote; see section 7 |
| `Unknown address` (421) | Add the host name to `BAHCE_HOSTLAR` |
| `Could not take the picture` | Chromium is missing or has another name. Try `BAHCE_CHROMIUM=google-chrome` |
| Chromium says “No usable sandbox” | Enable user namespaces first. If impossible, `BAHCE_KUMSUZ=1`; read [SECURITY.md](../SECURITY.md) for what it means |
| `port … is in use` | Change `BAHCE_OKUR` or `BAHCE_MASA` |
