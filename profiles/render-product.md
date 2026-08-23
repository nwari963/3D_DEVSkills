# Render-pass template — product/static prop

## Purpose

Apply a stable preview workflow to product/static-prop assets.

## Preview rig

- Clay pass with neutral studio lighting
- Beauty pass with key/fill/rim
- Wireframe pass for topology evidence
- Locked front camera angle for comparison across iterations

## Camera and resolution

- Lens: ~50mm equivalent
- Front-on framing
- Resolution matches product profile preview defaults unless the brief requires otherwise

## Material intent

- Use at most two materials for form and material verification
- Keep material names stable across edits
- Use PBR nodes, not plain diffuse nodes, even for preview passes

## Review expectations

- Preview images open visibly
- Reviewer can judge form, lighting, and material direction from previews alone
- Preview passes are saved deterministically by script, not manually exported
- Passes are evidence used in the QA report and review page

## Conformance gate

This profile is satisfied when:

- All three passes exist
- All three pass in Hermes preview or file inspection
- No stray geometry or hidden objects appear in the canonical GLB
- Passes and canonical GLB come from the same saved scene state
