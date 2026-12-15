# engine-v2: START EVERY NEW VIDEO HERE (not kit/src, which is the old v1 starter)

Snapshot of the working engine from the Jensen project (2026-12-13). Live copy: the bornrich-engine folder (in the claude-workflow repo).
Copy these folders into a new Remotion project's src/ (or work inside the Jensen project).

- src/art/       our 2.5D toon rigs + faces (rig.ts, toon.ts) and the cast (cast.ts: Jensen ages, family, ELON37, engineers).
                 The user chose THESE faces and bodies: never swap them for flat SVG characters.
- src/v2/        the location style: anchors.tsx (tracks, At, row, m, Contact, TitlePill), layers.tsx (SVG card -> three.js
                 plane, alignDepth), kit.tsx (INK, o outline), sets/ (tainan.tsx street, spacex.tsx rocket factory, booth, short1).
- src/films/_kit toonfilm.ts: shots, camera, rigs, blink, DOF.
- src/films/elontest   THE TEMPLATE the user approved ("i liked the elon shot"): 3 cards (far z -6 blurred, main z 0,
                       front z 1.2), straight-on camera fov 24 at z 9.4, slow drift + push, cast standing on FLOOR_Y = y 0.
- src/films/anchortest same template, outdoor street.
- render.mjs / stills.mjs  local render and still scripts (copy into the engine's scripts/ with _out.mjs; pass --video "<name>").
- new-video.mjs  starts a video folder: ../<name>/{script,audio,out,final}.

New location = copy sets/spacex.tsx, redraw its Far/Main/Front cards on the tracks, every prop in 4 passes
(base+ink outline, shade, highlight, micro-detail). New person = a Toon line in cast.ts.
