"""Mix one segment's sound: its voice plus the effects in src/films/<seg>/sfx.json, placed on word cues from
words.json, using the cleaned effects (tools/sfx_clean.py) so each onset or loudest moment lands on its cue.
Writes out/<seg>/mix.wav (-14 LUFS-ish, true peak under -1 dB); with a video, out/<seg>/final.mp4 (grain, vignette).

python tools/sfxmix.py <seg> [video.mp4]
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FF = 'ffmpeg'


def main():
    seg = sys.argv[1]
    src = ROOT / 'src/films' / seg
    W = json.loads((src / 'words.json').read_text(encoding='utf-8'))
    ev = json.loads((src / 'sfx.json').read_text(encoding='utf-8'))['events']
    clean = ROOT / 'public' / seg / 'sfx' / 'clean'
    meta = json.loads((clean / 'meta.json').read_text())

    def cue(c):
        if isinstance(c, (int, float)):
            return float(c)
        hits = [x for x in W if x['w'] == c['w']]
        if len(hits) <= c.get('n', 0):
            sys.exit(f'{seg}: cue word "{c["w"]}" #{c.get("n", 0)} not in words.json')
        return hits[c.get('n', 0)]['s'] + c.get('off', 0)

    args = [FF, '-v', 'error', '-y', '-i', str(ROOT / 'public' / seg / 'voice.wav')]
    # the mix runs as long as the picture (the film ends after the last word), else as long as the voice
    pad = ''
    if len(sys.argv) > 2:
        dur = float(subprocess.run([FF.replace('ffmpeg', 'ffprobe'), '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', sys.argv[2]],
                                   capture_output=True, text=True, check=True).stdout.strip())
        pad = f',apad=whole_dur={dur}'
    chains = [f'[0:a]aformat=sample_fmts=fltp:channel_layouts=stereo{pad}[v]']
    for i, e in enumerate(ev, start=1):
        m = meta[e['s']]
        t = cue(e['at']) - (m['hit'] if e.get('align') == 'hit' else 0)
        cut = ''
        if t < 0:
            cut = f'atrim=start={-t},asetpts=PTS-STARTPTS,'
            t = 0
        if 'until' in e:
            keep = cue(e['until']) - t
            cut += f'atrim=0:{keep},afade=t=out:st={max(0, keep - 0.8)}:d=0.8,'
        elif 'keep' in e:  # a fixed length, with a short fade
            keep = e['keep']
            cut += f'atrim=0:{keep},afade=t=out:st={max(0, keep * 0.6)}:d={keep * 0.4},'
        ms = int(round(t * 1000))
        args += ['-i', str(clean / f'{e["s"]}.wav')]
        chains.append(f'[{i}:a]aformat=sample_fmts=fltp:channel_layouts=stereo,{cut}volume={e["db"]}dB,adelay={ms}|{ms}[e{i}]')
        print(f'{e["s"]:11s} at {t:6.2f}s  ({e.get("align", "on")})')
    mix = '[v]' + ''.join(f'[e{i}]' for i in range(1, len(ev) + 1)) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.8:level=0[m]'
    out = ROOT / 'out' / seg
    out.mkdir(parents=True, exist_ok=True)
    raw = out / 'mix_pre.wav'
    subprocess.run(args + ['-filter_complex', ';'.join(chains + [mix]), '-map', '[m]', '-ar', '48000', str(raw)], check=True)
    # every segment lands at the same loudness: measure, then one static gain and a limiter (no pumping)
    m = subprocess.run([FF, '-hide_banner', '-nostats', '-i', str(raw), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float([l for l in m.splitlines() if l.strip().startswith('I:')][-1].split()[1])
    gain = -14.0 - I
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(raw), '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=0', '-ar', '48000', str(out / 'mix.wav')], check=True)
    raw.unlink()
    print(f'wrote {out / "mix.wav"} (measured {I:.1f} LUFS, gain {gain:+.1f} dB)')
    if len(sys.argv) > 2:
        subprocess.run([FF, '-v', 'error', '-y', '-i', sys.argv[2], '-i', str(out / 'mix.wav'), '-map', '0:v', '-map', '1:a',
                        '-vf', 'vignette=PI/5,noise=alls=7:allf=t', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', '17', '-pix_fmt', 'yuv420p',
                        '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', '-shortest', str(out / 'final.mp4')], check=True)
        print('wrote', out / 'final.mp4')


if __name__ == '__main__':
    main()
