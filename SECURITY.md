# Security

[Türkçe](GUVENLIK.md)

## Reporting a vulnerability

Please do not put details in a public issue. Use **Security → Report a vulnerability** on this repository. English or Turkish is fine.

There are no release branches yet; fixes land on `main`.

## Boundaries

- **Two separate ports.** The garden (8791) serves published copies only. The desk (8793) can write and **must never be exposed to the internet**.
- **The desk opens only from its own computer by default.** `BAHCE_SAHIP` ties remote access to one Tailscale identity. Unknown host names and tunnel headers are refused.
- **Figures run in a sandbox.** They cannot reach the network or the desk.
- **Notes never reach readers.** `%% … %%` is stripped from the published copy, and an unclosed note stops publishing.
- **Location data is removed from photos.**

## Good to know

- `BAHCE_MASA_HERKESE=1` opens the desk to **everyone** on your network. Use it only behind your own authentication.
- `BAHCE_KUMSUZ=1` starts the agent's viewing browser with `--no-sandbox`. That browser opens only your own garden and its external network is off, but if malicious code in a figure finds a browser bug, the layer that protects you is gone. Prefer a working sandbox.
- Your agent runs with your user's permissions. Keep them narrow, and think before you put files you do not trust into `kaynaklar/`.
- `.env`, `icerik/`, `veri/` and `kaynaklar/` stay out of git. Keep it that way in forks.
