---
name: engine-and-video-folders
description: bornrich-engine holds all code and keeps learning; each video gets its own outputs-only folder next to it
metadata:
  type: project
---
`bornrich-engine` is the one engine for every video. It keeps learning (new characters, faces, sets), and all code stays there.
Each video gets its own folder for outputs only (script, audio, renders, finals), next to the engine.

**Why:** code copied per video forks and stops improving; one engine gets better with every video.
**How to apply:** start a video with `node scripts/new-video.mjs "<name>"` (makes ../<name>/{script,audio,out,final}).
Render with `--video "<name>"` on stills.mjs/render.mjs. When it ships: finals into `<name>/final/`, lessons into the skill's production.md. Related: [[skill-keeps-learning]].
