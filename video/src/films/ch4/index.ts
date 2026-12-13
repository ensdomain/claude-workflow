// Chapter 4, "The Bet Nobody Saw": CUDA to five trillion. Narration: Clamon (fal, ElevenLabs v4), mastered;
// words.json from scripts/words.py.
import { FilmDef, Word } from '../../types';
import { CALLOUTS, DURATION, Ch4 } from './film';
import words from './words.json';

export const ch4: FilmDef = {
  id: 'Ch4',
  duration: DURATION,
  words: words as Word[],
  voice: 'ch4/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  callouts: CALLOUTS,
  create: (canvas, o) => Ch4.create(canvas, o),
};
