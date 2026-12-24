# Agents: the same Gardener, whichever tool you use

[Türkçe](ajanlar.md)

The Gardener is not a program but a **job description**. Its rules are in [AGENTS.md](../AGENTS.md) and its hands are the `./bahce` command. Any coding agent that can read files and run shell commands can do the job.

## How it works

1. You press `Ctrl+Enter` on the desk.
2. The server passes the request to your tool's command. Requests queue; two agents never run at once.
3. The tool opens in this folder, reads `AGENTS.md` and fetches the note or recipe with `./bahce`.
4. It leaves its work as a **proposal** or a **candidate**. The decision appears on your desk.

The output of the last run is in `veri/ajan/son.log`.

## Supported tools

| Tool | `.env` | Where it reads the rules | Ready-made permissions |
|---|---|---|---|
| Claude Code | `BAHCE_AJAN=claude` | `CLAUDE.md` → `AGENTS.md` | `.claude/settings.json` |
| Codex CLI | `BAHCE_AJAN=codex` | `AGENTS.md` | the `workspace-write` sandbox in the command |
| Gemini CLI | `BAHCE_AJAN=gemini` | `GEMINI.md` → `AGENTS.md` | `ajanlar/gemini.toml` |
| OpenCode | `BAHCE_AJAN=opencode` | `AGENTS.md` | `opencode.json` |
| Cursor CLI | `BAHCE_AJAN=cursor` | `.cursor/rules/bahce.mdc` | `.cursor/cli.json` |
| T3 Code | `BAHCE_AJAN=t3` | `AGENTS.md` | the T3 chat's own permissions |
| GitHub Copilot, Cline, Aider | by hand | `.github/copilot-instructions.md`, `.clinerules`, `.aider.conf.yml` | the tool itself |
| Anything else | `BAHCE_AJAN_KOMUT` | tell it to read `AGENTS.md` | the tool itself |

> **How far is this tested?** Daily use was with an agent inside T3 Code. For the other connectors, automatic tests confirm that the request reaches the right command, intact and in the right folder; a full real job has not been run with each tool. Tool options change. Run `npm run agent` first, and open an issue if you get stuck.

## A tool that is not listed

Write the command as a JSON array. `{message}` is replaced by the request; without it the request goes to standard input.

```bash
BAHCE_AJAN_KOMUT=["my-agent","--quiet","{message}"]
```

To add it permanently, put one line in the `HAZIR` list in `src/ajan.mjs`.

## T3 Code

T3 Code receives requests in an open chat, so it needs the chat's id. Open a chat in this folder and write its id to `veri/t3_config.json`:

```json
{ "thread_id": "CHAT_ID" }
```

The server runs `t3 thread send`. If the command or its data folder is elsewhere, set `T3_BIN` and `T3_BASE_DIR` (default `~/.t3`) in `.env`. `npm run agent` does not test T3; send a note from the desk.

## Working by hand

You do not have to connect anything. Open your tool in this folder and say:

```text
Read AGENTS.md, see what is waiting with ./bahce status and do the open notes.
```

## Permissions

The agent needs three things and nothing more:

- to run `./bahce …`,
- to write inside `veri/atolye/`,
- to run `node veri/atolye/…` for figure scripts.

It never needs to write to `icerik/`, and the ready-made permission files block that where the tool allows it. If an agent breaks the rules anyway: your posts are in the git history of `icerik/`, and `./bahce status` reports page code changed outside the process.

Do not run your tool in an “allow everything” mode. Text in source files or web pages may try to trick the agent; narrow permissions exist for that reason.

**Codex:** inside its sandbox `./bahce view` may be unable to open a browser. The agent then says “not checked by eye”; look at the candidate yourself on the desk.

## Which model?

A mid-size model is enough for notes in posts. For interactive figures and page design, a strong model with a high thinking level makes a visible difference: our first figures, made at a low level, came out dull. Choose a model that can read images, because the Gardener looks at its work and corrects it.

## Changing the Gardener

- **Its manner and priorities:** `AGENTS.md`. Change only that file; the others point to it.
- **Preferences of yours:** say “Remember: no exclamation marks in titles.” It goes into `HAFIZA.md`, which is limited to 3000 characters.
- **Rejecting teaches too:** write the reason. It is read first at the next attempt.
