"""Clean generated sound effects so they land on their cues: trim the silence before the onset, scale the peak to
-6 dBFS (fal's mp3s often decode above full scale, which the limiter then crunches), short fades, and record where
the loudest moment is (meta.json: 'hit', seconds from the trimmed start). The mixer can then place a sound's onset
(clicks, slams) or its loudest point (risers, swells, whooshes) exactly on a word.

python tools/sfx_clean.py <folder with .mp3s>   ->  <folder>/clean/<name>.wav + clean/meta.json
"""
import json, pathlib, subprocess, sys
import numpy as np

FF = 'ffmpeg'
SR = 48000


def main():
    src = pathlib.Path(sys.argv[1])
    out = src / 'clean'
    out.mkdir(exist_ok=True)
    meta = {}
    for p in sorted(src.glob('*.mp3')):
        a = np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', str(p), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                                         capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
        mono = np.abs(a).max(axis=1)
        env = np.convolve(mono, np.ones(480) / 480, 'same')
        on = max(0, int(np.argmax(env > env.max() * 0.03)) - int(0.008 * SR))
        a = a[on:]
        env = env[on:]
        a *= 0.5 / max(1e-6, np.abs(a).max())  # peak at -6 dBFS
        n_in, n_out = int(0.003 * SR), min(len(a) // 4, int(0.08 * SR))
        a[:n_in] *= np.linspace(0, 1, n_in)[:, None]
        a[-n_out:] *= np.linspace(1, 0, n_out)[:, None]
        hit = float(np.argmax(env)) / SR
        subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(out / (p.stem + '.wav'))],
                       input=a.astype(np.float32).tobytes(), check=True)
        meta[p.stem] = {'hit': round(hit, 3), 'dur': round(len(a) / SR, 3), 'trimmed': round(on / SR, 3)}
        print(f'{p.stem:12s} trimmed {on / SR:.2f}s  loudest at {hit:.2f}s  dur {len(a) / SR:.2f}s')
    (out / 'meta.json').write_text(json.dumps(meta, indent=1))


if __name__ == '__main__':
    main()
