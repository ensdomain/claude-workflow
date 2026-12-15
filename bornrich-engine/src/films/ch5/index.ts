// Chapter 5, "Under Oath": the probe, the resignation, the return. Narration: Clamon (fal, ElevenLabs v4), mastered;
// words.json from scripts/words.py.
import { FilmDef, Word } from '../../types';
import { CALLOUTS, DURATION, Ch5 } from './film';
import words from './words.json';

export const ch5: FilmDef = {
  id: 'Ch5',
  duration: DURATION,
  words: words as Word[],
  voice: 'ch5/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  callouts: CALLOUTS,
  create: (canvas, o) => Ch5.create(canvas, o),
};
