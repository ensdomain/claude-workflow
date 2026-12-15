"""A small fal.ai client for the art pipeline: generate, edit with a reference (character consistency), cut out.

usage (from the project folder, with the reverse-video venv's python):
  fal.py gen   <out.png> "<prompt>" [--size landscape_16_9|portrait_4_3|square_hd] [--model fal-ai/flux/dev] [--seed N]
  fal.py edit  <out.png> <ref.png> "<instruction>" [--model fal-ai/flux-pro/kontext] [--seed N]
  fal.py cut   <out.png> <in.png>                    (background removal -> transparent PNG, fal-ai/birefnet)
  fal.py tts   <out.mp3> <text.txt> --voice <name or ElevenLabs id> [--model fal-ai/elevenlabs/tts/eleven-v3]
               [--stability 0.5]   (ElevenLabs speech through fal, $0.10 per 1000 characters; word timings, if fal
               returns them, go to <out>.timestamps.json)
  fal.py music <out.mp3> "<prompt>" --dur <seconds 3-600>   (fal-ai/elevenlabs/music, instrumental; capped as $0.80/min, price unconfirmed)
  fal.py sfx   <out.mp3> "<description>" --dur <seconds 0.5-22> [--loop]   (fal-ai/elevenlabs/sound-effects/v2, $0.002/s)

Reads FAL_KEY from the environment or .env (never prints it). Every call is cached by its inputs in
tools/.falcache.json, so a re-run of the same prompt costs nothing. Prints the model and the file it wrote.
"""
import base64, hashlib, json, os, pathlib, re, sys, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / 'tools' / '.falcache.json'
SPEND = ROOT / 'tools' / 'fal_spend.json'
# estimated list prices per call (fal.ai pricing pages, Dec 2026: check them; these are for the cap, not billing)
PRICE = {'fal-ai/flux/dev': 0.025, 'fal-ai/flux-pro/kontext': 0.04, 'fal-ai/flux-pro/kontext/max': 0.08, 'fal-ai/birefnet': 0.002, 'fal-ai/flux/schnell': 0.003}
CAP = float(os.environ.get('FAL_CAP', '5'))  # dollars, all calls together: the script refuses to go past it


def charge(model, cost=None):
    led = json.loads(SPEND.read_text()) if SPEND.exists() else {'total': 0, 'calls': []}
    cost = PRICE.get(model, 0.05) if cost is None else cost
    if led['total'] + cost > CAP:
        sys.exit(f'Spending cap reached: ${led["total"]:.2f} spent of ${CAP:.2f} (set FAL_CAP to raise it, with the user\'s yes)')
    led['total'] = round(led['total'] + cost, 4)
    led['calls'].append([time.strftime('%Y-%m-%d %H:%M'), model, cost])
    SPEND.write_text(json.dumps(led, indent=1))
    return led['total']


def key():
    k = os.environ.get('FAL_KEY')
    if not k:
        m = re.search(r'^\s*FAL_KEY\s*=\s*"?([^"\s]+)', (ROOT / '.env').read_text(encoding='utf-8'), re.M)
        k = m and m.group(1)
    if not k:
        sys.exit('No FAL_KEY in the environment or .env')
    return k


def call(model, args):
    req = urllib.request.Request(f'https://fal.run/{model}', data=json.dumps(args).encode(),
                                 headers={'Authorization': f'Key {key()}', 'Content-Type': 'application/json'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            body = e.read().decode(errors='replace')[:600]
            if e.code >= 500 and attempt < 2:
                time.sleep(4)
                continue
            sys.exit(f'fal {model} failed: HTTP {e.code} {body}')


def data_uri(p):
    p = pathlib.Path(p)
    return 'data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode()


def fetch(url, out):
    out = pathlib.Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    if url.startswith('data:'):
        out.write_bytes(base64.b64decode(url.split(',', 1)[1]))
    else:
        with urllib.request.urlopen(url, timeout=120) as r:
            out.write_bytes(r.read())


def cached(sig, out, run, cost=None):
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    h = hashlib.sha1(json.dumps(sig, sort_keys=True).encode()).hexdigest()[:16]
    if h in cache and pathlib.Path(out).exists() and cache[h] == str(out):
        print(f'cached: {out}')
        return
    total = charge(sig[0], cost)
    url = run()
    fetch(url, out)
    print(f'  (estimated spend so far: ${total:.3f})')
    cache[h] = str(out)
    CACHE.write_text(json.dumps(cache, indent=1))
    print(f'{sig[0]} -> {out}')


def opt(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def main():
    cmd, out = sys.argv[1], sys.argv[2]
    seed = opt('--seed')
    if cmd == 'gen':
        prompt = sys.argv[3]
        model = opt('--model', 'fal-ai/flux/dev')
        args = {'prompt': prompt, 'image_size': opt('--size', 'landscape_16_9'), 'num_images': 1, 'enable_safety_checker': True}
        if seed:
            args['seed'] = int(seed)
        cached([model, args], out, lambda: call(model, args)['images'][0]['url'])
    elif cmd == 'edit':
        ref, prompt = sys.argv[3], sys.argv[4]
        model = opt('--model', 'fal-ai/flux-pro/kontext')
        args = {'prompt': prompt, 'image_url': data_uri(ref), 'num_images': 1, 'output_format': 'png'}
        if seed:
            args['seed'] = int(seed)
        sig = [model, prompt, hashlib.sha1(pathlib.Path(ref).read_bytes()).hexdigest(), seed]
        cached(sig, out, lambda: call(model, args)['images'][0]['url'])
    elif cmd == 'cut':
        src = sys.argv[3]
        model = 'fal-ai/birefnet'
        args = {'image_url': data_uri(src), 'output_format': 'png'}
        sig = [model, hashlib.sha1(pathlib.Path(src).read_bytes()).hexdigest()]
        cached(sig, out, lambda: call(model, args)['image']['url'])
    elif cmd == 'tts':
        text = pathlib.Path(sys.argv[3]).read_text(encoding='utf-8').strip()
        model = opt('--model', 'fal-ai/elevenlabs/tts/eleven-v3')
        args = {'text': text, 'voice': opt('--voice', 'Rachel'), 'stability': float(opt('--stability', '0.5')), 'timestamps': True}
        print(f'{len(text)} characters: about ${len(text) / 1000 * 0.10:.3f}')

        def run():
            r = call(model, args)
            if r.get('timestamps'):
                pathlib.Path(str(out) + '.timestamps.json').write_text(json.dumps(r['timestamps'], indent=1), encoding='utf-8')
            return r['audio']['url']
        cached([model, args], out, run, cost=len(text) / 1000 * 0.10)
    elif cmd == 'sfx':
        model = opt('--model', 'fal-ai/elevenlabs/sound-effects/v2')
        dur = float(opt('--dur', '2'))
        args = {'text': sys.argv[3], 'duration_seconds': dur, 'prompt_influence': 0.5, 'loop': '--loop' in sys.argv}
        cached([model, args], out, lambda: call(model, args)['audio']['url'], cost=dur * 0.002)
    elif cmd == 'music':
        model = opt('--model', 'fal-ai/elevenlabs/music')
        dur = float(opt('--dur', '30'))
        args = {'prompt': sys.argv[3], 'music_length_ms': int(dur * 1000), 'force_instrumental': True}
        cached([model, args], out, lambda: call(model, args)['audio']['url'], cost=dur / 60 * 0.80)
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
