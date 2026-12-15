// Chapter 1, "The Wrong School" (Tainan 1963 to the Kentucky dorm, 1973): born, the family, Mom's ten words, Thailand,
// two boys sent to America alone, Tacoma, the brochure and the real school, the roommate's scars, the toilets, the deal
// (reading for lifting), push-ups, the rule (trade the bad hand), and the turn: "It's a diner."
// Built on films/_kit/toonfilm.ts; every time comes from this chapter's words.json.
import * as THREE from 'three';
import { Callout, Word } from '../../types';
import words from './words.json';
import { ToonFilm, Shot, V, X, EYE, cues, move, whip, shake, setMap, lerp, remap, easeOutCubic } from '../_kit/toonfilm';
import * as T from '../../art/toon';
import * as E from '../../art/eras';
import * as C from '../../art/ch1';
import * as K from '../../art/cast';
import { mapTex, drawRoutes, MapTex } from '../../art/map';
import { liveTex } from '../coldopen/art';
import { walk } from '../../art/rig';
import { easeInOutCubic, smoothstep } from '../../engine/util';

const WORDS = words as Word[];
const { at, endOf } = cues(WORDS, 'ch1');

const W = {
  win: 0,
  born: at("You're"),
  jenhsun: at('Jen-Hsun'),
  tainan: at('Tainan'),
  dad: at('Your'),
  mom: at('Your', 1),
  but: at('but'),
  ten: at('ten'),
  preparing: at("She's"),
  little: at('When'),
  thailand: at('Thailand'),
  then: at('Then'),
  unrest: at('unrest'),
  parents: at('parents'),
  theyll: at("They'll"),
  alone: at('Alone'),
  nine: at("You're", 1),
  tacoma: at('Tacoma'),
  uncle: at('uncle'),
  best: at('He'),
  finds: at('He', 1),
  kentucky: at('Kentucky'),
  oneida: at('The'),
  sounds: at('It'),
  isnt: at('It', 1),
  troubled: at("It's"),
  night: at('On'),
  pulls: at('pulls'),
  nine2: at("You're", 2),
  smallest: at("You're", 3),
  older: at('Older'),
  chore: at('And'),
  most: at('Most'),
  cant: at('Your', 2),
  so: at('So'),
  lift: at('And', 1),
  hundred: at('A'),
  dont: at('You', 3),
  run: at('run'),
  when: at('When', 1),
  trade: at('trade'),
  but2: at('But'),
  diner: at("It's", 1),
  end: endOf('diner') + 1.6,
};
export const DURATION = W.end;

const D = { nursery: 0, map: 1, home: 2, airport: 3, tacoma: 4, brochure: 5, school: 6, dorm: 7, yard: 8, bath: 9, cards: 10, diner: 11 } as const;
const PLACES = { tainan: [120.2, 23.0], bangkok: [100.5, 13.75], tacoma: [-122.44, 47.25], oneida: [-83.65, 37.27] } as Record<string, [number, number]>;
const WORDLIST = ['COURAGE', 'FUTURE', 'HONEST', 'PATIENCE', 'AMERICA', 'DREAM', 'EFFORT', 'BRAVE', 'LEARN', 'PROMISE'];

export const CALLOUTS: Callout[] = [
  { a: W.tainan + 0.1, b: W.dad - 0.1, kind: 'box', text: 'BORN · FEB 17, 1963', sub: 'TAINAN, TAIWAN', x: 0.24, y: 0.14 },
  { a: W.dad + 0.3, b: W.mom - 0.05, kind: 'box', text: 'DAD', sub: 'CHEMICAL ENGINEER', x: 0.2, y: 0.16 },
  { a: W.mom + 0.3, b: W.but - 0.05, kind: 'box', text: 'MOM', sub: 'SCHOOLTEACHER', x: 0.2, y: 0.16 },
  { a: W.ten, b: W.preparing - 0.1, kind: 'stat', text: '#', sub: 'NEW ENGLISH WORDS', count: [1, 10], x: 0.8, y: 0.16, color: '#ffd24a' },
  { a: W.thailand + 0.2, b: W.parents, kind: 'box', text: 'THAILAND', sub: 'THE FAMILY MOVES', x: 0.78, y: 0.16 },
  { a: W.unrest - 0.2, b: W.parents, kind: 'stat', text: 'UNREST', sub: 'BANGKOK, 1973', x: 0.22, y: 0.18, color: '#ff5a5a' },
  { a: W.alone + 0.1, b: W.nine - 0.1, kind: 'title', text: 'ALONE.', x: 0.5, y: 0.2 },
  { a: W.tacoma + 0.2, b: W.best - 0.1, kind: 'place', text: 'TACOMA, WASHINGTON', sub: '1973 · age 9', x: 0.06, y: 0.84 },
  { a: W.troubled + 0.3, b: W.night - 0.1, kind: 'box', text: 'A SCHOOL FOR TROUBLED KIDS', sub: 'APPALACHIAN MOUNTAINS', x: 0.3, y: 0.16, color: '#ff8a5a' },
  { a: at('seventeen') - 0.1, b: W.pulls, kind: 'box', text: 'ROOMMATE', sub: 'AGE 17', x: 0.24, y: 0.16 },
  { a: W.nine2, b: W.smallest, kind: 'title', text: 'AGE 9', x: 0.8, y: 0.5 },
  { a: W.chore + 0.4, b: W.most - 0.1, kind: 'stat', text: '#', sub: 'TOILETS. EVERY DAY.', count: [1, 24], x: 0.8, y: 0.17, color: '#9ad8ff' },
  { a: W.hundred + 0.1, b: W.dont - 0.1, kind: 'stat', text: '#', sub: 'PUSH-UPS. EVERY NIGHT.', count: [1, 100], x: 0.78, y: 0.17, color: '#ffd24a' },
  { a: at('five-trillion-dollar') - 0.1, b: W.when - 0.1, kind: 'stat', text: '$5,000,000,000,000', sub: 'ONE DAY', x: 0.5, y: 0.82, color: '#46ff8a' },
  { a: W.trade + 0.2, b: W.but2 - 0.1, kind: 'title', text: 'TRADE THE BAD HAND', x: 0.5, y: 0.16 },
];

