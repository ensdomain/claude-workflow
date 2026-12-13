"""Fail if a rendered video has blank stretches: flat, bright frames (a lost WebGL context renders white/grey with only the
HUD on top). Checks 4 frames a second; a run of 1.5 s or more of frames whose luma range is under 40 and mean over 230
counts as blank (mean over 230: near white). Dark fades, a wooden desk (~100) and a beige map close-up (~210) are allowed.   usage: python3 tools/blankcheck.py out/ch5/raw.mp4"""
import subprocess, sys
import os
FF = os.environ.get('FF', 'ffmpeg')
path = sys.argv[1]
out = subprocess.run([FF, '-v', 'error', '-i', path, '-vf', 'fps=4,scale=320:-1,signalstats,metadata=print:file=-', '-f', 'null', '-'],
                     capture_output=True, text=True, check=True).stdout
rows, t, y, lo = [], 0.0, 0.0, 0.0
for line in out.splitlines():
    if 'pts_time:' in line: t = float(line.split('pts_time:')[1])
    elif 'YAVG=' in line: y = float(line.split('=')[1])
    elif 'YLOW=' in line: lo = float(line.split('=')[1])
    elif 'YHIGH=' in line: rows.append((t, y, float(line.split('=')[1]) - lo))
runs, start = [], None
end = (rows[-1][0] + 0.25) if rows else 0.0
for t, y, rng in rows + [(end, 0, 999)]:  # the sentinel closes a run at the real end, not at 'forever'
    bad = rng < 40 and y > 230  # crash frames are the page's white (~255); a beige map close-up (~210) is not
    if bad and start is None: start = t
    if not bad and start is not None:
        if t - start >= 1.5: runs.append((start, t))
        start = None
if runs:
    print('BLANK', path, ' '.join(f'{a:.1f}-{b:.1f}s' for a, b in runs)); sys.exit(1)
print('ok', path, f'({len(rows)} samples)')
