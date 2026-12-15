#!/usr/bin/env bash
# Render one segment and mix its sound: tools/render_seg.sh <seg>   ->  out/<seg>/final.mp4
# (renders with temp files on E: because C: is nearly full; then tools/sfxmix.py adds the voice and effects)
set -euo pipefail
cd "$(dirname "$0")/.."
SEG="$1"
COMP=$(python -c "import json,sys; print([s['comp'] for s in json.load(open('segments.json'))['segments'] if s['seg']==sys.argv[1]][0])" "$SEG")
FFDIR=/c/Users/dell/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin
PY=/c/Users/dell/.claude/skills/reverse-video/.venv/Scripts/python.exe
mkdir -p /e/rtemp "out/$SEG"
export TEMP='E:\rtemp' TMP='E:\rtemp' PATH="$FFDIR:$PATH"
npx tsc --noEmit
npx remotion render "$COMP" "out/$SEG/raw.mp4" --log=error
"$PY" -I tools/sfx_clean.py "public/$SEG/sfx" > /dev/null
"$PY" -I tools/sfxmix.py "$SEG" "out/$SEG/raw.mp4"
