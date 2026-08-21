# Browser Support

Target browsers for v1 (WebGL2 + Meshopt + KTX2):

| Browser | Version | WebGL2 | Meshopt | KTX2 |
|---|---|---|---|---|
| Chrome | 112+ | ✓ | ✓ | ✓ |
| Firefox | 119+ | ✓ | ✓ | ✓ |
| Safari | 16.4+ | ✓ | ✓ | ✓ |
| Edge | 112+ | ✓ | ✓ | ✓ |
| iOS Safari | 16.4+ | ✓ | ✓ | ✓ |
| Android Chrome | 112+ | ✓ | ✓ | ✓ |

## Fallback path

If a user's browser does not support WebGL2, show:
- A static image fallback (the poster)
- A text message: "This 3D viewer requires a modern browser with WebGL2 support."

If Meshopt is not supported but KTX2 is, fall back to unoptimized GLB (larger file, still valid).

## Reduced motion

Always respect `prefers-reduced-motion: reduce`. Disable auto-orbit and simplify camera animation.
