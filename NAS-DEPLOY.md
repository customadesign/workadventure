# NAS deploy map

Date: 2026-08-19

## Where it runs

- Host: Synology NAS `192.168.50.197`
- SMB share (Mac): `/Volumes/docker/workadventure`
- Compose: `docker-compose.yaml` on that share
- Auth verifier: `auth-verifier/verify.js`
- Maps nginx: `maps-nginx.conf` (the `maps/` bind mount is currently empty; production loads the public map-starter-kit URL)
- Runtime data (do not index or commit): `wa/letsencrypt`, `wa/jibri-recordings`, `synapse/media_store`, `mautrix-discord/*.db`, `.env`

## Public hostnames

- `app.supersmartagents.com` — play / back / uploader / icon / maps / map-storage
- `auth.supersmartagents.com` — Vercel `wa-auth`
- `jitsi.supersmartagents.com` — self-hosted Jitsi
- `matrix.supersmartagents.com` — Synapse

## Stack (images)

WorkAdventure `v1.28.9`:

- play, back, uploader, map-storage (`thecodingmachine/workadventure-*`)
- reverse-proxy `traefik:v3.6.1`
- cloudflared
- maps `nginx:alpine`
- auth-verifier `node:20-alpine`
- redis 6
- synapse + postgres 14
- mautrix-discord
- Jitsi web / prosody / jicofo / jvb / jibri `stable-9823`

Start room env (set 2026-08-19): `START_ROOM_URL=/_/global/app.supersmartagents.com/maps/nature-office/map.json`

The map files live in the NAS `maps/nature-office/` bind mount (Traefik `/maps` → nginx). Do not point production at `workadventure.github.io/nature-office/map.json`: that copy leaves `{{{ PeanutButter }}}` unreplaced and 404s in meeting-room iframes.

`https://app.supersmartagents.com/` is a Traefik `Path(/)` redirect (priority 200) to the Nature office start room. That bypasses WorkAdventure’s `localStorage.lastRoomUrl` restore, which otherwise sends returning browsers back to whatever map they last visited. Auth-verifier and wa-auth also rewrite a bare `/` login redirect to the same room.

Old starter-kit office URLs (`/_/global/workadventure.github.io/...` and any `office.tmj` path) are Traefik-redirected to Nature office (router `play-old-maps`, priority 300). Login `resolveAppRedirect` sends every non-Nature-office app URL to that same room so returning users land with everyone else.

Jitsi (`jitsi.supersmartagents.com`) is JWT-authenticated. Nature office rooms join **inside** WorkAdventure on enter (External API + JWT). Do not expect a bare `https://jitsi.supersmartagents.com/<room>` tab to be the intended UI. Live flags: `DISABLE_DEEP_LINKING=1`, `JWT_ALLOW_EMPTY=1` (guest join if a tab does pop out), `ENABLE_PREJOIN_PAGE=0`. After recreating `prosody`, restart `jicofo` and `jvb` so they rejoin the brewery.

## Secret handling

The live compose file embeds secret values. This repo keeps only `deploy/docker-compose.example.yaml` with `${VAR}` placeholders and `deploy/.env.example` with names. Do not copy the live compose into git, Obsidian, Graphify, or Qdrant.
