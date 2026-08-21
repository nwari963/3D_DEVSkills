# GLB Embedded Texture Dimensions

## Problem

`check-budgets.mjs` originally read texture dimensions with a regex over `img.uri`:

```js
const m = (img.uri || '').match(/width=(\d+)/);
```

**This always returns 0 for embedded textures** because images inside a GLB binary chunk have no `uri` field — they're stored as raw bytes after the JSON. A WebP 512×512 texture would silently report "Max tex: 0" and the texture memory budget would never fire.

## Solution

Parse the texture header directly from the binary chunk:

1. Locate the BIN chunk after the JSON chunk (4-byte alignment applied between chunks)
2. For each `image.bufferView`, read from the BIN chunk at that offset
3. Parse format-specific headers:
   - **PNG:** bytes 16-24 contain width/height as big-endian uint32
   - **WebP (VP8L/VPCodes):** RIFF container at bytes 21-27
   - **KTX2:** bytes 20-28 after the 12-byte identifier

Script: `scripts/check-budgets.mjs` — function `imageDims(buf)`

```js
function imageDims(buf) {
  // PNG: 8-byte signature, then IHDR with width/height
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  }
  // WebP, KTX2... (see check-budgets.mjs for full implementation)
}
```

## Verification

Run on a textured fixture:

```bash
npm run check:asset-budgets -- --input fixtures/static-prop/web.glb --profile mobile
# Shows: Max tex: 512 (limit: 1024²)
```

## Historical note

This bug was discovered while testing `smoke-viewer.mjs` against the textured crate fixture. The original texture check always reported 0, meaning a 4K texture would pass any budget. The fix was implemented as part of PR #136.