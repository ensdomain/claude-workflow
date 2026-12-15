// Where renders go. With --video "<name>", into that video's own folder next to the engine:
//   youtube videos/<name>/out/...   (the engine holds code only; each video keeps its own renders)
// Without it, into the engine's out/ (scratch: keep it empty). A --video folder that does not exist is an error,
// never created silently: start a video with `node scripts/new-video.mjs "<name>"`.
import fs from 'node:fs';
import path from 'node:path';

export function outRoot(opt) {
  const v = opt('--video', null);
  if (!v) return path.resolve('out');
  const dir = path.resolve('..', v);
  if (!fs.existsSync(dir)) {
    console.error(`No video folder "${dir}". Start it first: node scripts/new-video.mjs "${v}"`);
    process.exit(2);
  }
  return path.join(dir, 'out');
}
