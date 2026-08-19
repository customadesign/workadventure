# Agent notes — WorkAdventure

## Knowledge layers

- **Graphify** (structure): `graphify-out/graph.json` in this repo after the first extract. Query with `graphify query`, `graphify path`, `graphify explain`. The auth portal has its own graph under `/Users/harrymurphy/wa-auth/graphify-out/` when built.
- **Qdrant / `qmem`** (judgment): project `WorkAdventure`. Search before changing deploy or auth.
- **Obsidian** (canon): `Docs/Projects/Products/WorkAdventure/` in the memory vault.

Do not copy the live NAS compose or `.env` into notes, commits, or `qmem store`. Name the secret; never write the value.

## Live vs this checkout

- This SSD repo is the Orca worktree and the indexed source.
- Live runtime: `/Volumes/docker/workadventure` on the NAS SMB share.
- Start room (production): `/_/global/app.supersmartagents.com/maps/nature-office/map.json`
- `https://app.supersmartagents.com/` must 302 to that room. Do not leave `/` as the post-login URL — play restores `lastRoomUrl` for empty paths.
- Post-login and Traefik must also rewrite the old starter-kit office (`/_/global/workadventure.github.io/...` and `office.tmj`) to Nature office. Returning browsers keep that URL in `lastRoomUrl` and otherwise rejoin the empty old map.
- Meeting-room websites: use the self-hosted `maps/nature-office` copy. The upstream GitHub Pages map leaves `{{{ PeanutButter }}}` (and sibling room names) unreplaced.
- Jitsi opens in-map via External API + JWT (`aud=jitsi`, `iss=workadventure`). `JitsiCoWebsite.getUrl()` has no JWT, so a new tab to `jitsi.supersmartagents.com/<prefix>-<room>` used to be a blank page. Live Jitsi now has `DISABLE_DEEP_LINKING=1` and `JWT_ALLOW_EMPTY=1`. Do not print JWT values from access logs.

## Auth

`deploy/auth-verifier/verify.js` is Traefik ForwardAuth. It checks the `wa-session` HS256 JWT (`AUTH_SECRET`) and redirects to `https://auth.supersmartagents.com/login`. The Vercel app that issues that cookie is `/Users/harrymurphy/wa-auth`.

## Deploy safety

- NAS cannot be treated as a git worktree (`orca repo add` rejects it).
- Manage containers over SSH to `192.168.50.197` with sudo Docker. Container names look like `workadventure-play-1`, `workadventure-back-1`, `workadventure-map-storage-1`, `workadventure-auth-verifier-1`, `workadventure-cloudflared-1`, `workadventure-reverse-proxy-1`.
- Prefer `deploy/docker-compose.example.yaml` as the documented structure. The live file has inline secrets and must stay on the NAS.
