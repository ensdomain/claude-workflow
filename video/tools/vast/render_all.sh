#!/usr/bin/env bash
# On the GPU box: render every segment in segments.json, mix its sound, join them, and check every render for blank frames.
#   MODE=draft (default): 1280x720, one subframe (no motion blur): the whole video in ~10 min, for review -> out/draft_720p.mp4
#   MODE=final: 2560x1440 with motion blur -> out/video.mp4 (the master) + out/upload_1440p.mp4 (YouTube copy, ~37 Mbps)
# A segment already done (out/<seg>/draft.mp4 or final.mp4) is skipped, so delete one to re-render it.
# Each raw render is checked by tools/blankcheck.py; a crash (lost WebGL context fails the render) or a blank stretch
# retries the segment at half the concurrency, down to 2, then stops with RENDER FAILED.
#   MODE=draft GL=angle-egl CONC=12 bash tools/vast/render_all.sh
set -uo pipefail
MODE=${MODE:-draft}
GL=${GL:-angle-egl}
if [ "$MODE" = final ]; then S=4/3; Q=1; OUT=final; CONC=${CONC:-8}; else S=2/3; Q=0; OUT=draft; CONC=${CONC:-12}; fi
SEGS=$(python3 -c "import json;print(' '.join(s['seg']+':'+s['comp'] for s in json.load(open('segments.json'))['segments']))")
for sc in $SEGS; do
  seg=${sc%%:*}; comp=${sc##*:}
  [ -f "out/$seg/$OUT.mp4" ] && { echo "skip $seg ($OUT done)"; continue; }
  c=$CONC
  while :; do
    echo "== $seg ($comp) $MODE conc=$c $(date +%T)"
    if node scripts/render.mjs --id "$comp" --film "$seg" --name "raw_$OUT" --quality $Q --scale $S --outscale $S --nocaps \
         --concurrency "$c" --gl "$GL" --chrome-mode chrome-for-testing && python3 tools/blankcheck.py "out/$seg/raw_$OUT.mp4"; then
      CONC=$c # keep a lowered concurrency for the next segments (each would otherwise crash once first)
      break
    fi
    [ "$c" -le 2 ] && { echo "RENDER FAILED $seg $(date +%T)"; exit 1; }
    c=$(( c / 2 )); [ "$c" -lt 2 ] && c=2
    echo "retry $seg at conc=$c"
  done
  python3 tools/sfxmix.py "$seg" "out/$seg/raw_$OUT.mp4" || { echo "RENDER FAILED $seg (mix)"; exit 1; }
  [ "$OUT" = final ] || mv "out/$seg/final.mp4" "out/$seg/$OUT.mp4"
done
if [ "$MODE" = final ]; then
  python3 tools/assemble.py
  ffmpeg -v error -y -i out/video.mp4 -c:v libx264 -preset medium -crf 18 -maxrate 40M -bufsize 80M -profile:v high -pix_fmt yuv420p \
    -c:a copy -movflags +faststart out/upload_1440p.mp4
  ls -la out/video.mp4 out/upload_1440p.mp4
else
  python3 - <<'PY'
import json, pathlib
segs = json.load(open('segments.json'))['segments']
pathlib.Path('out/draft_concat.txt').write_text(''.join(f"file '{pathlib.Path('out', s['seg'], 'draft.mp4').resolve()}'\n" for s in segs))
PY
  # light enough to stream through the tunnel (the grain makes the per-segment files heavy)
  ffmpeg -v error -y -f concat -safe 0 -i out/draft_concat.txt -c:v libx264 -preset veryfast -crf 26 -c:a aac -b:a 128k -movflags +faststart out/draft_720p.mp4
  ls -la out/draft_720p.mp4
fi
echo "ALL DONE $MODE $(date +%T)"
