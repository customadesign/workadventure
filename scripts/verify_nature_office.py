"""Compare the working map with a git revision. Run from the worktree root."""
from bisect import bisect_right
from collections import Counter
import gzip
import json
from pathlib import Path
import struct
import subprocess
import sys

MAP = Path("maps/nature-office/map.json")


def snapshot(room):
    tiles = {}
    properties = {}
    counts = Counter()
    sets = sorted(room["tilesets"], key=lambda t: t["firstgid"])
    starts = [t["firstgid"] for t in sets]

    def visit(layers, path=()):
        for layer in layers:
            names = (*path, layer["name"])
            if any(name.lower() in {"jitsi", "cowebsite"} for name in names):
                properties[names] = layer.get("properties", [])
            if layer["type"] == "group":
                visit(layer["layers"], names)
            elif layer["type"] == "tilelayer":
                for pos, raw in enumerate(layer["data"]):
                    gid = raw & 0x1FFFFFFF
                    if not gid:
                        continue
                    t = sets[bisect_right(starts, gid) - 1]
                    local = gid - t["firstgid"]
                    assert 0 <= local < t["tilecount"], (names, pos, gid)
                    tiles[layer["id"], pos] = (t["image"], local)
                    counts[t["firstgid"]] += 1

    visit(room["layers"])
    return tiles, properties, counts


if __name__ == "__main__":
    revision = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
    before = subprocess.check_output(["git", "show", f"{revision}:{MAP}"])
    after = MAP.read_bytes()
    original, current = map(json.loads, (before, after))
    old_tiles, old_props, used = snapshot(original)
    tiles, props, _ = snapshot(current)
    assert tiles == old_tiles
    assert props == old_props
    expected_sets = [t for t in original["tilesets"] if used[t["firstgid"]]]
    assert len(current["tilesets"]) == len(expected_sets)
    for t, expected in zip(current["tilesets"], expected_sets):
        with (MAP.parent / t["image"]).open("rb") as image:
            header = image.read(24)
        assert header[:16] == b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
        assert struct.unpack(">II", header[16:]) == (t["imagewidth"], t["imageheight"]), t["image"]
        # Only dimension metadata may change on a retained tileset.
        expected.update(imagewidth=t["imagewidth"], imageheight=t["imageheight"])
        assert t == expected
    assert current == {**original, "tilesets": expected_sets}
    print("Unused baseline ranges:", [(t["name"], t["firstgid"]) for t in original["tilesets"] if not used[t["firstgid"]]])
    print(f"PASS: {len(tiles)} tile positions and {len(props)} Jitsi/CoWebsite layer property lists identical")
    print(f"PASS: valid JSON and {len(current['tilesets'])} tileset dimensions verified")
    print("map.json gzip bytes (level 6):", *(len(gzip.compress(raw, compresslevel=6, mtime=0)) for raw in (before, after)))
