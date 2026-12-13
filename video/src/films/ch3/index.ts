// Chapter 3, "The First Chip": NV1 to the GPU. Narration: Clamon (fal, ElevenLabs v4), mastered;
// words.json from scripts/words.py.
import { FilmDef, Word } from '../../types';
import { CALLOUTS, DURATION, Ch3 } from './film';
import words from './words.json';

export const ch3: FilmDef = {
  id: 'Ch3',
  duration: DURATION,
  words: words as Word[],
  voice: 'ch3/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  callouts: CALLOUTS,
  create: (canvas, o) => Ch3.create(canvas, o),
};
