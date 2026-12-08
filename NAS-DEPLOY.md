# WorkAdventure deployment

## Where it runs

WorkAdventure moved from the NAS to Hetzner on 2026-12-08. The stack runs on `murphy-coolify-eu1` (`5.222.64.98`) in `/opt/stacks/workadventure`.

Coolify's Traefik terminates TLS. Its dynamic routes in `/data/coolify/proxy/dynamic/workadventure.yaml` forward stack traffic over the external `coolify` network to `workadventure-reverse-proxy-1:80`. The inner Traefik uses Docker labels and reaches services on `workadventure_default`. Use the Compose project name `workadventure` to preserve this network name.

The stack directory contains the live compose, `auth-verifier/verify.js`, `maps-nginx.conf`, and the self-hosted map tree. Keep runtime files out of indexes and git, including `wa/letsencrypt`, `wa/jibri-recordings`, `synapse/media_store`, `mautrix-discord/*.db`, and `.env`.

## Public hostnames

- `app.supersmartagents.com` — play / back / uploader / icon / maps / map-storage
- `auth.supersmartagents.com` — Vercel `wa-auth`
- `jitsi.supersmartagents.com` — self-hosted Jitsi
- `matrix.supersmartagents.com` — Synapse

## Stack (images)

WorkAdventure `v1.28.9`:

- play, back, uploader, map-storage (`thecodingmachine/workadventure-*`)
- reverse-proxy `traefik:v3.6.1`
- maps `nginx:alpine`
- auth-verifier `node:20-alpine`
- redis 6
- synapse + postgres 14
- mautrix-discord (opt-in Compose profile `discord-bridge`)
- Jitsi web / prosody / jicofo / jvb / jibri `stable-9823`

Start room env (set 2026-08-19): `START_ROOM_URL=/_/global/app.supersmartagents.com/maps/nature-office/map.json`

The map files live in the stack’s `maps/nature-office/` bind mount (Traefik `/maps` → nginx). Do not point production at `workadventure.github.io/nature-office/map.json`: that copy leaves `{{{ PeanutButter }}}` unreplaced and 404s in meeting-room iframes.

`https://app.supersmartagents.com/` is a Traefik `Path(/)` redirect (priority 200) to the Nature office start room. That bypasses WorkAdventure’s `localStorage.lastRoomUrl` restore, which otherwise sends returning browsers back to whatever map they last visited. Auth-verifier and wa-auth also rewrite a bare `/` login redirect to the same room.

Old starter-kit office URLs (`/_/global/workadventure.github.io/...` and any `office.tmj` path) are Traefik-redirected to Nature office (router `play-old-maps`, priority 300). Login `resolveAppRedirect` sends every non-Nature-office app URL to that same room so returning users land with everyone else.

Jitsi (`jitsi.supersmartagents.com`) is JWT-authenticated. Nature office rooms join **inside** WorkAdventure on enter (External API + JWT). Do not expect a bare `https://jitsi.supersmartagents.com/<room>` tab to be the intended UI. Live flags: `DISABLE_DEEP_LINKING=1`, `JWT_ALLOW_EMPTY=1` (guest join if a tab does pop out), `ENABLE_PREJOIN_PAGE=0`. After recreating `prosody`, restart `jicofo` and `jvb` so they rejoin the brewery.

## Compression and caching

The play router applies `wa-auth` followed by `wa-compress`. On the app host, the priority-150 `play-static` router serves public files under `/assets/`, `/resources/`, `/static/`, and `/images/` with compression and a 30-day public cache lifetime. This allows Cloudflare to cache the hashed JavaScript bundle and Woka sprites. Room traffic keeps its auth check. The dedicated `/ws/` router forwards WebSockets to port 3001.

The maps service strips the `/maps` prefix and serves files through nginx. It gzips eligible text responses of at least 1,024 bytes at level 6 and varies them by `Accept-Encoding`. Map JSON, TMJ, TMX, and JavaScript have a five-minute lifetime. Images and WOFF fonts have a 30-day immutable lifetime. Use a new asset URL when replacing an immutable file that clients must fetch immediately. Every location sends the map CORS headers.

JVB advertises the Hetzner IP `5.222.64.98` for media on UDP port 10000. The Discord bridge is disabled by default because it previously generated about 600 rejected requests per second against Synapse. Enable the `discord-bridge` profile only when the bridge is intended to run.

## Secret handling

The live compose file embeds secret values. This repo keeps only `deploy/docker-compose.example.yaml` with `${VAR}` placeholders and `deploy/.env.example` with names. Do not copy the live compose into git, Obsidian, Graphify, or Qdrant.
