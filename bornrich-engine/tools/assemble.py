"""Join every segment's final render (out/<seg>/final.mp4, in segments.json order) into out/video.mp4.
A segment without a render stops it with the name of the one missing.

python tools/assemble.py
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
segs = json.loads((ROOT / 'segments.json').read_text())['segments']
parts = []
for s in segs:
    p = ROOT / 'out' / s['seg'] / 'final.mp4'
    if not p.exists():
        sys.exit(f'missing {p}: run tools/render_seg.sh {s["seg"]}')
    parts.append(p)
lst = ROOT / 'out' / 'concat.txt'
lst.write_text(''.join(f"file '{p.as_posix()}'\n" for p in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', '-movflags', '+faststart',  # same codec in every segment: join without re-encoding
                str(ROOT / 'out' / 'video.mp4')], check=True)
print('wrote', ROOT / 'out' / 'video.mp4', f'({len(parts)} segments)')
