# BornRich engine

The one engine for every video: Remotion + three.js, everything drawn in code.
It started from the style-short kit (MIT, FreshStack) and keeps learning with every video. All code stays here.

## Setup
```
cd bornrich-engine
npm install
```
Create a `.env` file here with your own keys (never commit it):
```
ELEVENLABS_API_KEY=
FAL_KEY=
VAST_API_KEY=
```
Fonts (OFL) are included in `public/fonts`. Voice, audio and renders are not, so old films render silent.

## Make a video
1. In Claude Code: `/style-short` with three links from a channel you like plus your idea.
   The skill reads `references/production.md` (the playbook) and builds from this engine.
2. Start the video folder: `node scripts/new-video.mjs "<name>"` makes `../<name>/{script,audio,out,final}`.
3. Stills first, get them approved, then render. Always pass `--video "<name>"` so outputs land in that folder.
4. When it ships: finals into `<name>/final/`, and the lessons go into the skill's `references/production.md`.

## Where things are
- `src/art/`: toon faces and bodies (`toon.ts`), rig (`rig.ts`), cast, map module
- `src/v2/`: location style (anchors, layers, sets)
- `src/films/_kit/`: shots, camera, framing checks
- `scripts/`, `tools/`: voice, mix, SFX, word timing, assembly, blank-frame check, Vast cloud render
- `STYLE_LOG.md`: the style history
