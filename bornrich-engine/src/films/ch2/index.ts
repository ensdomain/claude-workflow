// Chapter 2, "The Denny's Booth": Oregon to the napkin. Narration: Clamon (fal, ElevenLabs v4), mastered;
// words.json from scripts/words.py.
import { FilmDef, Word } from '../../types';
import { CALLOUTS, DURATION, Ch2 } from './film';
import words from './words.json';

export const ch2: FilmDef = {
  id: 'Ch2',
  duration: DURATION,
  words: words as Word[],
  voice: 'ch2/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  callouts: CALLOUTS,
  create: (canvas, o) => Ch2.create(canvas, o),
};
