# Production playbook: Shorts AND long videos (learned on real uploads)

This file is the skill's memory of real productions. **After every finished video, add what it taught to the
"Lessons log" at the bottom, and promote anything that held twice into the sections above it.** The skill is
meant to keep changing until the output is professional; a lesson that stays only in a project folder is lost.

The current, most advanced engine is the BornRich project: `e:/Ai Agent mint/youtube videos/bornrich-engine`
(ToonFilm kit, toon rigs, v2 2.5D sets, tools). Start new videos from a copy of its `src/`, `scripts/`, `tools/`
and `public/fonts` (never `.env`, `node_modules`, `out`), not from this skill's older `kit/`.

## 1. Formats

| | Short | Long video |
|---|---|---|
| Frame | 1080x1920, 45-60 s | 1920x1080 (render 2560x1440), 8-12 min |
| Pace | a new shot every ~2 s (reference: 33 cuts/min, 29% of shots under 1 s) | same pace; chapters of 90-130 s |
| Captions | burned-in, big, bold | none burned-in; YouTube CC from an SRT |
| Render | locally (52 s Short: 11 min on the user's PC) | rented GPU (Vast.ai), see section 5 |
| Structure | hook in 2 s, one line per beat, CTA to the long video | cold open (the crisis), rewind to AGE 0, chapters, callback ending |

A Short reuses the long video's research and cast: cheap, and it feeds viewers to the long video ("Related video").

## 2. The look (v2, decided with the user 2026-12-13)

- **Characters: our toon rigs and faces** (`src/art/toon.ts` bust faces, `src/art/rig.ts` 2.5D jointed bodies,
  `src/art/cast.ts`). The user rejected generic flat-vector faces and flat bodies: keep these. Never restyle the
  main character across ages; side characters are never a recoloured copy of one body (vary wardrobe and build).
- **Places: dense 2D vector sets in depth layers** (`src/v2/layers.tsx`: `layer(<Svg/>, viewBox, x, y, z)`; sets in
  `src/v2/sets/`). Wall card at the back, mid props, rigs, front props; a real floor plane. 15+ props per set, the
  place named in the set (signs, plaques, a calendar with the year). Outlines on every prop. 1 SVG unit = 1/300 m:
  draw props at real size (a mug is 9 cm), or the scale is wrong.
- **Bright:** night is navy with lit windows, never black; no objects floating on a dark void; DOF and vignette off.
- **Labels live in the scene:** pointer name tags, angled place cards, tilted year cards, red rubber stamps,
  comic SFX words. A stamp is at most ~40% of the frame width and fully inside it.
- **Expressions, never talking mouths** (narration is voice-over): grin, glare, sneer, gape, jawdrop, pout,
  grimace, eyeroll, sideeye, raised, wink, deadpan, plus the base set.
- **Gags per chapter:** a split screen, a counter/sign joke, a crowd reaction.
- **Vertical framing:** one face, a two-shot, or a prop close-up per shot. Three people side by side don't fit a
  vertical frame. Fill the whole frame (foreground props, set dressing at the edges).
- Seated characters: hips on the seat (`place(x, SEAT - legHeight, z)`) and a seat-front card to hide the legs.

## 2b. Layout and detail rules (2026-12-13, after the user compared our frames with the reference)

**2.5D, their way:** flat drawn cards at depths, a STRAIGHT-ON camera (no looking down at perspective floors), slow
sideways drift or push so cards slide, depth blur on far cards (`fz` + `ap`), sharp near frame elements.

**Never guess coordinates** (`src/v2/anchors.tsx`):
- Declare the tracks first: TITLE_Y, WALL_HANG_Y, HORIZON_Y, FLOOR_Y, ROAD_Y (SHORT_ANCHORS for vertical).
- Draw every prop around its own origin: bottom-centre for floor things, top-centre (the nail) for hung things.
  Place with `<At x y s>` on a track. Rows with `row(n, x0, x1)`, stairs with `stairs()`; a contact shadow under
  everything that stands.
- The main card's FLOOR_Y = world y 0 (card bottom at -(H - FLOOR_Y) * unit), so rig feet land on the drawn floor.
  Far/near cards with `alignDepth()` so they line up from the camera's rest position.
- People and hand props at real size (PX_PER_M); buildings and trees at STAGE scale (At s 0.45-0.6) so the whole
  house, sky and trees fit behind people. Title pill: white, rounded, dark outline, top centre.

**Detail recipe for every hero prop** (one level of shapes looks "so basic", the user's words about our scooter):
base shapes, a shaded side, a highlight/shine strip, trim or chrome, small parts (lights, handles, plates, bolts,
stitching, vents), texture lines, and a contact shadow. Background props get at least base + shade + 2 small parts.

## 3. Steps that worked

1. Research with sources; for real living people, every claim has a public source and allegations are worded as
   reported. Keep the sources for the description.
2. Script (`src/films/<seg>/script.txt`): Short ~130 words; long video one segment per chapter.
3. Voice: Clamon, `$PY -I tools/fal.py tts public/<seg>/voice_raw.mp3 src/films/<seg>/script.txt --voice
   cdnpdcqt2HW1XtKv2f3V --model fal-ai/elevenlabs/tts/eleven-v4` ($0.10 per 1000 characters, cap in
   `tools/fal_spend.json`). Master: `highpass=f=80,equalizer=f=135:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3,
   deesser,loudnorm=I=-16:TP=-1.5,alimiter=limit=0.89`.
4. Word times: `$PY -I scripts/words.py --film <seg>`. **Check for gaps**: Whisper dropped "forty thousand dollars"
   once; fill missing words from fal's `voice_raw.mp3.timestamps.json` (character times).
5. Build sets and shots (`ToonFilm` subclass; async `create()` loads SVG layers, then `core.collect`). Use
   `declare` (not `!:`) for fields set inside `build()`: class fields re-initialise after `super()` and wipe them.
6. Stills of every shot (`node scripts/stills.mjs <frames> --id <Comp> --out <dir> --scale 0.5 --nocaps`), a
   contact sheet, review, fix, repeat. Check: faces in frame, nothing covering faces, stamps inside the frame,
   props at real scale, no empty frame areas.
7. SFX: reuse the clean library (`public/*/sfx/clean/*.wav` + `meta.json`), new ones via `tools/fal.py sfx`
   (about 1 cent each, our own generated audio, no copyright claims). Cues in `sfx.json` on words; mix with
   `tools/sfxmix.py <seg>` (-14 LUFS).
8. Music: none yet (gap). Plan: generate an own mood library once (8-10 instrumental loops), `music.json` per
   video, ducked under the voice, out for a beat before reveals. Never "free music" sites (Content ID risk).
9. Render, mux, `tools/blankcheck.py`, look at frames from the final file, then hand to the user with a list of
   what's still weak.

## 4. Rules from the user (standing)

- Render long videos on a rented GPU, max ~2 h per rental unless the user agrees; Shorts may render locally.
- Say costs before paid calls; fal cap $5 unless raised.
- Never open or print `.env`; never upload it.
- Fix only the shots that are bad; keep the good ones.
- Don't interrupt a running production render; read-only checks only.
- Honest assessment: name what is still weak, never "mastered" before it is.

## 5. Long-video render (Vast.ai), the recipe that worked

- Image `nvidia/cuda:12.4.1-base-ubuntu22.04`, `NVIDIA_DRIVER_CAPABILITIES=all`, a European host.
- Chrome for Testing, `--gl angle-egl`; concurrency 2 (one heavy chapter needed 1): 16 tabs lost the WebGL
  context and rendered **white frames silently**. `src/Film.tsx` now cancels the render on context loss.
- `tools/vast/render_all.sh` (MODE=draft|final): retries at half concurrency, blankcheck after every segment.
- Patch Remotion's CPU count on boxes that under-report (`CPU_OVERRIDE`); LF line endings for shell scripts.
- Download, verify md5, destroy the instance, then review. ~$0.70 for a 10-min 1440p film.

## 6. Packaging

- Thumbnail (`src/Thumb.tsx`): split card, AGE 0 vs the rich version, our characters; 3 variants for Test & Compare.
- Title: "What If You Were Born as [Name]? | [Company]"; Short titles are hooks, not labels.
- Description: second-person hook paragraph, chapters (exact, from segment lengths), CTA, sources, dramatised /
  not-affiliated / not-financial-advice disclaimer, 3 hashtags.
- Altered/synthetic content: No for obvious cartoons (Yes if a real person's voice is cloned).
- Shorts: vertical and <= 3 min is a Short automatically; link the long video as "Related video" (needs the long
  video uploaded first; on mobile if the desktop field is missing).

## Lessons log (newest last)

- 2026-12-12, Jensen long video: WebGL context loss at high concurrency = white frames; blank checks must be
  robust to vignette/grain; map cameras must fit the map card or they show empty sea.
- 2026-12-13, reference teardown: their sets are full places (8-20 props/shot vs our 1-3), slim full-body cast
  with real wardrobe, bright flat outlined art, in-scene labels, gags; 33 cuts/min. Our maps and charts are weaker
  than we claimed.
- 2026-12-13, Short #1 (Jensen, 52.6 s, rendered locally in 11 min, $0.07): stamps came out oversized and cropped;
  default captions and HUD titles are too small for vertical; three-across framing fails in vertical; the 2.5D
  layered sets work and the user liked the result direction.
- 2026-12-13, anchor test (Tainan family, 16:9): tracks put every foot on the floor first try; real-scale houses
  filled the frame (fixed with stage scale); one-level props read as basic: detail recipe added.

- 2026-12-13, free-asset trial REJECTED by the user ("it doesn't match our style"). Openclipart CC0 house/car/sofa
  restyled with our ink outline still looked pasted in; the trial and every downloaded file were deleted. Rule: NO
  premade library assets. Every prop, building and room is drawn by us in code with the detail recipe.

- 2026-12-13, Elon rocket-factory shot APPROVED by the user. Engine + template snapshotted to kit/engine-v2 (read its
  README). Start every new video from engine-v2/src/films/elontest, never from the v1 kit/src, or the build falls back
  to the old look. Every prop: 4 passes (base fill + ink, shade band, highlight strip, micro-detail: rivets, seams,
  labels, stencils). Floors and walls must never be one flat colour: seams, safety lines, skirting, reflection band.

- 2026-12-13, reference screenshots set 2 (kid at TV, mom in kitchen, dad in office, 1978 main street, cinema crowd,
  hallway). Rules taken:
  SHOTS: most shots are MEDIUM (character waist-up, centred, ~60-75% of frame height); wide only to open a place.
    Mix in a back view (kid facing the TV), a crowd shot (one figure repeated in rows), a character turned 3/4.
  ROOMS: wall in two bands (wallpaper/planks/tiles on top, wainscot below), skirting, plank floor, a rug with a
    border. Hung things on one line (frames, sconces, a clock in the top corner). Realism tells: power outlets near
    the floor, cables, books of mixed colour and height, labelled products (DISH SOAP, COLA, VHS spines).
    Story props on the floor near the character (toy truck, popcorn, can).
  DEPTH: in medium shots the room behind is strongly blurred (our fz/ap); a dark blurred foreground edge frames
    some shots (an out-of-focus object on the FRONT card at a frame edge).
  LIGHT: night = dark grade + one source (TV, projector) with a soft cone. Clashes with the no-glow rule: ask
    the user before using light cones; default to a flat light shape.
  TAGS: AGE / year = dark card, bold serif, slight tilt, top-left. Names = white pill "MOM · NANCY" with a thin
    leader line to the person. Place = dark bar top-right "TOWN · STATE".
  MOTION (user, from watching): subtle and constant. Breathing, a slight sway or weight shift, one hand gesture or
    a few steps per shot, slow camera push or drift. Never big or fast moves: they break the rig and read as slop.

- 2026-12-13, 10-shot character test (messaging-app founder; src/films/durov = the multi-location template).
  FACE: a new person = new HairKind / Top in toon.ts + a Toon line in cast.ts; check with the FaceSheet composition
  (10 expressions) BEFORE building sets. First hair try was a tall helmet: hair must hug the skull (top ~50 px
  above it). Outfit variants of one person share a seed: bust() caches by seed + top, or variants collide.
  LIBRARY: src/v2/lib/room.tsx (Wall with real see-through window holes, Floor, Rug, WindowFrame, Frame, Clock,
  Outlet, Bookcase, Plant, Desk, lamps, Sky/Skyline by TOD). Time of day = TOD palette (sky bands, lit-window share,
  window light shape, interior tint) + a small grade per shot. Never a full-card wash over a window hole: it reads
  as tinted glass over the person.
  SHOTS: wide straight-on fov 24 z~8; medium = camera ~3.5-4.5 m from the subject, fov 26; close = ~1.3 m, ap 4+;
  low angle = camera y 0.45 aimed up; over-the-shoulder = 'back' expr + low-backed chair prop in front. World props
  (lectern, desk, tub, table) are cards at true depths; size them in real metres (a laptop is ~95 px wide, not 260),
  anything within ~1.5 m of the lens comes out huge and blurred. Gestures: one smoothstep in/out per shot.
  HUD: 'title' callouts are centred on x, 'place' callouts are left-anchored: place x = 0.95 - (chars*0.0165+0.04).

## 2026-12-14 — "two on a couch" scene (films/den, sets/den.tsx)
- **Scale the wall card for small rooms.** A full 1920 px card at 270 px/m is a 7 m × 3.3 m wall: in a medium two-shot the posters sit out of frame above the heads. Load the main card with `unit = UNIT * 0.7` (ROOM) so posters and string lights sit just above seated heads. World props stay true size.
- **World props in true pixels (270 = 1 m), never "scale it down later":** couch back 2.4 × 0.9 m at z 0.25, seat front + arms at z 0.95, coffee table at z 1.9 (goes soft at ap 2.4). People sit at z 0.55, y = SEAT − legHeight, SEAT 0.44.
- **Seated hands:** arms [0.16, −1.25, 0] puts both forearms across the lap. Hanging arms (+0.5 elbow) read as mannequins. One gesture = the elbow going to −2.15 for a second.
- **Fabric prints:** `Toon.print {kind: 'stripes' | 'plaid', c}` covers the torso and sleeves (`printOn`). The cache key includes the print. New hair: 'shaggy' (90s mop, jagged fringe). 'tuft' is a baby wisp: never on teens.
- **Foreground blur props must be low and small.** A tall box lid near the lens became a big tan smear, so it was swapped for a closed flat box.
- **The poster wall needs 4 passes:** a shadow offset, tape corners, a curled corner, a shade strip. Every title is original (no film or town names from the reference).

## 2026-12-14 — rig fixes: bare bodies and arms that bend
- **References are inspiration, never copies.** Take the kind of build (layering, density, coverage), then put our own cast, titles and places in it.
- **Bare-body shoulder rebuild: REJECTED by the user (2026-12-14).** Drawn deltoids on the torso, plus arms with no ink at the top and inner-edge ink only below the armpit, read as "more confusing". The plain inked-capsule arms came back. Don't retry that approach. Ask the user before another bare-body attempt.
  - Kept lesson: never fade a card with partial alpha to blend joints. Semi-transparent pixels write depth and punch holes in the card behind.
- **Arms:** use `ARM` poses (rest, lap, hip, explain, open, point, pointUp, wave, cheer, windup, release, follow) and `armAt(keys, t)`.
  - The elbow lags the shoulder by 0.07 s and the wrist by 0.14 s, so moves whip through the limb.
  - A raised arm always keeps an elbow bend (0.3–1.5).
  - A throw is 4 keys: windup, a short hold, release, then follow-through and drop.
- **Check gestures against props.** An arm behind a laptop or desk is a wasted gesture: use the hand on the open side of the frame.

## 2026-12-14 — seated characters, done properly (permanent rules)
- **Never fake sitting** by putting a standing rig behind furniture. Use `rig.sit(x, seatTopY, z)`.
  - It hides the leg chains and shows a seated lower body: thighs coming toward the camera (widening to the knee), knees splayed (SPLAY 60), shins to the floor, shoes facing us, the seat's shadow and the foot shadows.
  - Then `ARM.knees` with `foreL/foreR: 0.55` (forearm foreshortening) rests the hands on the lap. Ramp `fore` to 0 for a gesture.
- **Seating comes from the library:** `Couch` in lib/room.tsx, true size: back 0.87 m, seat top 0.46–0.55 m, arms 0.66 m.
  - The `dips` prop puts a sink and a shadow at each seat.
  - The couch card stands just BEHIND the sitters (ZC = ZP − 0.15), so their legs come down over its front.
  - Sitters at seatTopY 0.47.
- ~~Camera about 1.3 m high, looking down so the lap reads~~ SUPERSEDED by the FRAMING RULE below: seated people are framed chest-up and the lap is never shown. rig.sit still places them correctly.
- **Layout is checked in code:** `lib/layout.ts`'s `assertLayout`.
  - Sets keep a WALL table of item boxes; placement reads from it and the build throws `LAYOUT …` on any overlap.
  - Films can check that callouts never cover a face at the start, middle and end of each shot (den's checkShots).
  - First catch: the pennant hanging into the string lights.
- **Premium palette:** muted sets (dusty navy, warm umber, cream), shot grade `sat 0.92, warm 0.05`, and FilmDef `vignette: 0.45` (a flat edge darkening in Film.tsx, never a glow).
- **Clothed sleeves are continuous:** the upper sleeve's far end isn't inked, so there's no elbow ring. Bare arms are unchanged (the user rejected the bare-shoulder rebuild).
- **Review notes from outside tools (Google):** they had colour right and blur wrong (the reference wall is sharp), and they missed the real problem (fake sitting). Judge their advice against the frames.

## 2026-12-14 — FRAMING RULE (the user's standing rule: "fix this headache")
- **Most shots are UPPER BODY and close to the lens:** close-up (head and shoulders), medium close-up (mid-chest) or medium (just above the belly).
  - Seated characters NEVER show hips, knees or legs.
  - Full body only for a FEW standing shots (an establishing walk, an arrival).
  - Aim for about 80% upper body.
- **Never hand-place cameras.** Use `films/_kit/framing.ts`: `frame(subjects, 'cu' | 'mcu' | 'ms' | 'full', { place, side, lift, wider })`.
  - The frame's bottom sits on the size's cut line, and any extra height goes above the heads as set.
  - A push-in = `wider: 1.08` at the start frame.
- **The build fails** (`assertFraming`) if a non-full shot shows a belt line. Run the check at each shot's start, middle and end (see den's checkShots).
- **Room scale for close shots:** stand the wall card about 1 m behind the seat (WALL_Z −1.1), so it reads smaller behind the people.
  - Posters about one head tall (scale 0.7); string lights lowered so they show above the heads.
  - The wall layout stays in the WALL table and is checked.
- **Labels:** chapter box top-left; name tag in the gap above the person's head, checked against the faces.

## 2026-12-14 — Jakob Fugger (monk), a character built from a reference image
- **Workflow:** FaceSheet first (`stills.mjs 0 --id FaceSheet --who <CAST>`), then match the hair and the outfit, then one framed shot.
- **New `Top 'habit'`:**
  - The hood lies behind the neck, drawn before the neck.
  - A shoulder capelet with a stitched hem; a cowl rolling round the neck into a V; long fall folds.
  - The rig adds a rope cincture with its knot and ends, a wooden rosary and cross, and wide bell sleeves.
- **New hair `'fringe'`** (medieval page cut): rounded uneven locks made of Q-curves, never zig-zag teeth, which read as a saw. The ends flick over the ear tops.
- **Praying hands:** the rig's hands hide inside wide sleeves, so draw ONE `PrayHands` card (palms together, fingers up, small thumbs).
  - Pin it between `handWorld(0)` and `handWorld(1)` every frame, z +0.03, at 1.35× scale.
  - `ARM.pray = [0.18, -2.45, 0]`.
  - Hide the rig hands (`arms[i].end.visible = false`).
- **Characters from reference images:** keep their face shape, hair and clothes, but draw them in our toon system. Never trace or import the image.

## Face shape controls (2026-12-14)
User: "every face looks chubby and japanese". Cause: one shared head (wide cheeks, square jaw, flat chin), cheek blush
on everyone, no controls beyond jaw/heavy/young. Added opt-in Toon fields in toon.ts, all default to the old head so
existing cast never changes: long, chin, nose, lips, deep, cheek, blush, gaze. Non-East-Asian adults should set them
(start from FUGGER: long .7 chin .45 nose 1 lips .85 deep .8 cheek .8 blush .2). Also new: hair 'cap' (gold-netted coif,
drawCap) and top 'furcoat' (dark coat, broad tufted fur revers via furPath/furFill, `fur` colour). Check with
`stills.mjs 0 --id FaceSheet --who NAME` before any shot. Fugger was a merchant, not a monk (FUGGER_MONK kept as a generic monk).
- Sigismund (2026-12-14): more opt-in Toon fields: sweat (drops), jowls (double chin), furW (fur revers width so the
  coat shows at the shoulders), hair 'furhat' (drawFurHat: wavy temple locks + tufted fur hat, keep top <= -340 or it
  reads as a busby). furcoat doublet now has a brocade lattice. Fat + red = heavy 1, jaw 1.12, blush 2.4, red skin.
- Sigismund hair (2026-12-14): hair 'mane' = shoulder-length wavy silver from a receding hairline (furPath edges,
  back hair split into two shoulder masses with a gap for the neck, painted long strands). A solid back mass read as a
  hood. Toon `chain` = gold chain of office.
- Albrecht (2026-12-14), user: "not the same rounded face always, be creative". New opt-in Toon fields: pear (narrow
  temples, heavy jowls), bigEye, lid (heavy upper lid over the iris), bulb (fleshy nose tip), mouthW (small mouth;
  lips < 0 = fuller). Hair 'biretta' (drawBiretta): ridges must be LOW ROUNDED plates + pompom; pointed fins read as
  devil horns. Top 'cope': white shirt buttoned to the neck, crimson silk, gold-brocade orphrey bands with gems, a jewelled clasp.
  Rule: each new historical figure gets its own head shape (long/lean, round/fat, pear...), never the default head.
- Features (2026-12-14), user: "same eyebrows, nose and mouth = identical characters with different face shapes".
  New opt-in Toon fields: brows straight|arched|bushy|thin|tapered, noseKind hook|straight|bulb|button|wide,
  mouthKind bow|heavy|down|wide. Every new character picks a combination no other main character uses.
  Compare with the lineup sheet: `stills.mjs 0 --id FaceSheet --who A,B,C` (3 rows x 5 expressions).
- Tetzel (2026-12-14): eyeKind round|narrow|droopy|upturned (EYE_KIND table) + eyeColor (iris with dark ring); hair
  'tonsure' (bald dome, curly side masses, front lock); top 'dominican' (white tunic+scapular, black cappa panels, capuce
  as two shoulder shawls OPEN in the middle — a closed capuce hid all the white), `cloak` colour. pear < 0 = broad dome.
  Don't combine 'upturned' eyes with heavy `lid`: it slants the eyes and brings back the "japanese" look.
- Charles V (2026-12-14): Toon `beard` (beard(): furPath along jawAt() outline + moustache, mouth hole cut with
  evenodd; keep d small or it becomes a chest-length beard), mouthKind 'jut' (Habsburg jaw: open slit, lower teeth,
  heavy protruding lower lip), hair 'beret' (straight fringe + flat black velvet cap w/ gold badge; a curved hairline
  framing the face read as a leather hood), `fleece` (Golden Fleece ram on black ribbon).
- Locations (2026-12-14, Schreibstube test, films/schreibstube + v2/sets/schreibstube.tsx). User wants RICH sets with
  every minor detail. Lessons: (1) grade `exposure` is a MULTIPLIER (default 1.08) — never negative. (2) Props must be
  REAL SIZE (candlestick ~0.45 m, inkwell+quill ~0.3 m); user: "candle and ink way bigger than the character". Use the
  prop() size factor k. (3) Every prop must stand ON something visible — a foreground ledge out of frame made them float.
  (4) Tables in front of characters need a SOLID front (cabinet), or legs show. (5) Dark mood = painted chiaroscuro
  gradients in the wall card (ceiling + corners dark, candle-lit table brightest), not just exposure.

## Workflow: one engine, one folder per video (2026-12-14, user decision)
- `youtube videos/bornrich-engine/` = ALL code (engine, cast, sets, films, rules). It keeps learning; never move code out.
- Start a video: `node scripts/new-video.mjs "<name>"` → `youtube videos/<name>/{script,audio,out,final}`.
- Every render/still: add `--video "<name>"` (stills.mjs, render.mjs) → goes to `<name>/out/`. Engine `out/` stays empty.
  A misspelled name fails loudly (no silent folder).
- Ship: copy the final video + thumbnails + Short into `<name>/final/`, write lessons here, then empty `<name>/out/`
  ONLY with the user's yes (deleting is permanent).

## Arms: soft sleeves (2026-12-14, user approved: "its better")
- Toon `sleeve: 'soft'` (rig.ts `sleeveTex`): sleeve swells between joints, velvet sheen stripe (lit from one side, same on both arms), 2-3 uneven folds = blurred lit ridge over a dark crease, starting at the edge and dying out near the middle; fur cuff at the wrist for top 'furcoat'. Same joint geometry, so poses are unchanged.
- Thin crease lines vanish on black velvet; evenly spaced full-width folds read as armour bands. Keep folds uneven and short.
- On for FUGGER, SIGISMUND, ALBRECHT, TETZEL, CHARLES_V. Give every new period character `sleeve: 'soft'`; older casts (Jensen etc.) keep plain tubes.
- Still stiff: arms hang straight down; that's the pose, not the sleeve. Pose work is a separate test.

## Pope Leo X (2026-12-14)
- New: hair 'camauro' (red velvet cap, ermine rim), top 'mozzetta' (red velvet shoulder cape, ermine hem + front strip, over a white damask rochet). In the rig the mozzetta's upper sleeves are the cape colour (`cloak`) with an ermine band at the elbow, the forearms the rochet: otherwise the cape reads as a waistcoat.
- Two red-clad churchmen looked like twins (same pear face, lidded eyes, straight nose). Always check a new character in a LINEUP against the closest existing ones (`--who A,B,C,D`), not alone.
- Ermine tail-tips: few and big (4 on a cap rim); many small ones read as ruler ticks.
- Fixed: the far-cheekbone shadow was drawn at a fixed x and floated mid-cheek on wide faces; it now scales with jaw*heavy.

## Throne Room location (2026-12-14) — 2 of 9 for the Fugger video
- Set: `v2/sets/throneroom.tsx` (SpainSky, ThroneWall, Dais, Throne, ColumnHalberd, Candelabrum, Runner, Eagle). Film `ThroneTest`: Charles V seated with rig.sit on a 3-step dais (feet at floorY = dais height; throne card ZP-0.15; dais front ZP+0.07 so no gap shows).
- A flat card can lie on the floor: layer() is centre-anchored, so `m.rotation.x = -PI/2; m.position.set(x, 0.004, zNear + len/2)` (used for the runner coming toward camera).
- v1 mistakes caught on review: a brocade motif that read as EYES (draw a real pomegranate damask), random-colour squares for stained glass (design it: ground, quarries, medallions), columns standing exactly in front of the windows (project positions to the wall first), giant bright chessboard floor (small muted tiles + floor shadow), crockets that read as teeth (curled leaves).
- Depth for a front-on hall: near columns at the frame edges (z ~1.4) in the wide shot only, mid columns on pedestals, candelabra in front of the dais, the runner on the floor.
- User reference image (AI-painted hall) used as inspiration only: red-marble columns w/ gilt capitals, candelabra, runner toward camera, narrow pointed banners.
- Not built yet, need the user's yes: golden light shafts, the floating glass shards / stained-glass smash-through.

## Rig seams in far shots (2026-12-14, user spotted "transparent lines" between arms, hands, shoulders and body)
- Cause: every rig part is a transparent card that WRITES DEPTH. If a front card (upper sleeve) was drawn before the card behind it (forearm), its soft anti-aliased edge blocked the back card there, and the background showed through as a hairline. Proven by removing the throne: the sliver turned floor-coloured.
- Fix (rig.ts): fixed back-to-front renderOrder for the parts (shin 0.5, thigh 1, shoe 1.5, torso 2, seated 2.5, hand 3, forearm 4, upper arm 5). Other scene objects stay 0, so props in front still hide the rig correctly (checked: Fugger behind his table, no line).
- Also: soft sleeves draw no rim light: one texture serves both arms, so a rim lands on the inner edge of one and reads as a seam.
- Wrong turns worth remembering: bigger elbow discs / wider forearms did NOT help (it was never geometry). Diagnose a seam by changing what is behind it before reshaping anything.

### Stages against a back wall (Throne Room, 2026-12-14)
- Never paint the floor onto the wall card when a real 3D stage stands in front of it: the painted floor rises above the stage at the wall and shows "behind" the throne. Use a real flat floor card (MarbleFloor) and shift the wall card so its HORIZON_Y sits at y 0, so the wall stands on the floor.
- Build a dais from per-step risers + treads (StepRiser/StepTread). Run the top tread back to WALL_Z so the stage touches the wall; put the throne ~0.35 m from the wall, against the cloth of estate, not mid-room.
- Show the stage from a slight side angle (camera x ≈ 0.9–1.3 m off-axis) in at least one shot: dead-on it reads flat and the wall contact is invisible.

### Venice (2026-12-14): an outdoor set in depth, and what "cinematic" means to this user
- Outdoor water sets: the far bank is one wide card (BG_U 0.03 m/px, vb 2x the frame wide so side angles never see its edge) standing with its HORIZON_Y on the water level; the water is a real flat card 0.35 m below the quay (sun streak lined up under the card's sun); the quay is a flat floor card. Draw backgrounds first: renderOrder -4 / -3 / -2, props in front of the character +6.
- A long arcade or side wall: a card turned 90° (rotation.y = PI/2, drawing's left edge nearest the camera), with the columns as billboards on its line. Real perspective in side shots for free.
- Keep tall poles, stalls and boats out of the close-up's background window (it shows only ~7 m across at the mid distance); check the MCU still first.
- Far landmarks (domes, campanile) read huge if drawn at the bank's scale: draw them small and near the vanishing point.
- Tested a teal/orange split-tone grade + backlit set shading for a "cinematic" look: the user preferred the bright warm version. Don't darken whole sets; get the feel from fog/haze on far layers, dark near framing, fewer competing colours, particles. Show a before/after first.

### Banquet Hall (2026-12-14): a full interior in 3D
- A whole room from cards: floor face-up (rotation.x -PI/2, top edge far), ceiling face-down (rotation.x +PI/2, top edge NEAR), back wall standing, side walls turned (rotation.y -PI/2 = faces -x with its left edge far; +PI/2 = faces +x with its left edge near). Cross beams as billboards at the pilasters' z, so beams, braces and wall pilasters line up.
- A table in 3D: top laid flat at table height, long sides turned (DoubleSide so either side shows), near end standing; things on it as billboards drawn at 2x and placed at UNIT/2. Seated host at the head facing camera: the table hides his legs.
- A card is centred on its viewBox: if the drawing's box isn't centred on the object (a pillar with an arch sweeping one way), offset x by the box's centre or it lands off-frame.
- Flagstones/tiles need a grout base rect under them, or gaps show the void.
- Haze test: THREE.FogExp2 works on our cards for free. 0.05 is invisible when the fog colour is near the walls; ~0.09 with a darker warm grey softens the far end without dimming the room. Kept off until the user picks.

## Full mouths + glasses (2026-12-14, Buffett will Short)
- User: "i want kinda real mouth that can look better and has better expressions". New opt-in Toon `mouthStyle: 'full'` (toon.ts fullMouth + MOUTH_SHAPE): per expression a half-width, left/right corner lift (smirks are lopsided), seam dip, opening, teeth ('up' | 'clench'), tongue, smile creases. Darker upper lip with a cupid's bow, fuller lit lower lip with a highlight, hard inked seam, light ink on the outer lip edge, chin shade. Drawn 1.2x so it reads on a phone. Existing cast keeps the line mouth unless opted in.
- Bug caught: building the lower lip from the inner UPPER line painted over the opening, hiding teeth and tongue. The lower lip starts on the inner LOWER line.
- New opt-in `glasses: '<frame colour>'` (rounded-square rims inked on both edges, flat reflection streak, keyhole bridge, arms to the head) and `browColor`. Lens top must sit below the brows (cy 12, fh 40), or the brows vanish behind the frame.
- FaceSheet `--who NAME:all` = 20 expressions; `--who NAME:mouth` = mouth close-ups. Use both before any scene.
- Shorts: the Jensen Short (films/short1) was judged "not good at all": never use it as a template.

## Captions placed by code (2026-12-15, Buffett Short; user: "captions show above great details or on the head or faces")
- A fixed caption y fails in vertical: close-ups put the face where the caption sits. Each caption chunk now gets its own y: films/buffett placeCaptions() projects the face box (rig head origin ±230/+300/-240 torso px) and key props (card boxes shrunk to the drawing) every 0.1 s across the chunk (never before t=0) and picks the first safe height: lower third first (0.74, 0.68, 0.62), then the top band (0.18-0.34). No height free = the build fails and lists every blocking box with coordinates. CaptionStyle.at carries the result; long chunks shrink to fit (15 chars at full size).
- Lessons from making it pass: cards are CENTRE-anchored (a "bottom" placement sank the will half behind the desk front); a slide-up from below drags the face through the lower third, so reveal by tilting the camera up instead (the face enters from the top); keep props that rise into the lower third (the can) inside short captions; a chunk that runs across a cut must fit every shot it spans.
- Never build a camera helper that registers state inside a per-frame cam function (push() inside cam(t) added a framing record per frame).

## Buffett will Short (2026-12-15): lessons
- Captions: the user prefers ONE fixed height (y 0.8) in every shot over code-placed captions. Keep faces in the upper ~65% instead (lower the camera target 0.1-0.15 m when a face sits low).
- at(word, n) counts from 0 and must match words.json exactly: print the word list before writing cuts.
- Never call push()/frame() inside cam(t): cache it (a Map keyed by its arguments) or it registers a framing record every frame.
- Props wider than the 9:16 frame (receipts, padlock rows): check width = 2*d*tan(fov/2)*9/16 before placing; the first receipt and padlock rows were clipped.
- Tall props (hourglass): size them so a 2.5 m camera sees the whole thing, and keep any plate/label above the caption line.
- Mixes with two beds + a mute beat don't fit scripts/mix.py: a per-film ffmpeg mix (video folder script/) is fine; bed ~20 LU under voice, master -14 LUFS.
- fal sfx: max 10 concurrent requests.
- VOICE: never speed up (atempo) or close pauses to fit the picture — the user heard it as choppy and re-recorded. Keep the take natural; the cuts follow at() and move with it. Whisper drops "$" numbers: align the script's words to Whisper with difflib and fill gaps, checking each filled number against silencedetect.
- Name-tag intros need ~1 s per person minimum; 0.4-0.6 s read as rushed.
