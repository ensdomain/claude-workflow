// A 4 s look test for the detailed cartoon style (toon.ts), 16:9, no voice.
import { FilmDef } from '../../types';
import { DURATION, Film } from './film';

export const styletest: FilmDef = {
  id: 'StyleTest',
  duration: DURATION,
  words: [],
  width: 1920,
  height: 1080,
  noCaptions: true,
  create: (canvas, o) => Film.create(canvas, o),
};
