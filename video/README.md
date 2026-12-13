# Video engine

Built on the [style-short](https://github.com/kelano86/style-short) kit (MIT, FreshStack): Remotion + three.js.
Our additions:
- `src/art/`: code-drawn toon characters (`toon.ts`), rig, cast, eras, Vox-style map module (`map.ts`)
- `src/v2/`: the flat 2D vector kit (current style)
- `src/engine/`: paint, sky and VFX helpers
- `scripts/`, `tools/`: voice, mix, SFX, words timing, assembly, blank-frame check, Vast cloud render
- `src/films/`: the Jensen long-form chapters, kept as a worked example

Read `VIDEO_STYLE.md` (the rules we learned), then `STYLE_LOG.md` and `BUILD_PLAN.md` (the full history and the render recipe).

## Setup
```
npm install
copy .env.example .env      # then add your own keys
npm run studio
```
Rendered audio and images (`public/`) are not in the repo, so the Jensen chapters render without voice.
Make your own voice track with `tools/fal.py tts` (see `STYLE_LOG.md`).

## Workflow for a new video
1. `/reverse-video <link>`: tear down a reference video's style.
2. `/style-short`: three links from the channel plus your idea. Use their rules (pace, structure, captions), with your own story and characters.
3. Get a still prototype approved before animating.
4. Render, compare with the reference, fix the biggest gap, log it in `STYLE_LOG.md`, repeat.
5. When C: is low on space, set TEMP/TMP to another drive before rendering.
