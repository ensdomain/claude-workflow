# Style log: the detailed toon look

Read this before building any new scene. Add to it after every round: what changed, what worked, and what's still wrong.

## The look (rules that hold)
- **Characters are code, not AI images.** Drawn on canvases in `src/art/toon.ts`, one cached texture per expression, so they can blink, talk and react. The user rejected AI-generated character images because they can't be animated and read as "AI slop".
- **Realistic proportions.** Square jaw, wide cheekbones, a thick neck and broad shoulders (about 2.6 head-widths). Not cartoon eggs.
- **Ink.** Silhouettes about 7 px, inner lines 2.5–4 px at partial alpha.
- **Shading.** A crisp cel band on the side away from the key light (`band()`, shift about 60 px on a face), soft painted gradients on top, and an orange rim light (`RIM`) on the far edge.
- **Detail.** Stubble, forehead lines, eye bags, smile lines, leather sheen, hair as locks with silver strands.
- **Composition.** A warm additive glow behind the hero's head. The background is painted and soft, and depth of field blurs it more (`aperture` 3–5, focus on the subject).
- **Finish.** Grain and vignette go on in the ffmpeg encode (`vignette=PI/5,noise=alls=7:allf=t`), not in the scene, because depth of field would blur them.
- **Grade.** exposure 1.08, sat 1.12, contrast 1.05, lift 0.02, bloom 0.35 at threshold 0.9.

## Engine gotchas
- **Depth-of-field strips.** The depth pass draws each card as a full rectangle unless the mesh has `userData.normalMaterial`. Give every card the alpha-cut shader (see `card()` in `films/coldopen_toon/film.ts`); glows and overlays write no depth.
- **Render temp goes to E:.** Set TEMP/TMP=E:\rtemp; C: is nearly full (ENOSPC).
- **Frames render out of order** (concurrency 2), so no shot may rely on state set in an earlier shot. Set positions every frame (e.g. `setToon(..., y)`).
- **Labels go at the subject's depth,** or the depth of field blurs them.
- **A camera that looks along x needs `fd` (focus distance), not `fz`.** `fz` measures focus along z only, so side-on race cameras focused on nothing. Use `fd: (t, cam) => cam.pos.distanceTo(subject)`.
- **Cards seen head-on go edge-on.** Turn crowd cards toward the lens but cap the turn: stay at least 55 degrees off the heading (`race()` in coldopen_toon) so the cards always read as moving.
- **A montage costs nothing.** Any shot can replay other shots' `cam`/`act` at mapped times (`clipAt` in coldopen_toon). The rewind plays 8 earlier shots backwards this way.
- **Live numbers go in the HUD.** A callout with `count: [from, to]` counts in log space ('#' in the text).

## Voice
- **Clamon** via fal ElevenLabs v4 (`tools/fal.py tts`). Master with ffmpeg: HPF 80, +2 dB at 135 Hz, 3:1 compression, de-esser, loudnorm -16 LUFS, limiter. Time the words with `scripts/words.py`.
- **The read.** Clamon's natural read, about 2.6 words a second. Not slowed, no exclamation marks. Ellipses for weight.

