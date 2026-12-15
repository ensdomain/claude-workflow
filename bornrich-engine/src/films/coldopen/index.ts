// The cold open of the long-form Jensen Huang video: 16:9, no captions (Born in Lore burns none in), voice by
// ElevenLabs (Brian, slowed 5% to 2.65 words a second; voice_orig.wav is the untouched take).
import { FilmDef, Word } from '../../types';
import { DURATION, Film } from './film';
import words from './words.json';

export const coldopen: FilmDef = {
  id: 'ColdOpen',
  duration: DURATION,
  words: words as Word[],
  voice: 'coldopen/voice.wav',
  width: 1920,
  height: 1080,
  noCaptions: true,
  create: (canvas, o) => Film.create(canvas, o),
};