export class Ch1 extends ToonFilm {
  [k: string]: any;
  // assigned in build(), which the base constructor calls before subclass fields would initialise: declare only
  declare maps: Record<'asia' | 'pacific' | 'usa', MapTex>;
  declare mapCard: THREE.Mesh;
  declare mapOv: THREE.Mesh;
  declare ov: ReturnType<typeof liveTex>;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Ch1(canvas, o);
  }

  build() {
    this.ov = liveTex(2048, 1024);
    // ---- the nursery (from the cold open's last era), the card now filled in
    {
      const x = X(D.nursery);
      this.card(E.nurseryBG(), 9, 5.06, x, -1.5, -4.5);
      this.baby = this.toonCard(x, 1.2, -1.28, 0.62);
      this.crib = this.card(E.bassinet(''), 1.3, 1.098, x, 0, -1.2, { color: '#d4d0c8' });
    }
    // ---- the map: one card; its picture switches between three regions
    {
      const x = X(D.map);
      this.maps = {
        asia: mapTex({ key: 'asia', lon0: 94, lon1: 128, lat0: 4, lat1: 32, w: 3072, hi: { Taiwan: '#ef8a4a', Thailand: '#e8c45a' },
          labels: [{ text: 'TAIWAN', lon: 125.6, lat: 24.2, size: 0.9 }, { text: 'THAILAND', lon: 101.2, lat: 16.2, size: 0.9 }, { text: 'CHINA', lon: 110, lat: 27, size: 0.8, col: '#d8c8a0' }] }),
        pacific: mapTex({ key: 'pacific', lon0: 70, lon1: 300, lat0: -14, lat1: 60, w: 4096, hi: { 'United States of America': '#e8c45a', Thailand: '#ef8a4a', Taiwan: '#ef8a4a' },
          labels: [{ text: 'AMERICA', lon: -100, lat: 40, size: 1.5 }, { text: 'PACIFIC OCEAN', lon: -170, lat: 28, size: 0.9, col: '#9ad0e0' }] }),
        usa: mapTex({ key: 'usa', lon0: -127, lon1: -76, lat0: 30, lat1: 50, w: 4096, states: true, hi: { Washington: '#ef8a4a', Kentucky: '#ef8a4a' },
          labels: [{ text: 'WASHINGTON', lon: -120.2, lat: 48.75, size: 0.8 }, { text: 'KENTUCKY', lon: -85.2, lat: 37.6, size: 0.8 }] }),
      };
      this.mapCard = this.card(this.maps.asia.tex, 8, 4, x, 0, 0, { center: true });
      this.mapOv = this.card(this.ov.t, 8, 4, x, 0, 0.01, { center: true });
      (this.mapOv.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = 2; // no depth
    }
    // ---- home in Tainan: Dad, Mom, the boys at the table, the word cards
    {
      const x = X(D.home);
      this.card(C.homeBG(), 9, 5.06, x, -0.6, -4.2);
      this.card(T.glowTex('#ffd8a0'), 3, 3, x + 1.2, 1.6, -3.5, { center: true, additive: true });
      this.dad = this.toonCard(x - 0.45, 1.3, -1.6);
      this.mom = this.toonCard(x + 0.5, 1.3, -1.65);
      this.j5 = this.toonCard(x - 0.25, 1.05, -1.3, 0.7);
      this.bro = this.toonCard(x + 0.3, 1.1, -1.32, 0.74);
      this.flask = this.extra(this.card(C.flask(), 0.22, 0.31, x - 0.2, 0.9, -1.45));
      this.dict = this.extra(this.card(C.dictionary(), 0.52, 0.34, x + 0.55, 0.85, -1.4));
      this.table = this.card(C.woodTable(), 3.2, 0.96, x, 0.0, -1.0);
      this.words = WORDLIST.map((w, i) => { const row = i % 2, col = i >> 1; return this.extra(this.card(C.wordCard(w), 0.34, 0.2, x - 0.2 + (col - 2) * 0.4 + (row - 0.5) * 0.2, 1.9 - row * 0.24, -1.25 - row * 0.01, { center: true, color: '#c4c0b8' })); }); // two staggered rows: no card covers another
    }
    // ---- the airport: two boys and two suitcases at the gate
    {
      const x = X(D.airport);
      this.card(C.airportBG(), 12, 6.75, x, -1.2, -5.5);
      this.floor(null, 14, 9, x, 0, -1.5, { color: '#a8a090' });
      this.boyA = this.rig(K.J9, 0.45);
      this.boyB = this.rig(K.BRO11, 0.5);
      this.caseA = this.extra(this.card(C.suitcase('#3a6aa8'), 0.32, 0.24, x - 0.05, 0, -2.42));
      this.caseB = this.extra(this.card(C.suitcase('#a84a3a'), 0.36, 0.27, x + 0.55, 0, -2.42));
    }
    // ---- Tacoma: the uncle at the rainy window, the boys beside him
    {
      const x = X(D.tacoma);
      this.card(C.tacomaBG(), 9, 5.06, x, -0.9, -4.2);
      this.uncle = this.toonCard(x - 0.15, 1.35, -1.6);
      this.tJ = this.toonCard(x + 0.62, 1.0, -1.3, 0.62);
      this.tB = this.toonCard(x + 1.08, 1.05, -1.34, 0.68);
      this.card(C.woodTable('#6a4a2a'), 3.4, 0.9, x, -0.05, -0.95);
    }
    // ---- the brochure, held up against a dark desk
    {
      const x = X(D.brochure);
      this.card(null, 10, 6, x, -1, -2, { color: '#2a2024' });
      this.broch = this.card(C.brochure(), 0.9, 1.2, x, 1.2, -0.8, { center: true });
    }
    // ---- the real school at dusk
    {
      const x = X(D.school);
      this.card(C.schoolBG(), 12, 6.75, x, -1.5, -5);
    }
    // ---- the dorm at night
    {
      const x = X(D.dorm);
      this.card(C.dormBG(), 9, 5.06, x, -0.8, -4);
      this.floor(null, 12, 8, x, 0, -1, { color: '#3a3a40' });
      this.room = this.toonCard(x - 0.5, 1.3, -1.6, 1.05);
      this.kid = this.toonCard(x + 0.45, 1.05, -1.45, 0.72);
      this.scarCard = this.extra(this.card(C.scars(K.ROOMMATE.skin), 0.8, 0.6, x - 0.5, 1.0, -1.2, { center: true }));
      this.book = this.extra(this.card(C.dictionary(), 0.4, 0.26, x, 0.8, -1.2));
      this.roomRig = this.rig(K.ROOMMATE, 0.62);
      this.kidRig = this.rig(K.J9, 0.48);
      this.divider = this.extra(this.card(null, 0.03, 3, x, -0.2, -1.0, { color: '#141014' }));
      this.sweat = this.extra(this.card(T.sweatDrop(), 0.03, 0.046, x, 1, -1.4, { center: true }));
      this.oldJ = this.toonCard(x, 1.2, -1.45);
    }
    // ---- the yard: the walk to class
    {
      const x = X(D.yard);
      this.card(C.schoolBG(), 12, 6.75, x, -1.0, -6);
      this.floor(null, 16, 12, x, 0, -2, { color: '#5a5444' });
      this.walker = this.rig(K.J9, 0.48);
      this.bullyA = this.rig(K.BULLY_A, 0.62);
      this.bullyB = this.rig(K.BULLY_B, 0.6);
      this.fallBook = this.extra(this.card(C.dictionary(), 0.3, 0.2, x, 0.5, -2, { center: true }));
    }
    // ---- the bathroom: a row of toilets
    {
      const x = X(D.bath);
      this.card(T.bathroomBG(), 8, 4.5, x, -0.35, -4.0);
      this.floor(null, 10, 8, x, 0, -1.5, { color: '#a8c4b8' });
      for (let i = 0; i < 4; i++) this.card(T.toilet(), 0.5, 0.615, x - 1.4 + i * 0.95, 0, -2.42);
      this.bathKid = this.rig(K.J9, 0.48);
      this.brush = this.extra(this.card(T.toiletBrush(), 0.1, 0.3, x, 0, -2.39));
      this.brush.geometry.translate(0, -0.3, 0);
    }
    // ---- the cards on felt
    {
      const x = X(D.cards);
      this.floor(C.felt(), 6, 4, x, 0, 0);
      this.cards = [0, 1, 2, 3, 4].map((i) => {
        const m = this.card(C.playingCard('2', '♣'), 0.36, 0.5, x - 0.8 + i * 0.4, 0.02, 0.1, { center: true, color: '#c8c8c8' }); // toned under the bloom: readable, no glow
        m.rotation.x = -Math.PI / 2 + 0.25;
        return m;
      });
    }
    // ---- the diner at night, its sign
    {
      const x = X(D.diner);
      this.card(E.dinerBG(), 13, 7.31, x, -0.2, -5.6);
    }
  }

  /** Move the map card to a region and return a function placing lon/lat on it. */
  useMap(key: 'asia' | 'pacific' | 'usa') {
    const m = this.maps[key];
    setMap(this.mapCard, m.tex);
    const h = 8 / m.aspect;
    this.mapCard.scale.set(1, h / 4, 1);
    this.mapOv.scale.set(1, h / 4, 1);
    const x0 = X(D.map);
    return (lon: number, lat: number, z = 0) => {
      const [u, v] = m.proj(lon, lat);
      return V(x0 + (u - 0.5) * 8, (0.5 - v) * h, z);
    };
  }
  routes(key: 'asia' | 'pacific' | 'usa', routes: Parameters<typeof drawRoutes>[4], pins: Parameters<typeof drawRoutes>[5]) {
    if (!this.redraw) return;
    drawRoutes(this.ov.c, this.ov.cv.width, this.ov.cv.height, this.maps[key], routes, pins);
    this.ov.t.needsUpdate = true;
  }

  shots(): Shot<this>[] {
    const xn = X(D.nursery), xm = X(D.map), xh = X(D.home), xa = X(D.airport), xt = X(D.tacoma), xb = X(D.brochure);
    const xs = X(D.school), xd = X(D.dorm), xy = X(D.yard), xw = X(D.bath), xc = X(D.cards), xr = X(D.diner);
    const kidScrub = (f: this, rig: any, t: number) => {
      const s = Math.sin(t * 10);
      rig.pose({ expr: 'worried', armL: [0.28 + 0.05 * s, 0.12 + 0.15 * s, 0.1], armR: [0.1, -0.12, 0], legL: [0.16, -0.06], legR: [0.04, 0], handL: 'grip', handR: 'open', lean: 0.45 + 0.02 * s, bob: -0.05 });
    };
    return [
      {
        // "You win." The egg's white flash clears onto a newborn in Tainan
        id: 'you win: the newborn',
        fz: -1.28, a: W.win, b: W.born, bg: '#88a898',
        cam: (t) => ({ pos: move(t, W.win, W.born, V(xn, 1.24, -0.1), V(xn, 1.22, -0.3)), tgt: V(xn, 1.2, -1.28), fov: 40 }),
        act: (t, f) => {
          f.setToon(f.baby, T.BABY, t > 0.6 ? 'smile' : 'blink', 0.62, 1.2);
        },
        grade: (t) => ({ sat: 0.8, exposure: 0.92, flash: 1.2 * (1 - smoothstep(0, 0.55, t)) }),
      },
      {
        // the name card: blank in the cold open, now it gets its name
        id: 'the name card fills in',
        fz: -1.2, ap: 0.6, a: W.born, b: W.tainan, bg: '#88a898', // sharp: the name must read
        cam: (t) => ({ pos: move(t, W.born, W.tainan, V(xn, 0.95, -0.2), V(xn + 0.02, 0.8, -0.5)), tgt: V(xn, 0.64, -1.2), fov: 38 }),
        act: (t, f) => {
          f.setToon(f.baby, T.BABY, f.blink(t) ? 'blink' : 'smile', 0.62, 1.2);
          setMap(f.crib, E.bassinet(t > W.jenhsun ? 'Jen-Hsun Huang' : ''));
        },
        grade: () => ({ sat: 0.85, exposure: 0.88 }),
      },
      {
        // the map: down onto Taiwan, a pin on Tainan
        id: 'map: Tainan',
        a: W.tainan, b: W.dad, bg: '#1a4660',
        cam: (t) => {
          const p = f_map(this, 'asia')(...PLACES.tainan);
          return fitMap(this, 'asia', { pos: move(t, W.tainan, W.dad, V(p.x - 0.4, p.y - 0.2, 4.2), V(p.x - 0.1, p.y - 0.05, 1.6), easeInOutCubic), tgt: V(p.x, p.y, 0), fov: 40 });
        },
        act: (t, f) => {
          f.useMap('asia');
          f.show(f.mapCard, f.mapOv);
          f.routes('asia', [], [{ at: PLACES.tainan, pulse: t - W.tainan }]);
        },
      },
      {
        id: 'Dad: the chemical engineer',
        fz: -1.6, a: W.dad, b: W.mom, bg: '#c8a070',
        cam: (t) => whip({ pos: move(t, W.dad, W.mom, V(xh - 0.4, 1.32, 0.3), V(xh - 0.42, 1.3, -0.1)), tgt: V(xh - 0.42, 1.2, -1.6), fov: 40 }, t, W.dad, -1),
        act: (t, f) => {
          f.setToon(f.dad, K.DAD, f.blink(t) ? 'blink' : 'smile', 1, 1.3);
          f.setToon(f.mom, K.MOM, 'neutral', 1, 1.3);
          f.show(f.flask);
          f.flask.position.set(xh - 0.2, 0.86 + 0.02 * Math.sin(t * 3), -1.45);
        },
      },
      {
        id: 'Mom: the dictionary',
        fz: -1.65, a: W.mom, b: W.but, bg: '#c8a070',
        cam: (t) => whip({ pos: move(t, W.mom, W.but, V(xh + 0.5, 1.32, 0.3), V(xh + 0.52, 1.3, -0.1)), tgt: V(xh + 0.5, 1.2, -1.65), fov: 40 }, t, W.mom, 1),
        act: (t, f) => {
          f.setToon(f.mom, K.MOM, f.blink(t, 1) ? 'blink' : 'smile', 1, 1.3);
          f.setToon(f.dad, K.DAD, 'neutral', 1, 1.3);
          f.show(f.dict);
        },
      },
      {
        // ten words a day: index cards pop up over the boys, one per beat
        id: 'ten words a day',
        fz: -1.2, a: W.but, b: W.preparing, bg: '#c8a070',
        cam: (t) => ({ pos: move(t, W.but, W.preparing, V(xh, 1.4, 0.9), V(xh, 1.42, 0.55)), tgt: V(xh, 1.48, -1.6), fov: 46 }),
        act: (t, f) => {
          f.setToon(f.mom, K.MOM, f.talk(t, 'smile'), 1, 1.3);
          f.setToon(f.dad, K.DAD, 'smile', 1, 1.3);
          f.setToon(f.j5, K.J5, t > W.ten + 1 ? 'worried' : 'neutral', 0.7, 1.05);
          f.setToon(f.bro, K.BRO, f.blink(t, 2) ? 'blink' : 'neutral', 0.74, 1.1);
          f.words.forEach((m: THREE.Mesh, i: number) => f.pop(m, t, W.ten + i * 0.36, 1));
        },
      },
      {
        // "a country you've never seen": into the AMERICA card, out onto the Pacific map
        id: 'America on the map',
        a: W.preparing, b: W.little, bg: '#1a4660',
        cam: (t) => {
          const p = f_map(this, 'pacific')(-100, 40);
          return fitMap(this, 'pacific', { pos: move(t, W.preparing, W.little, V(p.x - 1.2, p.y - 0.5, 2.2), V(p.x, p.y, 3.6)), tgt: move(t, W.preparing, W.little, V(p.x - 0.6, p.y - 0.2, 0), V(p.x - 1.4, p.y - 0.2, 0)), fov: 42 });
        },
        act: (t, f) => {
          f.useMap('pacific');
          f.show(f.mapCard, f.mapOv);
          f.routes('pacific', [], [{ at: [-100, 39], pulse: t - W.preparing, col: '#ffd24a' }]);
        },
        grade: (t) => ({ flash: 0.6 * (1 - smoothstep(W.preparing, W.preparing + 0.3, t)) }),
      },
      {
        // Taiwan to Thailand, then the unrest: red pulses on Bangkok
        id: 'map: to Thailand, the unrest',
        a: W.little, b: W.parents, bg: '#1a4660',
        cam: (t) => {
          const f = f_map(this, 'asia');
          const a = f(...PLACES.tainan), b = f(...PLACES.bangkok);
          const mid = a.clone().lerp(b, 0.5);
          const c = fitMap(this, 'asia', { pos: move(t, W.little, W.then, V(mid.x, mid.y, 5.2), V(b.x + 0.4, b.y, 3.0)), tgt: move(t, W.little, W.then, mid, b), fov: 42 });
          return shake(c, t, W.unrest, 0.06, 3);
        },
        act: (t, f) => {
          f.useMap('asia');
          f.show(f.mapCard, f.mapOv);
          const k = remap(t, W.little + 0.3, W.thailand + 0.4);
          f.routes('asia', [{ from: PLACES.tainan, to: PLACES.bangkok, k, plane: true }],
            [{ at: PLACES.tainan, pulse: 0.3 }, { at: PLACES.bangkok, label: 'BANGKOK', pulse: t > W.then ? (t - W.then) * 3 : t > W.thailand ? t - W.thailand : -1, col: t > W.then ? '#ff3030' : '#ffd24a' }]);
        },
        grade: (t) => ({ warm: t > W.then ? -0.1 : 0, sat: t > W.unrest ? 1.25 : 1.1 }),
      },
      {
        // the impossible decision: the parents at night
        id: 'the parents decide',
        fz: -1.62, a: W.parents, b: W.theyll, bg: '#3a2a20',
        cam: (t) => ({ pos: move(t, W.parents, W.theyll, V(xh, 1.32, 0.8), V(xh, 1.3, 0.3)), tgt: V(xh, 1.22, -1.6), fov: 40 }),
        act: (t, f) => {
          f.setToon(f.dad, K.DAD, 'worried', 1, 1.3);
          f.setToon(f.mom, K.MOM, t > W.parents + 0.9 ? 'sad' : 'worried', 1, 1.3);
          f.j5.visible = f.bro.visible = false;
        },
        grade: () => ({ exposure: 0.72, sat: 0.7, warm: -0.15 }),
      },
      {
        // two boys at the gate; on "Alone." the camera pulls back and they're tiny
        id: 'two boys, alone',
        fz: -2.5, a: W.theyll, b: W.nine, bg: '#d8d4c8',
        cam: (t) => {
          const k = smoothstep(W.alone - 0.2, W.alone + 0.9, t);
          return { pos: V(xa + 0.25, lerp(0.9, 1.6, k), lerp(-0.6, 3.6, k)), tgt: V(xa + 0.25, lerp(0.7, 1.4, k), -2.5), fov: lerp(40, 46, k) };
        },
        act: (t, f) => {
          f.boyA.place(xa, 0, -2.5);
          f.boyA.pose({ ...walk(0, 'sad'), armL: [0.05, -0.05, 0], armR: [0.3, 0.05, 0], liftL: 0, liftR: 0, bob: 0, handR: 'grip' });
          f.boyB.place(xa + 0.45, 0, -2.52);
          f.boyB.pose({ expr: f.blink(t) ? 'blink' : 'worried', armL: [0.25, 0.05, 0], armR: [0.05, -0.05, 0], legL: [0.03, 0], legR: [0.03, 0], handL: 'grip' });
          f.show(f.caseA, f.caseB);
        },
        grade: (t) => ({ sat: lerp(1.05, 0.6, smoothstep(W.alone, W.alone + 0.6, t)) }),
      },
      {
        // the flight: Bangkok to Seattle, a pin on Tacoma
        id: 'map: across the Pacific',
        a: W.nine, b: W.uncle - 0.4, bg: '#1a4660',
        cam: (t) => {
          const f = f_map(this, 'pacific');
          const a = f(...PLACES.bangkok), b = f(...PLACES.tacoma);
          const k = easeInOutCubic(remap(t, W.nine, W.uncle - 0.4));
          const p = a.clone().lerp(b, k);
          return fitMap(this, 'pacific', { pos: V(p.x, p.y - 0.2, 2.3), tgt: p, fov: 44 });
        },
        act: (t, f) => {
          f.useMap('pacific');
          f.show(f.mapCard, f.mapOv);
          const k = remap(t, W.nine + 0.1, W.tacoma);
          f.routes('pacific', [{ from: PLACES.bangkok, to: PLACES.tacoma, k, plane: true }], [{ at: PLACES.tacoma, label: 'TACOMA', pulse: t > W.tacoma ? t - W.tacoma : -1 }]);
        },
      },
      {
        // the uncle at the rainy window, the boys beside him
        id: 'Tacoma: the uncle',
        fz: -1.5, a: W.uncle - 0.4, b: W.finds, bg: '#7a8a98',
        cam: (t) => ({ pos: move(t, W.uncle - 0.4, W.finds, V(xt + 0.6, 1.3, 1.4), V(xt + 0.4, 1.28, 0.8)), tgt: V(xt + 0.4, 1.15, -1.5), fov: 42 }),
        act: (t, f) => {
          f.setToon(f.uncle, K.UNCLE, t > W.best ? f.talk(t, 'smile') : 'smile', 1, 1.35);
          f.setToon(f.tJ, K.J9, f.blink(t) ? 'blink' : 'worried', 0.62, 1.0);
          f.setToon(f.tB, K.BRO11, 'neutral', 0.68, 1.05);
        },
        grade: () => ({ sat: 0.85, warm: -0.1 }),
      },
      {
        // Tacoma to Kentucky on the US map
        id: 'map: to Kentucky',
        a: W.finds, b: W.oneida, bg: '#1a4660',
        cam: (t) => {
          const f = f_map(this, 'usa');
          const a = f(...PLACES.tacoma), b = f(...PLACES.oneida);
          const k = easeInOutCubic(remap(t, W.finds, W.oneida));
          const p = a.clone().lerp(b, k);
          return fitMap(this, 'usa', { pos: V(p.x, p.y - 0.3, lerp(4.5, 3.2, k)), tgt: p, fov: 44 });
        },
        act: (t, f) => {
          f.useMap('usa');
          f.show(f.mapCard, f.mapOv);
          f.routes('usa', [{ from: PLACES.tacoma, to: PLACES.oneida, k: remap(t, W.finds, W.kentucky + 0.2), col: '#ff8a4a' }],
            [{ at: PLACES.tacoma, pulse: 0.2 }, { at: PLACES.oneida, label: 'ONEIDA, KY', pulse: t > W.kentucky ? t - W.kentucky : -1 }]);
        },
      },
      {
        // "It sounds prestigious": the glossy brochure, a slow tilt down it
        id: 'the brochure',
        fz: -0.8, a: W.oneida, b: W.isnt, bg: '#2a2024',
        cam: (t) => ({ pos: move(t, W.oneida, W.isnt, V(xb, 1.55, 0.6), V(xb, 1.0, 0.45)), tgt: move(t, W.oneida, W.isnt, V(xb, 1.55, -0.8), V(xb, 1.0, -0.8)), fov: 40 }),
        act: (t, f) => {
          f.broch.rotation.set(0, 0, 0);
          f.broch.position.set(xb, 1.2, -0.8);
        },
        grade: () => ({ sat: 1.25, exposure: 1.12 }),
      },
      {
        // "It isn't." The brochure drops away; behind it, the real place
        id: 'it isn\'t: the real school',
        a: W.isnt, b: W.night, bg: '#3a3450',
        cam: (t) => shake({ pos: move(t, W.isnt, W.night, V(xs, 1.4, 3.2), V(xs, 1.3, 2.0)), tgt: V(xs, 1.4, -5), fov: 46 }, t, W.isnt, 0.05, 6),
        grade: (t) => ({ sat: 0.75, warm: -0.05, flash: 0.4 * (1 - smoothstep(W.isnt, W.isnt + 0.25, t)) }),
      },
      {
        // the first night: the roommate, seventeen, and the kid on the bunk
        id: 'the first night',
        fz: -1.55, a: W.night, b: W.pulls, bg: '#2a3038',
        cam: (t) => ({ pos: move(t, W.night, W.pulls, V(xd, 1.3, 1.5), V(xd - 0.1, 1.28, 0.9)), tgt: V(xd - 0.05, 1.15, -1.5), fov: 42 }),
        act: (t, f) => {
          f.setToon(f.room, K.ROOMMATE, 'stern', 1.05, 1.3);
          f.setToon(f.kid, K.J9, f.blink(t) ? 'blink' : 'worried', 0.72, 1.05);
          f.oldJ.visible = false;
        },
        grade: () => ({ exposure: 0.85, sat: 0.8, warm: 0.05 }),
      },
      {
        // the scars, a glimpse
        id: 'the scars',
        fz: -1.2, ap: 5, a: W.pulls, b: W.nine2, bg: '#1a1e24',
        cam: (t) => ({ pos: move(t, W.pulls, W.nine2, V(xd - 0.5, 1.0, -0.72), V(xd - 0.48, 1.0, -0.8)), tgt: V(xd - 0.5, 1.0, -1.2), fov: 38 }),
        act: (t, f) => {
          f.show(f.scarCard);
          f.room.visible = f.kid.visible = f.oldJ.visible = false;
        },
        grade: () => ({ exposure: 0.8, sat: 0.7 }),
      },
      {
        // "You're nine.": his eyes
        id: 'you\'re nine: his eyes',
        fz: -1.45, a: W.nine2, b: W.smallest, bg: '#2a3038',
        cam: (t) => ({ pos: move(t, W.nine2, W.smallest, V(xd + 0.45, 1.06, -0.75), V(xd + 0.45, 1.06, -0.85)), tgt: V(xd + 0.45, 1.05, -1.45), fov: 36 }),
        act: (t, f) => {
          f.setToon(f.kid, K.J9, 'shock', 0.72, 1.05, 2);
          f.room.visible = f.oldJ.visible = false;
        },
        grade: () => ({ exposure: 0.85, sat: 0.8 }),
      },
      {
        // the smallest kid there: he walks to class among the big boys
        id: 'the smallest kid',
        fz: (t) => -lerp(3.4, 2.6, remap(t, W.smallest, W.older)), a: W.smallest, b: W.older, bg: '#c87a5a',
        cam: (t) => ({ pos: move(t, W.smallest, W.older, V(xy + 0.12, 1.02, -1.55), V(xy + 0.06, 1.0, -1.55)), tgt: V(xy, 1.0, -3.2), fov: 44 }), // close: upper bodies (the boys walk up to us), the school behind
        act: (t, f) => {
          const z = lerp(-3.4, -2.6, remap(t, W.smallest, W.older));
          f.walker.place(xy, 0, z);
          f.walker.pose({ ...walk(t * 1.7, 'worried'), armL: [0.1, -1.1, 0.2], handL: 'grip' });
          f.bullyA.place(xy - 0.9, 0, z - 0.6);
          f.bullyA.pose(walk(t * 1.4 + 0.3, 'smug'));
          f.bullyB.place(xy + 0.95, 0, z - 0.9);
          f.bullyB.pose(walk(t * 1.5 + 0.6, 'stern'));
        },
        grade: () => ({ sat: 0.8 }),
      },
      {
        // older boys pick on him: they close in, his book falls
        id: 'older boys pick on you',
        fz: -2.4, a: W.older, b: W.chore, bg: '#c87a5a',
        cam: (t) => shake({ pos: V(xy + 0.1, 0.55, -0.6), tgt: V(xy, 1.1, -2.4), fov: 46 }, t, W.older + 0.6, 0.04, 4),
        act: (t, f) => {
          const k = easeOutCubic(remap(t, W.older, W.older + 0.8));
          f.walker.place(xy, 0, -2.4);
          f.walker.pose({ expr: 'gape', armL: [0.3, 0.2, 0], armR: [0.3, 0.2, 0], legL: [0.05, 0], legR: [0.05, 0], lean: -0.08 * k });
          f.bullyA.place(xy - lerp(0.9, 0.42, k), 0, -2.75);
          f.bullyA.pose({ expr: 'sneer', armL: [0.1, -0.1, 0], armR: [lerp(0.1, -0.6, k), lerp(-0.1, -0.9, k), 0], legL: [0.04, 0], legR: [0.04, 0], handR: 'open' });
          f.bullyB.place(xy + lerp(0.95, 0.45, k), 0, -2.8);
          f.bullyB.pose({ expr: 'stern', armL: [0.2, 0.3, 0], armR: [0.1, -0.1, 0], legL: [0.04, 0], legR: [0.04, 0], handL: 'fist' });
          f.show(f.fallBook);
          const kb = remap(t, W.older + 0.7, W.older + 1.3);
          f.fallBook.position.set(xy + 0.15, lerp(0.55, 0.02, kb * kb), -2.3);
          f.fallBook.rotation.set(lerp(0, -Math.PI / 2, kb), 0, 0.3 * kb);
        },
        grade: () => ({ sat: 0.8 }),
      },
      {
        // the daily chore: a row of toilets, the kid at the third
        id: 'every toilet',
        fz: -2.5, a: W.chore, b: W.most, bg: '#d8efe6',
        cam: (t) => ({ pos: move(t, W.chore, W.most, V(xw + 0.45, 0.95, -1.0), V(xw + 0.7, 0.92, -1.3)), tgt: move(t, W.chore, W.most, V(xw + 0.6, 0.74, -2.5), V(xw + 0.72, 0.72, -2.5)), fov: 42 }), // close: his upper body leaning over the toilet, the row behind
        act: (t, f) => {
          f.bathKid.place(xw + 0.86, 0, -2.5); // beside the toilet, not behind its tank
          kidScrub(f, f.bathKid, t);
          const h = f.bathKid.handWorld(0);
          f.show(f.brush);
          f.brush.position.set(h.x, h.y - 0.02, -2.39);
          f.brush.rotation.z = -0.5 + 0.12 * Math.sin(t * 10);
        },
      },
      {
        // most kids would break; he makes a deal
        id: 'he makes a deal',
        fz: -1.45, a: W.most, b: W.cant, bg: '#2a3038',
        cam: (t) => ({ pos: move(t, W.most, W.cant, V(xd + 0.45, 1.08, -0.2), V(xd + 0.45, 1.07, -0.5)), tgt: V(xd + 0.45, 1.04, -1.45), fov: 38 }),
        act: (t, f) => {
          f.setToon(f.kid, K.J9, t < W.most + 1.3 ? 'sad' : t < at('deal') ? 'stern' : 'smug', 0.72, 1.05, 2);
          f.room.visible = f.oldJ.visible = false;
        },
        grade: () => ({ exposure: 0.88, sat: 0.85 }),
      },
      {
        // split screen: he can't read / you can't defend yourself
        id: 'split: can\'t read, can\'t fight',
        fz: -1.5, a: W.cant, b: W.so, bg: '#2a3038',
        cam: () => ({ pos: V(xd, 1.2, 1.1), tgt: V(xd, 1.15, -1.5), fov: 44 }),
        act: (t, f) => {
          f.setToon(f.room, K.ROOMMATE, t < at('You', 2) ? 'worried' : 'neutral', 1.05, 1.3);
          f.setToon(f.kid, K.J9, t > at('You', 2) ? 'worried' : 'neutral', 0.72, 1.05);
          f.oldJ.visible = false;
          f.show(f.divider, f.book);
          f.book.position.set(xd - 0.5, 0.62, -1.3);
          f.book.rotation.set(0, 0, Math.PI); // upside down: he can't read it
          f.room.position.x = xd - 0.55;
          f.kid.position.x = xd + 0.55;
        },
        grade: (t) => ({ exposure: 0.9, sat: 0.85 }),
      },
      {
        // the deal: reading for lifting; full bodies, the roommate flexes and the kid copies
        id: 'reading for lifting',
        fz: -2.2, a: W.so, b: W.hundred, bg: '#2a3038',
        cam: (t) => ({ pos: move(t, W.so, W.hundred, V(xd, 1.0, 1.2), V(xd, 0.95, 0.6)), tgt: V(xd, 0.85, -2.2), fov: 44 }),
        act: (t, f) => {
          f.room.visible = f.kid.visible = f.oldJ.visible = false;
          const lift = t > W.lift;
          const k = easeOutCubic(remap(t, W.lift, W.lift + 0.5));
          f.roomRig.place(xd - 0.45, 0, -2.25);
          f.roomRig.pose(lift
            ? { expr: 'smile', armL: [lerp(0.1, 1.45, k), lerp(-0.1, 1.9, k), 0], armR: [lerp(0.1, 1.45, k), lerp(-0.1, 1.9, k), 0], legL: [0.08, 0], legR: [0.08, 0], handL: 'fist', handR: 'fist' }
            : { expr: f.talk(t, 'neutral'), armL: [0.1, -1.3, 0.2], armR: [0.1, -1.3, 0.2], legL: [0.06, 0], legR: [0.06, 0], handL: 'grip', handR: 'grip' });
          const k2 = easeOutCubic(remap(t, W.lift + 0.4, W.lift + 0.9));
          f.kidRig.place(xd + 0.4, 0, -2.2);
          f.kidRig.pose(lift
            ? { expr: 'stern', armL: [lerp(0.1, 1.4, k2), lerp(-0.1, 1.8, k2), 0], armR: [lerp(0.1, 1.4, k2), lerp(-0.1, 1.8, k2), 0], legL: [0.08, 0], legR: [0.08, 0], handL: 'fist', handR: 'fist' }
            : { expr: f.talk(t, 'smile'), armL: [0.15, 0.5, 0], armR: [0.1, -0.1, 0], legL: [0.05, 0], legR: [0.05, 0], handL: 'open' });
          if (!lift) {
            f.show(f.book);
            const h = f.roomRig.handWorld(0), h2 = f.roomRig.handWorld(1);
            f.book.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - 0.08, -2.2);
            f.book.rotation.set(0, 0, 0);
          }
        },
        grade: () => ({ exposure: 0.92, sat: 0.88, warm: 0.08 }),
      },
      {
        // a hundred push-ups: low on the floor, the face bobbing, sweat
        id: 'a hundred push-ups',
        fz: -1.45, a: W.hundred, b: W.dont, bg: '#2a3038',
        // close on his straining face just above the floor: a small dip each rep (a big bob read as jumping), sweat, the counter
        cam: (t) => ({ pos: V(xd + 0.45, 0.78, -0.55), tgt: V(xd + 0.45, 0.74, -1.45), fov: 40 }),
        act: (t, f) => {
          const d = 0.5 - 0.5 * Math.cos(t * 4.2); // 0 up .. 1 down
          f.setToon(f.kid, K.J9, d > 0.55 ? 'grimace' : 'stern', 0.72, 0.8 - 0.06 * d);
          f.kid.position.x = xd + 0.45;
          f.room.visible = f.oldJ.visible = false;
          f.show(f.sweat);
          f.sweat.position.set(xd + 0.57, 0.86 - 0.06 * d - ((t * 0.4) % 0.12), -1.4);
        },
        grade: () => ({ exposure: 0.9, sat: 0.85 }),
      },
      {
        // the rule: the kid's face, then a match cut to the man he becomes
        id: 'the rule: match cut',
        fz: -1.45, a: W.dont, b: W.when, bg: '#2a3038',
        cam: (t) => ({ pos: move(t, W.dont, W.when, V(xd, 1.25, -0.4), V(xd, 1.22, -0.7)), tgt: V(xd, 1.2, -1.45), fov: 38 }),
        act: (t, f) => {
          f.room.visible = false;
          const old = t > W.run;
          f.kid.visible = !old;
          f.oldJ.visible = old;
          if (!old) {
            f.setToon(f.kid, K.J9, 'stern', 0.72, 1.2, 2);
            f.kid.position.x = xd;
          } else f.setToon(f.oldJ, T.JENSEN, 'smug', 1, 1.2, 2);
        },
        grade: (t) => ({ exposure: t > W.run ? 1.05 : 0.9, sat: t > W.run ? 1.15 : 0.85, flash: t > W.run ? 0.5 * Math.exp(-(t - W.run) * 8) : 0 }),
      },
      {
        // a bad hand, traded: five low cards flip into aces
        id: 'trade the bad hand',
        a: W.when, b: W.but2, bg: '#0e2a1a',
        cam: (t) => ({ pos: move(t, W.when, W.but2, V(xc, 1.5, 1.2), V(xc, 1.3, 0.9)), tgt: V(xc, 0, 0), fov: 42 }),
        act: (t, f) => {
          const bad: [string, any][] = [['2', '♣'], ['7', '♦'], ['3', '♠'], ['9', '♥'], ['4', '♣']];
          const good: [string, any][] = [['A', '♠'], ['A', '♥'], ['A', '♦'], ['A', '♣'], ['K', '♠']];
          f.cards.forEach((m: THREE.Mesh, i: number) => {
            const k = remap(t, W.trade + i * 0.12, W.trade + i * 0.12 + 0.3);
            const flipped = k > 0.5;
            setMap(m, flipped ? C.playingCard(...good[i]) : C.playingCard(...bad[i]));
            m.rotation.set(-Math.PI / 2 + 0.25, 0, (i - 2) * 0.12);
            m.scale.x = Math.abs(Math.cos(k * Math.PI)) + 0.001;
            m.position.y = 0.02 + 0.12 * Math.sin(k * Math.PI);
          });
        },
        grade: (t) => ({ exposure: 0.78, sat: 1.05, flash: t > W.trade + 0.6 ? 0.2 * Math.exp(-(t - W.trade - 0.6) * 6) : 0 }),
      },
      {
        // "isn't this school": dusk over the dorm, pulling away
        id: 'not this school',
        a: W.but2, b: W.diner, bg: '#3a3450',
        cam: (t) => ({ pos: move(t, W.but2, W.diner, V(xs, 1.3, 1.6), V(xs, 1.6, 3.6)), tgt: V(xs, 1.4, -5), fov: 46 }),
        grade: () => ({ sat: 0.7, exposure: 0.85 }),
      },
      {
        // "It's a diner.": whip onto the roadside sign
        id: 'it\'s a diner',
        a: W.diner, b: W.end, bg: '#141a3a',
        cam: (t) => whip({ pos: move(t, W.diner, W.end, V(xr + 3.21, 5.0, -2.4), V(xr + 3.21, 5.05, -3.1)), tgt: V(xr + 3.21, 5.2, -5.6), fov: 40 }, t, W.diner, 1, 0.25), // the sign: canvas (1530, 300) on the 13 m wall
        grade: (t) => ({ sat: 1.15, flash: 0.3 * (1 - smoothstep(W.diner, W.diner + 0.2, t)) }),
      },
    ];
  }
}

/** A map card's lon/lat placer, for cameras (sets the card's picture too, so the camera and act agree). */
function f_map(f: Ch1, key: 'asia' | 'pacific' | 'usa') {
  return f.useMap(key);
}

/** Keep a map camera on its card: straight on, never past an edge, so no blank ocean shows round the map. */
function fitMap(f: Ch1, key: 'asia' | 'pacific' | 'usa', c: { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number }) {
  const h = 8 / f.maps[key].aspect, x0 = X(D.map), asp = 16 / 9;
  const tan = Math.tan((c.fov * Math.PI) / 360);
  const d = Math.min(c.pos.z - c.tgt.z, (0.96 * h) / 2 / tan, (0.96 * 4) / (tan * asp));
  const hh = d * tan, hw = hh * asp;
  const cx = THREE.MathUtils.clamp(c.tgt.x, x0 - 4 + hw, x0 + 4 - hw);
  const cy = THREE.MathUtils.clamp(c.tgt.y, -h / 2 + hh, h / 2 - hh);
  return { ...c, pos: V(cx, cy, d), tgt: V(cx, cy, 0) };
}

export { EYE };