## The hook (the first 15 seconds)
- **A cut on every phrase,** about 1–2 s each. Mix extreme close-ups (gavel, hand, lens, eyes, mouth) with a wide or low-angle establishing shot.
- **Motion every shot:** a push, a rush, a whip pan (`whip()`, with motion-blur subframes), a crash zoom (fov 34 to 13 in 0.14 s) or a track past faces.
- **Hits land on words:** the gavel on "December", the date title on "2026", the flash white-out on "Flashbulbs"/"face", the jab on "know"/"thing", the crash zoom on "What".
- **Every hit has a sound:** fal ElevenLabs SFX v2, $0.002/s (`tools/fal.py sfx`). Mix with `tools/mix_coldopen_toon.py`, events on word cues: room murmur under the hearing, risers under a push, a heartbeat under the sweat close-up, a swell into the transition.
- **Extreme close-ups need `res = 2` busts** (`bust(T, e, 2)`) or the face goes soft.
- **Mix level:** -14 LUFS, true peak -1.5 (`alimiter ... level=0`, or ffmpeg's limiter re-boosts).

## Rounds
- **R1 (2026-12-10, StyleTest).** First toon busts. Faces were egg-shaped, the necks thin, the shading band too faint, the hair a helmet, the framing too tight, and depth of field came out in strips. All fixed.
- **R2 (2026-12-11, ColdOpenToon).** The full cold open, 13 shots, in toon style. Added a taller canvas (hips), kid, teen and baby (`young`), bowl and tuft hair, smug and sad expressions, a back view, a moving box and a toilet brush.

- **R3 (2026-12-11).** A heated 11-shot opening (gavel slam, doors burst, oath hand, low-angle dais, lens flash, whip pan, squint white-out, track past senators, pointing jab, crash zoom, sweat close-up). Painted the Senate wall and dais (`senateWallBG`, `daisFront`). Added hands (`hand('oath'|'point')`; merged-Path2D fills came out empty, so fill each piece), a gavel, a press camera, a sweat drop and a title card. First SFX mix.

- **R4 (2026-12-11, user notes on toon_v2_heated).** Clean SFX (onsets trimmed, v3 replacements), HUD callouts, a full-body jointed rig (`art/rig.ts`) for the Kentucky kid, an engraved $1 bill clear of the mics. The rewind now travels: the tape plays 8 earlier shots backwards, then a 1993 diner booth (3 founders, napkin sketch), the same diner in 1978 (busboy walking at us with a tub), and a 1963 Tainan nursery (a blank NAME on the card). The sperm race is now a live sports broadcast: 18 lanes, 5 start lights synced to the words (lights out on "sperm"), a LANE 9 close-up with a headband, a position counter 148M to 1ST, and a golden egg. New art in `art/eras.ts`.

## Still to improve (next rounds, in order)
1. **Faces read too round and cute.** More angular anatomy: eye sockets, cheekbone planes, nose shading.
2. **Jensen's likeness.** A longer face, the real swept silver hairline, smile lines.
3. **Sets still flat (coldopen/art.ts):** stage, HQ, bathroom, newspapers, race, gallery. The Senate is repainted.
4. **Hands and arms.** Arms up at the keynote, hands holding the box, the globe and the brush.
5. **Keynote:** Jensen is small and washed out by green light. **Globe:** the green glow tints his face.
6. **After 13 s the pace drops** to the old 4–6 s shots. Carry the insert-every-2-s rhythm through the rest.
7. **No music bed yet.**

## 2026-12-13 — Vox-style maps: adopted for the NEXT videos (not re-rendering the Jensen video)
Source read: github.com/iart-ai/map-animation-skills (MIT; a guide, not code). Decision: take its ideas into OUR map module
(src/art/map.ts + the 3D map card), not its SVG/Remotion pipeline — maps must keep our DOF, grain, grade and ink so they
match every other shot. Build list:
1. 12fps stutter on map GRAPHICS only (pins, routes, labels): quantize t to 1/12 s for overlay drawing; camera stays smooth.
2. Focus + context: target country/state fades in lit, the rest dims; one colour = one meaning for the whole video.
3. Pin drop: falls in with a small overshoot/settle, then its label appears (after the pin lands).
4. Fixed-size labels: pin/place labels drawn in the HUD layer at the projected point, not painted on the texture
   (texture labels balloon and blur when the camera flies in).
5. True great-circle routes (sample the arc on the sphere) instead of the approximate upward bow.
6. Natural Earth lakes layer (public domain) — the 110m country polygons have no Great Lakes.
7. fitMap() for every map camera by default (no blank sea band, no cut labels) — ch1/ch5 have it; make it the kit default.
Slow, deliberate camera moves (establish, don't whip). Skip: Google Earth Studio / After Effects path.

## 2026-12-13. Reference teardown: next-build visual gaps
Full list: teardowns/bil-myers/VISUAL_GAPS.md. Top 3: (1) sets are full lived-in places with 15+ props in 3 depths, ours are one wall plus one prop; (2) full-body slim characters with per-person wardrobe, ours are big-head busts in recoloured copies of one body; (3) flat outlined 2D vector look, bright even at night, ours is dark 3D with DOF and vignette. Switching from 3D diorama to 2D vector is an open decision for the user.
