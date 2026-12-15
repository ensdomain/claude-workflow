import { FilmDef } from '../../types';
import { CALLOUTS, DURATION, WORDS, Short1 } from './film';

export const short1: FilmDef = {
  id: 'Short1',
  duration: DURATION,
  words: WORDS,
  voice: 'short1/voice.wav',
  callouts: CALLOUTS,
  create: (canvas, o) => Short1.create(canvas, o),
};
