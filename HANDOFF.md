# Nature Office performance and Hetzner sync

Branch `customadesign/nature-office-perf-sync` was verified locally against `aa8b6cb0a421af156eaff44b78e21b556f0665ba`. Production rollout belongs to the supervisor.

## Transfer sizes

| Scope | Before (bytes) | After (bytes) | Saved (bytes) |
| --- | ---: | ---: | ---: |
| PNGs referenced by each map, counting each URL once | 4,212,999 | 1,526,979 | 2,686,020 |
| All 22 PNGs on disk in `src/assets/` | 4,223,917 | 1,600,620 | 2,623,297 |
| `map.json` | 352,911 | 352,009 | 902 |
| `map.json` gzipped at level 6, Python gzip with mtime 0 | 8,333 | 8,250 | 83 |

## Files and decisions

- `deploy/docker-compose.example.yaml` connects the inner Traefik to Coolify, compresses play responses, and allows public caching on the four static path prefixes. It removes the tunnel service and verbose gRPC tracing, sets the JVB address, and makes the Discord bridge opt-in.
- `deploy/maps-nginx.conf` enables gzip, sets the five-minute and 30-day cache policies, and sends CORS headers from every location.
- `NAS-DEPLOY.md` documents the Hetzner stack, ingress, cache policies, and bridge profile.
- `maps/nature-office/map.json` drops four unused ranges. Both `watileset` ranges survive. The range at 3364 serves 1,094 occupied cells and the range at 8601 serves 308. All 18 retained tileset declarations had stale dimensions, so their width and height now match the PNG headers. The verifier also checks every other retained tileset field, including firstgid, and every other map field.
- Fifteen PNGs changed under `maps/nature-office/src/assets/` — Celiana-interiors-1, Celiana-interiors-2, LPC-Interior, LPC-objects-plants-fish, LPC-terrains, OGA-tables-white, WA_User_Interface, baie-vitree-V4-grass, wa-bureaux-blancs, wa-mobilier2, wa-tables-chaises, wa_tilesets_ag, wa_tilesets_ag_v2, walls_floors_edited, and watileset. All 17 retained images went through pngquant with the requested flags. Celiana-interiors-3 and Celiana-interiors-4 returned 99 at the minimum quality threshold and retain their original bytes. Unreferenced files remain available.
- `scripts/verify_nature_office.py` compares the working map with a Git revision. `HANDOFF.md` records the measurements and review evidence.

## Verification output

From the worktree root:

```text
$ python3 scripts/verify_nature_office.py aa8b6cb0a421af156eaff44b78e21b556f0665ba
Unused baseline ranges: [('wa-escaliers', 482), ('wa-mobilier1', 2922), ('wa-tables-chaise-2', 3122), ('Celiana-interiors-food', 4228)]
PASS: 5788 tile positions and 14 Jitsi/CoWebsite layer property lists identical
PASS: valid JSON and 18 tileset dimensions verified
map.json gzip bytes (level 6): 8333 8250

PASS: Compose renders with dummy secrets, bridge profile toggles, proxy networks, play auth, router priorities and WebSocket port verified
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

Local HTTP tests against the compose's nginx image verified gzip decoding to the exact map bytes, `Vary: Accept-Encoding`, cache lifetimes, and all three CORS headers on the map, a PNG, a directory response, and a missing PNG (404). The prescribed combination of `expires` and `add_header Cache-Control` emits the same max-age twice on image and map responses. Edge cache behavior and production routing require deployment to measure.
