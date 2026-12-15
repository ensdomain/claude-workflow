---
name: characters-sit-properly
description: Seated characters must use the rig's real sit mode, never a standing rig hidden behind furniture; layout overlaps checked in code
metadata:
  type: feedback
---
Any seated shot (couch, chair, car, dinner) uses `rig.sit()` + the library seating + ARM.knees with forearm
foreshortening; never a standing rig behind a seat. Sets keep a WALL box table checked by `assertLayout` so nothing
overlaps; callouts are checked against faces. Muted palette + vignette for interiors.

**Why:** the user saw the first couch scene as "standing behind a giant couch" and asked to fix it "for eternity"
(2026-12-14); they want premium, mistake-free scenes.
**How to apply:** before any seated scene, read style-short/references/production.md's "seated characters" entry and
build from kit/engine-v2 (rig.ts, lib/room.tsx Couch, lib/layout.ts). Related: [[references-are-inspiration]], [[bornrich-2d-style]].
