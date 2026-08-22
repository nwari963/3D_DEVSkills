# Maintainer Approval — M2 Handoff

Use this when promoting M2 technical evidence to a maintainer-approved
handoff. This is the human gate; no script replaces it.

## Checklist

- [ ] Both new Blender-authored fixtures regenerate from `scripts/generate-blender-hard-surface-props.py`
- [ ] Both fixtures contain `source.blend`, `source.py`, `canonical.glb`, `web.glb`,
      `beauty.png`, `clay.png`, `wireframe.png`, `metrics.json`, `qa-report.md`,
      `asset-brief.md`
- [ ] `npm run ci` exits 0 on a clean checkout
- [ ] Primary previews passed human visual review
- [ ] Clean-scene Blender imports passed for both assets
- [ ] Lighthouse latest run passes configured thresholds
- [ ] QA reports contain SHA-256 hashes for `source.blend`, `canonical.glb`, `web.glb`
- [ ] QA reports contain reproduction command and full gate command
- [ ] Review timing recorded in browser-local storage is under 10 minutes for decision

## Approval record

Once approved, update `references/production-requirements.md`:

```text
M2 approved by ___________ on ___________.
Review elapsed: ___s.
```

Then commit with message:

```text
docs: approve M2 handoff
```

Do not merge or promote to department-ready until this record exists.
