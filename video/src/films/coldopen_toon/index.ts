// The cold open in the detailed toon style (src/art/toon.ts): the same shots and timings as films/coldopen, every
// character redrawn, depth of field in every shot. Narration: Clamon (voice.json); words.json is the word
// timing from the Clamon take (fal, ElevenLabs v4; mastered; Whisper word times via scripts/words.py).
import { FilmDef, Word } from '../../types';
import { CALLOUTS, DURATION, Film } from './film';
import words from './words.json';

export const coldopenToon: FilmDef = {
  id: 'ColdOpenToon',
  duration: DURATION,
  words: words as Word[],
  voice: 'coldopen_toon/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  callouts: CALLOUTS,
  create: (canvas, o) => Film.create(canvas, o),
};
