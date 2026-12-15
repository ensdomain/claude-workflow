---
name: distinct-face-shapes
description: Every historical character needs their own head shape built from the portraits; never the default round toon head
metadata:
  type: feedback
---

Each new character gets a distinct face built from their real portraits (long/lean, fat/round, pear-shaped…), using the opt-in Toon face fields in toon.ts (long, chin, nose, lips, deep, cheek, pear, bigEye, lid, bulb, mouthW, jowls, blush, gaze) AND its own feature combo: brows, noseKind, mouthKind — a new head with the same brows/nose/mouth still reads as the same person. Never ship the default head for a non-East-Asian adult.

**Why:** 2026-12-14 the user said all faces looked "chubby and japanese", then "please not the same rounded face always be creative".

**How to apply:** render `stills.mjs 0 --id FaceSheet --who NAME` and compare against the portrait before any scene. Defaults stay untouched so Jensen never changes ([[jensen-no-glow-consistent-cast]]). Related: [[references-are-inspiration]].
