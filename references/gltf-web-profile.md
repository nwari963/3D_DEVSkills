# glTF Web Profile

This reference documents the web delivery profile that all `web-asset-delivery` outputs must satisfy.

## Runtime matrix

| Runtime | WebGL2 | Meshopt | KTX2 | model-viewer | Three.js |
|---|---|---|---|---|---|
| Chrome 112+ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Firefox 119+ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Safari 16.4+ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Edge 112+ | ✓ | ✓ | ✓ | ✓ | ✓ |

All three runtimes listed above are supported by the default profile. If a target audience uses an older browser, document the fallback path.

## Extension support

| Extension | Required? | Supported by |
|---|---|---|
| `KHR_mesh_quantization` | No | All |
| `EXT_meshopt_compression` | No | Three.js, model-viewer |
| `KHR_texture_basisu` | No | Three.js, model-viewer |
| `KHR_draco_mesh_compression` | No (compatibility) | Three.js, model-viewer |

## Compression pipeline

**Default (v1):**
1. Weld vertices (normal threshold 0.5)
2. Dedup buffers and images
3. Prune unused accessors
4. Meshopt compress geometry
5. Quantize mesh coordinates (optional, if not already quantized)
6. Reserve 4 KB buffer padding

**KTX2 (M3):**
- Re-encode textures > 1024² to Basis Universal
- ETC1S for color/baseColor
- UASTC for normal/roughness/metallic

**Draco (compatibility only):**
- Use only when Meshopt is not supported
- Do not stack Draco + Meshopt

## Budget profiles

See `profiles/web-defaults.yaml` for the hard thresholds. Override only with evidence.

## File naming

- Canonical (Blender output): `canonical.glb`
- Web-optimized: `web.glb`
- Put both in `Assets/assets/<asset-name>/exports/`; production sync maps them to
  `fixtures/<asset-name>/canonical.glb` and `fixtures/<asset-name>/web.glb`.
