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

Start room env (set 2026-08-19): `START_ROOM_URL=/_/global/workadventure.github.io/nature-office/map.json`

## Secret handling

The live compose file embeds secret values. This repo keeps only `deploy/docker-compose.example.yaml` with `${VAR}` placeholders and `deploy/.env.example` with names. Do not copy the live compose into git, Obsidian, Graphify, or Qdrant.
