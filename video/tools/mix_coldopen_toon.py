"""Mix the toon cold open's sound: Clamon's voice plus effects placed on word cues (from words.json, so a new take
re-times the mix too). Writes out/coldopen_toon/mix.wav; with a rendered video, also the final mp4 (grain, vignette).

python tools/mix_coldopen_toon.py [video.mp4]
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FF = 'ffmpeg'
W = json.loads((ROOT / 'src/films/coldopen_toon/words.json').read_text(encoding='utf-8'))


def at(w, n=0):
    return [x for x in W if x['w'] == w][n]['s']


S = ROOT / 'public/coldopen_toon/sfx'
doors = at("You're") - 0.6
# (sound, start s, gain dB, optional seconds to keep)
EV = [
    ('murmur', 0.0, -15, at('Six') - 0.1),
    ('gavel', 0.40, 0, None),
    ('boom', 0.84, -4, None),
    ('doors', doors, -3, None),
    ('whoosh', doors + 0.05, -7, None),
    ('paparazzi', at('Flashbulbs') + 0.15, -4, None),
    ('whoosh', at('explode') - 0.05, -7, None),
    ('paparazzi', at('explode') + 0.1, -6, None),
    ('paparazzi', at('face') + 0.05, -8, None),
    ('whoosh', at('And') - 0.05, -10, None),
    ('riser', at('wants') - 1.4, -8, None),
    ('hit', at('What') - 0.08, -3, None),
    ('heartbeat', at('know', 1) + 0.1, -2, None),
    ('swell', at('Six') - 0.3, -5, None),
    ('slap', at('affair') - 0.05, -4, None),
    ('slap', at('Chinese') - 0.05, -4, None),
    ('slap', at('Smuggled') - 0.05, -4, None),
    ('boom', at('holding') + 3.3, -6, None),
    ('rewind', at('To'), -7, None),
    ('underwater', at('Right') + 1.2, -7, None),
]


def main():
    out = ROOT / 'out/coldopen_toon'
    out.mkdir(parents=True, exist_ok=True)
    args, chains = [FF, '-v', 'error', '-y', '-i', str(ROOT / 'public/coldopen_toon/voice.wav')], ['[0:a]aformat=channel_layouts=stereo,volume=1.0[v]']
    for i, (name, t, db, keep) in enumerate(EV, start=1):
        args += ['-i', str(S / f'{name}.mp3')]
        trim = f'atrim=0:{keep},afade=t=out:st={max(0, keep - 0.8)}:d=0.8,' if keep else ''
        ms = int(t * 1000)
        chains.append(f'[{i}:a]aformat=channel_layouts=stereo,{trim}volume={db}dB,adelay={ms}|{ms}[e{i}]')
    mix = '[v]' + ''.join(f'[e{i}]' for i in range(1, len(EV) + 1)) + f'amix=inputs={len(EV) + 1}:normalize=0:duration=first,alimiter=limit=0.8:level=0[m]'
    wav = out / 'mix.wav'
    subprocess.run(args + ['-filter_complex', ';'.join(chains + [mix]), '-map', '[m]', '-ar', '48000', str(wav)], check=True)
    print('wrote', wav)
    if len(sys.argv) > 1:
        mp4 = out / 'toon_v2_heated.mp4'
        subprocess.run([FF, '-v', 'error', '-y', '-i', sys.argv[1], '-i', str(wav), '-map', '0:v', '-map', '1:a',
                        '-vf', 'vignette=PI/5,noise=alls=7:allf=t', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p',
                        '-c:a', 'aac', '-b:a', '192k', '-shortest', str(mp4)], check=True)
        print('wrote', mp4)


if __name__ == '__main__':
    main()
