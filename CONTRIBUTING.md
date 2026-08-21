# Contributing to 3D DEVSkills

Thanks for helping make 3D work more repeatable and easier to hand off.

## What belongs here

Add a workflow when it solves a recurring 3D production problem, such as:

- preparing a character for deformation;
- producing a modular environment kit;
- creating a reliable baking or UV workflow;
- preparing a render-pass package;
- validating an engine export;
- opening and reviewing artifacts consistently.

Do not add a one-off task narrative, a private project assumption, or a tool requirement that the workflow does not need.

## Workflow quality bar

A workflow should state:

- when to use it;
- the first intake questions;
- required inputs and defaults;
- phase gates and approval points;
- artifact paths and review method;
- validation checks;
- deliberate simplifications and their limits.

For rendering workflows, document the render purpose, engine, aspect ratio, resolution, pass package, output format, and whether compositing is required.

## Contribution process

1. Read [`PROJECT.md`](PROJECT.md) and [`MILESTONES.md`](MILESTONES.md).
2. Open an issue or milestone discussion for a new workflow family when the scope is not obvious.
3. Keep the smallest useful change.
4. Update the README or project definition when the repository’s mission changes.
5. Exercise the workflow against a real or representative asset.
6. Include actual outputs or validation evidence when practical.
7. Commit with a clear message and open a pull request.

## Naming

- Use lowercase kebab-case for workflow names.
- Keep user-facing titles plain and descriptive.
- Keep studio and product names exactly as canon specifies.
- Do not silently rename or retire a workflow; record the change.

## Review checklist

Before opening a pull request:

- [ ] The workflow has a clear trigger.
- [ ] Intake questions do not invent missing requirements.
- [ ] Defaults are stated.
- [ ] The workflow has a visible approval gate.
- [ ] Primary artifacts are opened and inspected.
- [ ] Exports are validated or the limitation is documented.
- [ ] Documentation is friendly to a new contributor.
- [ ] No secrets, private paths, or unrelated generated files are included.
- [ ] Web assets fail CI on validator errors and budget overruns, not only docs.
- [ ] New web skills declare status, version, last exercised date, runtimes, outputs, limitations.
- [ ] No new runtime (Babylon/PlayCanvas/R3F/WebGPU-only) without a recorded host-app reason.

## License

Contributions are made under the repository’s MIT license.

## Catalog evolution

1. New workflow = new `skills/<name>/SKILL.md`. Keep root `SKILL.md` focused on Blender lifecycle and gates.
2. A skill that only routes to siblings is forbidden.
3. Promote draft → tested after one real fixture; → department-ready after two asset types + human gate + CI green.
4. If a script and a skill disagree, the script wins; patch the skill the same PR.
5. Split the web tree into its own repo only when examples + runtime + release cadence outweigh authoring.

## Dependency notes

**Do not run `npm audit fix --force` in this repo.**

`@gltf-transform/cli` pins `sharp: ~0.34.5`, and sharp `<0.35.0` carries
inherited libvips advisories (CVE-2026-33327/33328/35590/35591). Because the
pin cannot reach the patched line, npm's suggested "fix" is to **downgrade the
CLI from 4.x to 2.5.1** — losing the optimize pipeline this repo depends on.

The correct fix is the `overrides` block in `package.json`:

```json
"overrides": { "sharp": "^0.35.3" }
```

This forces the patched sharp while keeping `@gltf-transform/cli` at 4.x.
Verified: `npm audit` reports 0 vulnerabilities and `npm run ci` stays green.

## Installing KTX2 support

KTX2/Basis Universal texture compression is the profile default but requires
the external `ktx` binary from Khronos KTX-Software. There is no Homebrew
formula for it.

**Quick install (macOS universal binary):**

```bash
# Get latest release tag
VERSION=$(curl -s github.com/repos/KhronosGroup/KTX-Software/releases/latest | grep -oP '"tag_name": "\K[^"]+')
echo "Latest: $VERSION"

# Download and extract the macOS universal binary
curl -sL "https://github.com/KhronosGroup/KTX-Software/releases/download/${VERSION}/KTX-Software-${VERSION}-macOS-universal.tar.gz" | tar xz

# Add the ktx executable to PATH (or move it)
export PATH="$(pwd)/bin:$PATH"
ktx --version
```

**Verify KTX2 works:**

```bash
npx gltf-transform etc1s input.glb output.glb
# Should show: texture compression enabled (KTX2)
```

**When ktx is absent, WebP is the fallback.** The optimizer prints:

```
NOTE: `ktx` binary not found — falling back to WebP for textures.
      WebP reduces file size but not GPU memory; KTX2 is the real VRAM path.
```

Do not report a WebP build as satisfying the profile's texture-memory budget;
GPU memory is unchanged by WebP compression.

If you bump `@gltf-transform/cli` and it starts depending on a sharp line that
already includes the fix, drop the override rather than carrying it forever —
and re-run `npm run ci`, since sharp is a native binary and a bad resolution
fails at import time, not install time.
