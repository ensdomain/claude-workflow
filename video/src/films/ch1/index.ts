// Chapter 1, "The Wrong School": Tainan to the Kentucky dorm. Narration: Clamon (fal, ElevenLabs v4), mastered;
// words.json from scripts/words.py.
import { FilmDef, Word } from '../../types';
import { CALLOUTS, DURATION, Ch1 } from './film';
import words from './words.json';

export const ch1: FilmDef = {
  id: 'Ch1',
  duration: DURATION,
  words: words as Word[],
  voice: 'ch1/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  callouts: CALLOUTS,
  create: (canvas, o) => Ch1.create(canvas, o),
};
