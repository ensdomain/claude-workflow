# Build plan: the first 5 minutes

**Target.** About 5 minutes: the cold open, Chapter 1 (The Wrong School) and Chapter 2 (The Denny's Booth), from script_v2_narration.md. It ends on "it's thirty days from death." After review, the same pipeline continues to the full ~11 minutes.

## The user's notes on toon_v2_heated (2026-12-11): every item must be addressed
1. **Clean SFX that land exactly on their cues.** Three were sharp, at about 9 s, 11 s and 13–14 s. *Done:* `tools/sfx_clean.py` (trim, peak -6 dB, loudest-point meta), `tools/sfxmix.py` with `sfx.json` per segment (align 'on'/'hit'), and the harsh ones replaced with fal Sound Effects v3, chosen by measurement.
2. **The rewind can't happen in the same court.** It must travel: the tape rewinds through the earlier shots in reverse, then real places and eras: 1993 Denny's booth (before the jacket), 1978 teen busboy at Denny's (before the billions), 1963 Tainan maternity ward (before a name). **DONE:** tape montage of 8 shots backwards, then diner 1993, busboy 1978, nursery 1963.
3. **The callout boxes at about 30 s are overexposed and unreadable.** Use clean callouts without glow: a HUD overlay layer (DOM, not in the 3D scene), in the safe area, with no bloom and no depth-of-field blur.
4. **The kid scrubbing toilets is half a character** with no legs or hands. A full-body scene must show the complete body: arms, hands, legs, shoes. **DONE (cold open):** jointed full-body rig (src/art/rig.ts), tiled bathroom, toilet, brush in the bowl.
5. **Most scenes are upper body only.** Sometimes show full bodies. Needs a full-body rig (limbs as jointed cards).
6. **The sperm race was epic but sloppy.** Show the sperm racing from the start line, and Jensen's sperm wins. It carries into Chapter 1's "You win." **DONE:** broadcast-style race, start lights, hero lane 9, position counter, golden egg.
7. **Documentary scenes:** informative text and documentary motion, rich info and visuals (maps, dates, timelines, numbers).
8. **Prop placement:** the microphones float above the desk, and "DECEMBER 2026" sat slightly out of frame. Props must sit on surfaces; text stays inside the title-safe area (HUD).
9. **The $1 drop:** the bill blends into the microphones in front of Jensen and looks cheaply designed. Redraw a detailed bill (engraved green, ornate border, portrait oval, corner 1s, a curl) and land it on open table space clear of the mics, with a shadow. **DONE:** T.dollarBill() engraved note with a curl, lands left of the nameplate with a contact shadow.
10. **Partial edits:** go back and edit one part without re-rendering everything, so the video is split into segments.

## Segments (each its own voice, words, film, sfx.json and render; joined by tools/assemble.py)
| seg | covers | key visuals |
|---|---|---|
| coldopen_toon | cold open (about 70 s) | heated hearing hook, headlines, HQ, $1, Kentucky (full body), globe, rewind through time, sperm race start |
| ch1a | "You win." to "Alone." | the race won (egg flash), Tainan 1963 birth, map Taiwan to Thailand to USA, mom's dictionary words, the two boys on a plane |
| ch1b | Tacoma to the toilets | Tacoma uncle, the Oneida sign, the dorm and roommate's scars, bullies, toilets (full body scrubbing) |
| ch1c | the deal | reading lessons, push-ups (full body), "trade a bad hand" title, "It's a diner." |
| ch2a | Oregon to "You're going to need it." | family reunion, skipped grades, table tennis (full body), Denny's kitchen chaos |
| ch2b | OSU to Nvidia's name, cliffhanger | education timeline (doc), 1993 Denny's booth with Chris and Curtis, $40,000, "invidia", "thirty days from death" |

## Order of work
1. ~~SFX cleaning and mixer~~
2. Segment assembly (`tools/assemble.py`) and a per-segment render script
3. HUD callouts (React overlay) and the DECEMBER title, mic placement
4. Full-body rig (`src/art/rig.ts`)
5. Cold open: ~~Kentucky full body~~ (done), ~~$1 bill~~ (done), ~~the rewind through time~~ (done), ~~the sperm race~~ (done); next: review the full render
6. Voice for ch1 and ch2 (fal ElevenLabs v4, Clamon), split per segment
7. Build ch1a to ch2b, with SFX and a music bed
8. Assemble the 5-minute cut and review

## Progress log (newest last)
- **2026-12-12. Voices done for all 5 chapters** (fal v4 Clamon, mastered, timed): public/chN/voice.wav, src/films/chN/{script.txt,words.json}. Lengths: ch1 97.8 s, ch2 88.6 s, ch3 109.0 s, ch4 93.5 s, ch5 (see voice.wav). One segment per chapter (the ch1a/ch1b split above is dropped).
- **Shared kit:** src/films/_kit/toonfilm.ts (ToonFilm base: card, floor, toonCard (hidden until setToon), rig, extra, talk, pop, shot rendering with fz/fd DOF). Subclass fields assigned in build() must be `declare`d (the base constructor calls build() first).
- **New art:** src/art/cast.ts (DAD, MOM (bob hair), BRO, UNCLE, ROOMMATE, BULLY_A/B, J5/J9/J15/J30), src/art/ch1.ts (home, flask, dictionary, word cards, airport, suitcase, Tacoma, brochure, school, dorm, playing cards, scars, wood table, felt), src/art/map.ts + geo.json (Natural Earth 110m maps: mapTex regions, drawRoutes with plane and pins).
- **Ch1 built** (src/films/ch1, comp Ch1, 31 shots), stills reviewed and fixed. Not rendered (renders go to Vast.ai). Next: ch1 sfx.json, then ch2..ch5 the same way.

- **Ch1 sfx done** (sfx.json 42 events, mix -14.0 LUFS). Cold open fixed: Jensen walks the aisle full-body (jWalk rig), stray busboy removed (needs a re-render on Vast).
- **Ch2 built** (src/films/ch2, comp Ch2, 27 shots; art src/art/ch2.ts: classroom, ping-pong table/paddle/ball, kitchen, tickets, CRT + live 3D game (drawGame with a stutter), chip dies, night desk, books, napkin name write-on, days-left calendar; cast CO1/CO2). Stills reviewed and fixed (white paper props bloom: keep paper below ~#e0d8c0). sfx.json 36 events, 8 new sounds; out/ch2/mix.wav at -14 LUFS. Next: ch3.
- **Ch3 built** (src/films/ch3, comp Ch3, 33 shots; art src/art/ch3.ts: curves vs triangles panels, standard card, retail box (name, RETURNED stamp), contract (open/void/paid), Tokyo boardroom, staff grid 100→40, emulator cabinet, live benchmark, GPU word; cast EXEC_A/B/C). Reuses ch2's chip dies, CRT game, calendar, night desk. Stills reviewed and fixed. sfx.json 32 events (6 new sounds); out/ch3/mix.wav at -14 LUFS. Next: ch4.
- **Style rule from ch4 on (user, 2026-12-12):** no glow text, no glow/halo cards; flat premium type and props; light with the grade. Characters stay consistent across ages: J30 → J42 (2004–2012, grey 0.14, the leather jacket arrives) → T.JENSEN (2022 on).
- **Ch4 built** (src/films/ch4, comp Ch4, 25 shots; art src/art/ch4.ts, all flat: stage, closet, monitor + live code/chat, science tiles, bar/line charts, newspaper, speech bubbles, gpu card, Toronto lab, contest leaderboard (real 2012 numbers: 15.3% vs 26.2%), name tiles (names only, no logos), flat chip, skyline, cracking floor; cast J42, RES_A/B/C). Stills reviewed and fixed. sfx.json 42 events (6 new sounds); out/ch4/mix.wav at -14 LUFS. Next: ch5.
- **Ch5 built** (src/films/ch5, comp Ch5, 37 shots; art src/art/ch5.ts, flat: data hall, Capitol, wire cards, front pages, case files (people in the news as silhouettes only), phone feed, 33-year timeline, resignation letter, boardroom + empty chair, day tiles, $1 paycheck, world engine dots; reuses the cold open's Senate set without its glows; callbacks to ch1-ch3 in sepia; cast BOARD_A/B/C). Stills reviewed and fixed. sfx.json 46 events (2 new sounds); out/ch5/mix.wav at -14 LUFS.
- **ALL SEGMENTS BUILT (2026-12-12).** segments.json lists coldopen_toon, ch1..ch5 (≈ 9 min). Nothing rendered since the cold-open fixes: next step is Vast.ai: rent a GPU (state the cost), copy the project, run tools/render_seg.sh for each segment, tools/sfxmix.py <seg> <video> for each, tools/assemble.py, download out/video.mp4, destroy the instance.
- **Vast render recipe (2026-12-12, worked):** filter verified, rel ≥0.99, ≥32 vCPU, ≥64 GB, RTX 3090-class, ≥500 Mbps, sort by price (picked #64801771, 3090 + EPYC 64 vCPU, $0.298/hr). Image nvidia/cuda:12.4.1-base-ubuntu22.04, SSH direct, key ~/.ssh/vast_ed25519. Upload /e/rtemp/vast/proj.tgz (no .env), `bash tools/vast/setup.sh` (npm install, not ci). **GPU WebGL needs Chrome for Testing**: `--chrome-mode chrome-for-testing --gl angle-egl` (headless-shell sees no GPU: VENDOR 0xffff; vulkan "works" but renders blank pages - always pull one frame and look). 1440p master: `--scale 4/3 --outscale 4/3` (exact fraction, 1.3333333 fails). Throughput ≈ 4.6 fps with CONC=16 (24 was slower). Full video ≈ 65 min. The user's upload is slow (~3.5 Mbps). Watchdog: a local background job DELETEs the instance at 1h55m.

## 2026-12-12 Vast render #1 — BROKEN OUTPUT (instance 65376087 destroyed 04:4x, ~$0.85)
- out/upload_1440p.mp4 (2.76 GB, 2560x1440, 9:58.5) downloaded + md5-verified, but NOT uploadable:
  ch4 + nearly all ch5 render as white vignette with only HUD text; ch3/ch1 shots missing set cards/props.
- Log showed many `THREE.WebGLRenderer: Context Lost` at CONC=16 → GPU contexts dropped under load, frames drawn empty.
- My blank check missed it: tested YAVG>235, but vignette+grain pull white frames below that. Use `YAVG>170 or YHIGH-YLOW<40` (flagged spans list in E:/rtemp/ystats.txt).
- Next render: lower CONC (6–8), make a lost context fail the frame instead of drawing blank, and scan every segment's raw.mp4 on the box BEFORE mixing/assembling; re-render only flagged segments.

## 2026-12-12 Fix pass after review (user notes in out/errors, matched to video times by frame matching)
- Sorted crash vs real: push-up room, toilets room, Christian school, "make a deal" room were GPU-crash artifacts (fine locally).
- Real fixes, all checked with local stills:
  - Maps (ch1 x5, ch5 x3): fitMap() keeps every map camera on the card (no blank ocean band, no cut labels);
    TAINAN pin label removed (Taiwan only); WASHINGTON label moved off the Tacoma pin; ch5 world map re-cut to ~16:9 (key world5b).
  - Glow: bloom 0.35/0.9 -> 0.12/1.0 in toonfilm + coldopen_toon; white cards toned (#c8c8c8-ish): playing cards,
    word cards, name card, $5T screen; green stage glow dimmed; map pin labels #e6dfd0.
  - HUD titles + place tags: flat dark plates (no ink outline) — applies to every chapter.
  - Framing (only the bad ones): ch1 toilets + ch5 toilets callback (kid beside the toilet, upper body close),
    ch1 school walk (waist up), ch5 school callback (close), ch5 board shots (no black table band), ch5 cards (all whole),
    word cards in two staggered rows, AGE 9 title off his mouth, name-card DOF off (ap 0.6).
  - Cold open $5T keynote: bust card -> full Rig (arms up), screen raised + number font 150->124 so it fits.
  - Push-ups: close strain shot, small dip (big bob read as jumping), grimace/stern.
  - Expressions: +12 (grin glare sneer gape jawdrop pout grimace eyeroll sideeye raised wink deadpan) in toon.ts;
    talk() now holds the expression (no flapping) — also ch4 f_talk, ch2 laugh -> grin, coldopen senators -> glare.
- Pipeline: Film.tsx fails the render on webglcontextlost; tools/blankcheck.py (tested: flags a 3 s grey run, passes black fades);
  render_all.sh MODE=draft (720p, 1 subframe, CONC 12, -> out/draft_720p.mp4) / MODE=final (1440p, CONC 8, -> upload_1440p.mp4),
  blankcheck after each raw, auto-retry at half concurrency.
- NEXT: rent GPU, MODE=draft render, user reviews, then MODE=final.

## 2026-12-12 Vast render #2 — FINAL 1440p OK (instance 65492175, Spain 3090 $0.312/hr, 17:28-19:23, ~$0.72 incl. a 30 s Texas rent)
- out/jensen_final_1440p.mp4: 2560x1440 h264 + aac, 9:58.5, 2,665,840,832 B, md5 39157ab29fa8118d315e2211af576e4d (= box copy). Every raw passed blankcheck.
- Lessons (use next time):
  - CONC 8 and 4 lost the WebGL context on a 3090 (memory was NOT full: ~5-8 of 24 GB); 2 worked for most, ch3 needed 1. Throughput at 2-4 tabs ≈ 7 fps (better than 16 tabs' 4.6). Start final renders at CONC=2.
  - The context-loss guard (Film.tsx) turned crashes into clean failures + retries — no white frames this time.
  - blankcheck threshold must be near-white (mean > 230): a wooden desk (~100) and a beige map close-up (~210) are legit flat frames.
  - Spain hosts: LaLiga Cloudflare blocking breaks remotion.media/remotion.dev (self-signed cert). Not needed: Chrome for Testing comes from storage.googleapis.com. Don't disable TLS checks.
  - Container CPU: node's availableParallelism said 4 on a 23-core cgroup; box-only patch in node_modules (CPU_OVERRIDE env) in get-cpu-count.js + dist/esm/index.mjs.
  - Files written on Windows need LF endings for the box (sed -i 's/\r$//').
  - Download from a Spain box ran ~7 MB/s (vs ~0.4-1.2 MB/s from Argentina): prefer EU hosts.
- Open note for review: ch4 Toronto map has no Great Lakes (drawn as land).
