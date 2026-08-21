# Runtime Support Matrix

| Runtime | WebGL2 | Meshopt | KTX2 | AR/WebXR | Notes |
|---|---|---|---|---|---|
| **Three.js + WebGL2** | ✓ | ✓ | ✓ | Via `WebXRManager` | Default for custom scenes |
| **`<model-viewer>`** | ✓ | ✓ | ✓ | ✓ (AR hit-test) | Simple viewer / AR path |
| React Three Fiber | ✓ | ✓ | ✓ | ✓ | React host only — not v1 |
| Babylon.js | ✓ | ✓ | ✓ | ✓ | Full engine — out of scope v1 |
| PlayCanvas | ✓ | ✓ | ✓ | ✓ | Collaborative — out of scope v1 |
| Raw WebGL | ✓ | ✗ | ✗ | ✗ | Only when owning shaders |
| WebGPU-only | ✗ (future) | ✗ | ✗ | ✗ | Enhancement later |

## v1 decision

Only Three.js and `<model-viewer>` are in scope for v1. Add others only with a recorded host-app reason.
