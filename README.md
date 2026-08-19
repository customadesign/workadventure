# WorkAdventure — SuperSmartAgents

Self-hosted WorkAdventure for Murphy Consulting's virtual office.

Default start room (production):

`https://app.supersmartagents.com/_/global/app.supersmartagents.com/maps/nature-office/map.json`

That is a self-hosted copy of [Nature office](https://github.com/workadventure/nature-office) with meeting-room website placeholders filled in (see `maps/nature-office/PATCH.md`). The previous starter-kit office is still reachable at `/_/global/workadventure.github.io/map-starter-kit/office.tmj`.

## Layout

| Path | What it is |
|---|---|
| `deploy/` | Sanitized NAS Docker stack (compose template, auth verifier, maps nginx) |
| `maps/map-starter-kit/` | Local clone of the office map currently loaded in production |
| Live NAS share | `/Volumes/docker/workadventure` (runtime only — contains secrets; never commit) |
| Auth portal | `https://auth.supersmartagents.com` — repo `customadesign/wa-auth` at `/Users/harrymurphy/wa-auth` |

## Runtime

- Public app: `https://app.supersmartagents.com`
- Auth: `https://auth.supersmartagents.com`
- Jitsi: `https://jitsi.supersmartagents.com`
- Matrix: `https://matrix.supersmartagents.com`
- NAS: `192.168.50.197`, compose at `/volume1/docker/workadventure/docker-compose.yaml` (SMB: `/Volumes/docker/workadventure`)
- Images: `thecodingmachine/workadventure-*:v1.28.9`

The NAS share is **not** a git checkout. Orca's worktree for this repo is this SSD clone. Edit here; deploy to the NAS after a human review. Do not copy the live `docker-compose.yaml` or `.env` into git — they contain inline secrets.

## Related repos

- `customadesign/wa-auth` — Vercel login / session cookie (`wa-session` JWT)
- `customadesign/workadventure` — this workspace
- Upstream maps: `workadventure/map-starter-kit`
