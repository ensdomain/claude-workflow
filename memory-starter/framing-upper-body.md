---
name: framing-upper-body
description: Standing rule — most shots upper body close to camera (chest/belly cut); seated never show knees/legs; full body only for a few standing shots
metadata:
  type: feedback
---
Majority of shots: upper body near the camera (close-up head+shoulders, mid-chest, or just above the belly). Seated
characters never show hips/knees/legs. Full body only in a few standing shots. Build cameras with
`films/_kit/framing.ts` frame() and keep assertFraming on so a belt line in frame fails the build.

**Why:** the user saw legs "glued to the couch" in the couch test and called it a headache (2026-12-14); reference
channel frames people close, chest-up, with the set above their heads.
**How to apply:** every new scene, pick sizes per shot (≈80% cu/mcu/ms), use frame(), check stills. Supersedes the
wide/full-body habit. Related: [[characters-sit-properly]], [[jensen-framing-expressions]].
