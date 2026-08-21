# Fixture: static prop (textured crate)

**Status:** generated fixture — real textures, procedurally authored
**Canonical GLB:** `canonical.glb` (35.1 KB, PNG textures)
**Web GLB:** `web.glb` (13.2 KB, WebP textures) — produced by `npm run optimize:assets`
**Generator:** `scripts/generate-static-prop-glb.py`

## Why this asset exists

The `web-hero` fixture uses PBR *factors* only — no image textures — so it
leaves the entire texture path untested. This crate carries three real 512²
maps and is the fixture that proves texture handling actually works.

| Property | Value |
|---|---|
| Triangles | 12 |
| Vertices | 24 |
| Materials | 1 |
| Textures | 3 × 512² (baseColor, normal, ORM) |
| UV layout | single 0–1 atlas, 6 faces |
| Animations | 0 |
| Draw calls (runtime) | 1 |

Passes both the **mobile** and **product** profiles.

## Regenerating

```bash
python3 scripts/generate-static-prop-glb.py
npm run optimize:assets
```

Textures are generated procedurally (stdlib `zlib` PNG writer — no Pillow
dependency) and embedded in the GLB, so no loose image files are committed.

## Known limitations

- **Procedural, not authored.** This is a valid textured prop, but it did not
  come through the Blender layer. It satisfies the two-asset-type reuse gate
  technically; a Blender-authored prop would satisfy it properly.
- **WebP, not KTX2.** The profile specifies KTX2/Basis. That requires the
  external `ktx` binary from Khronos KTX-Software, which is not installed here
  and has no Homebrew formula. `optimize-gltf.mjs` detects this and falls back
  to WebP with a printed warning. WebP shrinks *transfer* size but not GPU
  memory — the 4.2 MB VRAM figure reported by `gltf-transform inspect` is
  unchanged by the fallback.
- **Not the koi.** `MILESTONES.md` M0 references a floating koi asset with a
  25,792-byte GLB. That artifact is not in this repo and was not found on this
  machine; it was documented but never committed.
