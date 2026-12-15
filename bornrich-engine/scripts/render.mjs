// Render a film to out/<film>/<name>.mp4 (picture only; scripts/mix.py adds the sound).
//   node scripts/render.mjs --id Mill --name draft1 [--film mill] [--quality 1] [--scale 1] [--from 0 --to 300] [--video "<name>"] [--nocaps]
// --id is the composition (required: a missing id used to render the worked example without a word). --film is the
// folder under out/ (default: the id in lower case, the film's folder under src/films/ by convention).
// quality 1 renders each shot's motion blur (slower); 0 is one subframe a frame. Measure at scale 1: half-size
// drafts look brighter and sharper than the real thing. --from/--to render a frame range (30 fps) for a quick look.
// The first render downloads Remotion's headless browser (about 130 MB) once.
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { outRoot } from './_out.mjs';

const args = process.argv.slice(2);
// '4/3' or 1.5: output-size fractions must be exact (1080 * 4/3 = 1440)
const frac = (s) => String(s).split('/').map(Number).reduce((a, b) => a / b);
const opt = (name, d) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : d;
};
const id = opt('--id', null);
if (!id) {
  console.error('Say which film: --id <composition id>, as in src/films/<name>/index.ts (the worked example is Mill).');
  process.exit(2);
}
try {
  const inputProps = { film: id, quality: Number(opt('--quality', 1)), scale: frac(opt('--scale', '1')), captions: !args.includes('--nocaps'), audio: false };
  const dir = path.join(outRoot(opt), opt('--film', id.toLowerCase())); // --video "<name>": that video's out/ (see _out.mjs)
  fs.mkdirSync(dir, { recursive: true });
  const output = path.join(dir, `${opt('--name', 'draft')}.mp4`);
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
  const chromiumOptions = { gl: opt('--gl', 'angle') };
  const chromeMode = opt('--chrome-mode', 'headless-shell'); // 'chrome-for-testing' for GPU rendering on Linux servers
  const composition = await selectComposition({ serveUrl, id, inputProps, chromiumOptions, chromeMode });
  const from = opt('--from', null);
  const to = opt('--to', null);
  const t0 = Date.now();
  let last = -1;
  await renderMedia({
    serveUrl,
    composition,
    codec: 'h264',
    crf: 16,
    outputLocation: output,
    inputProps,
    chromiumOptions,
    chromeMode,
    concurrency: Number(opt('--concurrency', 2)),
    scale: frac(opt('--outscale', '1')), // output size multiplier: 4/3 makes a 1920x1080 film a 2560x1440 master
    timeoutInMilliseconds: 180000,
    frameRange: from !== null ? [Number(from), Number(to ?? composition.durationInFrames - 1)] : null,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 20);
      if (p !== last) {
        last = p;
        process.stdout.write(`${p * 5}% `);
      }
    },
  });
  console.log(`\n${output} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} catch (err) {
  // a failed render must stop the loop's next step (the mix), loudly
  console.error(`\nRENDER FAILED: ${err?.stack || err}`);
  process.exit(1);
}
