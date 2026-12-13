// Chapter 2, "The Denny's Booth" (Oregon 1974 to 1993): the family reunites, he skips two grades, table tennis, the
// diner job at fifteen (washing, busing, waiting: hot, chaos, calm while everything is on fire), Oregon State, AMD,
// LSI Logic, Stanford at night, 1993: video games want 3D and the CPU can't keep up; three engineers at a diner
// booth, no plan, no product, no name, $40,000; investors laugh; the name; and "thirty days from death".
// Built on films/_kit/toonfilm.ts; every time comes from this chapter's words.json.
import * as THREE from 'three';
import { Callout, Word } from '../../types';
import words from './words.json';
import { ToonFilm, Shot, V, X, cues, move, whip, shake, setMap, lerp, remap, easeOutCubic } from '../_kit/toonfilm';
import * as T from '../../art/toon';
import * as E from '../../art/eras';
import * as C1 from '../../art/ch1';
import * as C from '../../art/ch2';
import * as K from '../../art/cast';
import { mapTex, drawRoutes, MapTex } from '../../art/map';
import { liveTex } from '../coldopen/art';
import { walk } from '../../art/rig';
import { easeInOutCubic, smoothstep } from '../../engine/util';

const WORDS = words as Word[];
const { at, endOf } = cues(WORDS, 'ch2');

const W = {
  start: 0,
  family: at('family') - 0.2,
  oregon: at('Oregon'),
  smart: at("You're"),
  skip: at('skip'),
  tennis: at('You', 1),
  job: at('And', 1),
  dennys: at("Denny's"),
  washing: at('Washing'),
  busing: at('Busing'),
  waiting: at('Waiting'),
  hot: at("It's"),
  chaos: at("It's", 1),
  teaches: at('And', 2),
  calm: at('how'),
  fire: at('fire'),
  remember: at('Remember'),
  study: at('You', 2),
  amd: at('You', 3),
  lsi: at('then'),
  stanford: at('You', 4),
  night: at('night'),
  y1993: at('By'),
  spotted: at('And', 3),
  video: at('Video'),
  games: at('Games'),
  cpu: at('ordinary'),
  math: at('math'),
  so: at('So'),
  chris: at('Chris'),
  curtis: at('Curtis'),
  where: at('Where'),
  atD: at('At'),
  san: at('San'),
  same: at('The'),
  clean: at('clean'),
  no1: at('No'),
  no2: at('No', 1),
  no3: at('No', 2),
  just: at('Just'),
  idea: at('an'),
  ridiculous: at('ridiculous'),
  chip: at('chip') - 0.28,
  real: at('real', 1),
  call: at('You', 5),
  nvidia: at('Nvidia'),
  invidia: at('From'),
  envy: at('envy'),
  three: at('Three'),
  thirty: at('thirty', 1),
  death: at('death'),
  end: endOf('death') + 1.6,
};
export const DURATION = W.end;

const D = { map: 0, home: 1, school: 2, tennis: 3, diner: 4, kitchen: 5, lab: 6, desk: 7, crt: 8, investors: 9, table: 10 } as const;
const PLACES = { bangkok: [100.5, 13.75], oregon: [-122.8, 45.5] } as Record<string, [number, number]>;
const HEAD_SEATED = 0.25 + 1.8 * (1 - 270 / 820); // a seated character's eye line at the booth (as in the cold open)

export const CALLOUTS: Callout[] = [
  { a: W.oregon - 0.2, b: W.smart - 0.1, kind: 'place', text: 'OREGON', sub: 'the family, together again', x: 0.06, y: 0.84 },
  { a: W.skip + 0.1, b: W.tennis - 0.1, kind: 'title', text: 'SKIPS 2 GRADES', x: 0.5, y: 0.84 },
  { a: W.tennis + 1.4, b: W.job - 0.1, kind: 'box', text: 'TOP JUNIOR', sub: 'TABLE TENNIS · USA', x: 0.24, y: 0.16, color: '#ffd24a' },
  { a: W.job + 0.2, b: W.washing - 0.1, kind: 'box', text: 'AGE 15', sub: 'FIRST JOB: A DINER', x: 0.24, y: 0.16 },
  { a: W.washing, b: W.busing - 0.05, kind: 'title', text: 'WASHING', x: 0.5, y: 0.16 },
  { a: W.busing, b: W.waiting - 0.05, kind: 'title', text: 'BUSING', x: 0.5, y: 0.16 },
  { a: W.waiting, b: W.hot - 0.1, kind: 'title', text: 'WAITING', x: 0.5, y: 0.16 },
  { a: W.hot, b: W.teaches - 0.1, kind: 'stat', text: '#', sub: 'ORDERS. ONE SHIFT.', count: [1, 214], x: 0.78, y: 0.17, color: '#ff5a5a' },
  { a: W.fire - 0.1, b: W.remember - 0.1, kind: 'title', text: 'STAY CALM', x: 0.5, y: 0.82 },
  { a: W.study + 0.3, b: W.amd - 0.1, kind: 'place', text: 'OREGON STATE', sub: 'electrical engineering', x: 0.06, y: 0.84 },
  { a: W.amd + 0.6, b: W.lsi - 0.05, kind: 'box', text: 'CHIP DESIGNER', sub: 'AMD', x: 0.22, y: 0.16 },
  { a: W.lsi + 0.2, b: W.stanford - 0.1, kind: 'box', text: 'CHIP DESIGNER', sub: 'LSI LOGIC', x: 0.78, y: 0.16 },
  { a: W.stanford + 0.5, b: W.y1993 - 0.1, kind: 'box', text: "STANFORD · MASTER'S", sub: 'AT NIGHT · WORKING FULL TIME', x: 0.3, y: 0.16 },
  { a: W.y1993, b: W.spotted - 0.1, kind: 'stat', text: '1993', sub: 'AGE 30', x: 0.78, y: 0.17, color: '#ffd24a' },
  { a: W.cpu + 0.4, b: W.so - 0.05, kind: 'box', text: 'CPU: TOO SLOW', sub: 'FOR 3D MATH', x: 0.24, y: 0.16, color: '#ff5a5a' },
  { a: W.chris - 0.05, b: W.curtis - 0.05, kind: 'box', text: 'CHRIS MALACHOWSKY', sub: 'ENGINEER', x: 0.2, y: 0.18 },
  { a: W.curtis - 0.05, b: W.where - 0.1, kind: 'box', text: 'CURTIS PRIEM', sub: 'ENGINEER', x: 0.8, y: 0.18 },
  { a: W.atD + 0.1, b: W.same - 0.1, kind: 'place', text: 'SAN JOSE, CALIFORNIA', sub: '1993 · a roadside diner', x: 0.06, y: 0.84 },
  { a: W.no1 + 0.1, b: W.just - 0.1, kind: 'box', text: '✗ BUSINESS PLAN', x: 0.2, y: 0.2, color: '#ff5a5a' },
  { a: W.no2 + 0.1, b: W.just - 0.1, kind: 'box', text: '✗ PRODUCT', x: 0.2, y: 0.32, color: '#ff5a5a' },
  { a: W.no3 + 0.1, b: W.just - 0.1, kind: 'box', text: '✗ NAME', x: 0.2, y: 0.44, color: '#ff5a5a' },
  { a: W.just + 0.2, b: W.idea, kind: 'stat', text: '$#', sub: 'TO START', count: [1, 40000], x: 0.5, y: 0.8, color: '#46ff8a' },
  { a: W.ridiculous, b: W.chip - 0.1, kind: 'title', text: 'RIDICULOUS.', x: 0.5, y: 0.2 },
  { a: W.chip + 0.4, b: W.call - 0.1, kind: 'box', text: 'ONE JOB', sub: 'MAKE GAMES LOOK REAL', x: 0.24, y: 0.16, color: '#46ff8a' },
  { a: W.invidia + 0.1, b: W.three - 0.1, kind: 'box', text: 'INVIDIA', sub: 'LATIN · "ENVY"', x: 0.78, y: 0.18, color: '#46ff8a' },
  { a: W.thirty - 0.1, b: W.end - 0.2, kind: 'title', text: '30 DAYS FROM DEATH', x: 0.5, y: 0.16 },
];

export class Ch2 extends ToonFilm {
  [k: string]: any;
  // assigned in build(), which the base constructor calls before subclass fields would initialise: declare only
  declare pac: MapTex;
  declare mapCard: THREE.Mesh;
  declare mapOv: THREE.Mesh;
  declare ov: ReturnType<typeof liveTex>;
  declare scr: ReturnType<typeof liveTex>;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Ch2(canvas, o);
  }

  build() {
    this.ov = liveTex(2048, 1024);
    this.scr = liveTex(720, 540);
    // ---- the map: Bangkok to Oregon
    {
      const x = X(D.map);
      this.pac = mapTex({ key: 'pacific', lon0: 70, lon1: 300, lat0: -14, lat1: 60, w: 4096, hi: { 'United States of America': '#e8c45a', Thailand: '#ef8a4a', Taiwan: '#ef8a4a' },
        labels: [{ text: 'AMERICA', lon: -100, lat: 40, size: 1.5 }, { text: 'PACIFIC OCEAN', lon: -170, lat: 28, size: 0.9, col: '#9ad0e0' }] });
      const h = 8 / this.pac.aspect;
      this.mapCard = this.card(this.pac.tex, 8, h, x, 0, 0, { center: true });
      this.mapOv = this.card(this.ov.t, 8, h, x, 0, 0.01, { center: true });
      (this.mapOv.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = 2; // no depth
    }
    // ---- the family together in rainy Oregon
    {
      const x = X(D.home);
      this.card(C1.tacomaBG(), 9, 5.06, x, -0.9, -4.2);
      this.card(T.glowTex('#ffd8a0'), 3, 3, x, 1.6, -3.5, { center: true, additive: true });
      this.hDad = this.toonCard(x - 0.75, 1.32, -1.65);
      this.hMom = this.toonCard(x + 0.75, 1.32, -1.65);
      this.hJ = this.toonCard(x - 0.25, 1.02, -1.35, 0.66);
      this.hB = this.toonCard(x + 0.28, 1.06, -1.38, 0.7);
      this.card(C1.woodTable('#6a4a2a'), 3.4, 0.9, x, -0.05, -0.95);
    }
    // ---- the classroom: the kid and the chalkboard
    {
      const x = X(D.school);
      this.card(C.classroomBG(), 8, 4.5, x, -0.3, -3.6);
      this.sJ = this.toonCard(x - 1.6, 1.05, -1.4, 0.68);
    }
    // ---- table tennis
    {
      const x = X(D.tennis);
      this.card(null, 14, 8, x, -1, -5, { color: '#2a3a5a' });
      this.card(T.glowTex('#cfe0ff'), 6, 6, x, 2.2, -4.5, { center: true, additive: true });
      this.floor(null, 14, 10, x, 0, -2, { color: '#7a4a3a' });
      this.player = this.rig(K.J15, 0.52);
      this.pad = this.extra(this.card(C.paddle(), 0.14, 0.23, x, 1, -2.3, { center: true }));
      this.table = this.card(C.pingTable(), 3, 1.5, x, 0, -1.4);
      this.ball = this.extra(this.card(C.ball(), 0.05, 0.05, x, 1, -2, { center: true }));
    }
    // ---- the diner: the booth (the cold open's), the busboy, the founders, the sign
    {
      const x = X(D.diner);
      const fl = this.card(E.checkerFloor(), 14, 9, x, 0, -1.5, { center: true });
      fl.rotation.x = -Math.PI / 2;
      E.checkerFloor().repeat.set(14, 9);
      this.card(E.dinerBG(), 13, 7.31, x, -0.2, -5.6);
      this.card(E.boothBack(), 3.0, 1.4, x, 0.3, -1.8);
      this.card(T.glowTex('#ffcc80'), 2.4, 2.4, x, 1.9, -2.0, { center: true, additive: true });
      this.founders = [this.toonCard(x - 0.8, HEAD_SEATED, -1.5), this.toonCard(x, HEAD_SEATED, -1.42), this.toonCard(x + 0.8, HEAD_SEATED, -1.5)];
      this.founders[0].rotation.y = 0.25;
      this.founders[2].rotation.y = -0.25;
      this.dinerTab = this.card(E.dinerTable(false), 2.6, 1.3, x, 0.2, -0.85);
      this.busboy = this.rig(K.J15, 0.56);
      this.tub = this.extra(this.card(E.dishTub(), 0.46, 0.265, x, 0, 0, { center: true }));
      this.waiter = this.toonCard(x + 1.7, 1.42, -1.3);
      this.pad2 = this.extra(this.card(C.ticket(1), 0.12, 0.17, x + 1.9, 1.0, -1.25, { center: true }));
    }
    // ---- the kitchen in the rush
    {
      const x = X(D.kitchen);
      this.card(C.kitchenBG(), 9, 5.06, x, -0.4, -4.2);
      this.floor(null, 12, 8, x, 0, -1.5, { color: '#5a5e64' });
      this.fire = this.extra(this.card(T.glowTex('#ff5a1a'), 2.6, 2.6, x + 0.9, 1.0, -3.2, { center: true, additive: true }));
      this.washer = this.rig(K.J15, 0.56);
      this.dish = this.extra(this.card(E.dishTub(), 0.4, 0.23, x, 0.9, -2.0, { center: true }));
      this.counter = this.card(C1.woodTable('#7a8088'), 2.6, 0.8, x - 0.4, 0, -1.8);
      this.steam = this.extra(this.card(T.glowTex('#9a9a9a'), 0.6, 0.6, x - 0.7, 1.15, -1.9, { center: true, additive: true }));
      this.kJ = this.toonCard(x, 1.3, -1.4);
      this.tickets = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => this.extra(this.card(C.ticket(i), 0.24, 0.34, x, 1, -1, { center: true })));
    }
    // ---- the lab: Oregon State, then AMD and LSI Logic
    {
      const x = X(D.lab);
      this.card(null, 14, 8, x, -2, -4, { color: '#141c2e' });
      this.card(T.glowTex('#4a8aff'), 6, 6, x, 1.2, -3.8, { center: true, additive: true });
      this.floor(null, 10, 6, x, 0.5, -1, { color: '#3a3024' });
      this.books = this.card(C.books(), 1.2, 0.667, x - 3, 0.5, -1.2);
      this.chipA = this.card(C.chipDie('AMD', '#2a5a8a'), 1, 1, x, 1.2, -1.5, { center: true });
      this.chipB = this.card(C.chipDie('LSI LOGIC', '#6a3a8a'), 1, 1, x + 2.4, 1.2, -1.5, { center: true });
    }
    // ---- 2 a.m. at the desk: Stanford at night
    {
      const x = X(D.desk);
      this.card(C.nightDeskBG(), 9, 5.06, x, -0.9, -4.2);
      this.card(T.glowTex('#ffcf80'), 2.5, 2.5, x - 0.6, 1.4, -2, { center: true, additive: true });
      this.nJ = this.toonCard(x - 0.3, 1.3, -1.6);
      this.card(C.books(), 1.1, 0.61, x + 0.5, 0.75, -1.2);
      this.card(C1.woodTable('#4a3424'), 3.4, 0.9, x, -0.05, -1.0);
    }
    // ---- 1993: the man, the CRT and the game; the chip built for it
    {
      const x = X(D.crt);
      this.card(null, 14, 8, x, -2, -4, { color: '#1a1424' });
      this.card(T.glowTex('#8a5aff'), 5, 5, x, 1.2, -2.6, { center: true, additive: true });
      this.screen = this.card(this.scr.t, 0.74, 0.555, x, 1.32, -2.21, { center: true });
      (this.screen.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1; // solid
      this.card(C.crt(), 1.0, 0.86, x, 0.73, -2.2);
      this.card(C1.woodTable('#3a2a20'), 3.4, 0.8, x, 0, -1.9);
      this.cJ = this.toonCard(x - 1.0, 1.35, -1.6);
      this.gChip = this.extra(this.card(C.chipDie('3D', '#2a8a4a'), 0.6, 0.6, x + 0.75, 1.1, -1.4, { center: true }));
      this.gGlow = this.extra(this.card(T.glowTex('#46ff8a'), 1.6, 1.6, x + 0.75, 1.1, -1.45, { center: true, additive: true }));
      this.sweat = this.extra(this.card(T.sweatDrop(), 0.04, 0.06, x, 1.7, -2.15, { center: true }));
    }
    // ---- the investors: three suits, laughing
    {
      const x = X(D.investors);
      this.card(null, 14, 8, x, -2, -4, { color: '#2a2a34' });
      this.card(T.glowTex('#ffe0b0'), 4, 4, x, 1.8, -3.5, { center: true, additive: true });
      this.inv = [-0.85, 0, 0.85].map((dx, i) => this.toonCard(x + dx, 1.32 + (i === 1 ? 0.05 : 0), i === 1 ? -1.7 : -1.6));
      this.card(C1.woodTable('#2a1a14'), 3.6, 0.9, x, -0.05, -1.0);
    }
    // ---- the napkin and the calendar on the dark table
    {
      const x = X(D.table);
      this.floor(null, 8, 6, x, 0, 0, { color: '#2a1a14' });
      this.napkin = this.floor(C.napkinName(0), 1.0, 0.6, x, 0.01, 0);
      this.cal = this.extra(this.card(C.daysLeft(90), 0.7, 0.82, x + 2.5, 0.0, -0.4, { center: false }));
    }
  }

  routes(routes: Parameters<typeof drawRoutes>[4], pins: Parameters<typeof drawRoutes>[5]) {
    if (!this.redraw) return;
    drawRoutes(this.ov.c, this.ov.cv.width, this.ov.cv.height, this.pac, routes, pins);
    this.ov.t.needsUpdate = true;
  }
  mapAt(lon: number, lat: number) {
    const [u, v] = this.pac.proj(lon, lat);
    const h = 8 / this.pac.aspect;
    return V(X(D.map) + (u - 0.5) * 8, (0.5 - v) * h, 0);
  }
  game(t: number, stutter: number) {
    if (!this.redraw) return;
    C.drawGame(this.scr.c, 720, 540, t, stutter);
    this.scr.t.needsUpdate = true;
  }
  founders3(t: number, talk = true) {
    this.setToon(this.founders[0], K.CO1, this.blink(t, 1) ? 'blink' : 'neutral');
    this.setToon(this.founders[1], K.J30, talk ? this.talk(t, 'smile') : 'smile');
    this.setToon(this.founders[2], K.CO2, this.blink(t) ? 'blink' : 'smile');
  }
  /** The teenage busboy walking the aisle with a tub of dishes. */
  bus(t: number, z0: number, z1: number, a: number, b: number) {
    const x = X(D.diner);
    const p = walk(t * 1.7, 'neutral');
    p.armL = [0.1, -1.25, 0.25];
    p.armR = [0.1, -1.25, 0.25];
    p.handL = p.handR = 'grip';
    this.busboy.root.visible = true;
    this.busboy.place(x + 1.7, 0, lerp(z0, z1, remap(t, a, b)));
    this.busboy.pose(p);
    this.busboy.root.updateMatrixWorld(true);
    const h0 = this.busboy.handWorld(0), h1 = this.busboy.handWorld(1);
    this.tub.visible = true;
    this.tub.position.set((h0.x + h1.x) / 2, (h0.y + h1.y) / 2 + 0.05, (h0.z + h1.z) / 2 + 0.03);
  }

  shots(): Shot<this>[] {
    const xm = X(D.map), xh = X(D.home), xs = X(D.school), xp = X(D.tennis), xr = X(D.diner), xk = X(D.kitchen);
    const xl = X(D.lab), xd = X(D.desk), xc = X(D.crt), xi = X(D.investors), xt = X(D.table);
    const sepia = { sat: 0.35, warm: 0.25, exposure: 0.95 };
    return [
      {
        // two years later: a plane from Bangkok across the Pacific to Oregon
        id: 'map: the parents fly to Oregon',
        a: W.start, b: W.family, bg: '#1a4660',
        cam: (t) => {
          const p = this.mapAt(-150, 35);
          return { pos: move(t, W.start, W.family, V(p.x - 1.0, p.y - 0.3, 3.4), V(p.x + 0.4, p.y, 2.6), easeInOutCubic), tgt: V(p.x - 0.2, p.y, 0), fov: 44 };
        },
        act: (t, f) => {
          f.show(f.mapCard, f.mapOv);
          const k = easeInOutCubic(remap(t, 0.3, W.family - 0.2));
          f.routes([{ from: PLACES.bangkok, to: PLACES.oregon, k, plane: true }], [{ at: PLACES.oregon, label: 'OREGON', pulse: k > 0.95 ? t - W.family + 0.5 : -1 }]);
        },
      },
      {
        // the family together again: four faces round the table, rain on the window
        id: 'the family reunites',
        fz: -1.5, a: W.family, b: W.smart, bg: '#4a5a6a',
        cam: (t) => ({ pos: move(t, W.family, W.smart, V(xh, 1.35, 1.2), V(xh, 1.32, 0.7)), tgt: V(xh, 1.2, -1.6), fov: 44 }),
        act: (t, f) => {
          f.setToon(f.hDad, K.DAD, f.blink(t) ? 'blink' : 'smile', 1, 1.32);
          f.setToon(f.hMom, K.MOM, f.blink(t, 2) ? 'blink' : 'smile', 1, 1.32);
          f.setToon(f.hJ, K.J9, 'smile', 0.66, 1.02);
          f.setToon(f.hB, K.BRO11, f.blink(t, 1) ? 'blink' : 'smile', 0.7, 1.06);
        },
        grade: (t) => ({ warm: 0.12, flash: 0.25 * (1 - smoothstep(W.family, W.family + 0.3, t)) }),
      },
      {
        // smart, and fast: the kid, smug
        id: 'smart and fast',
        fz: -1.4, a: W.smart, b: W.skip, bg: '#d8c8a0',
        cam: (t) => whip({ pos: move(t, W.smart, W.skip, V(xs - 1.6, 1.1, -0.2), V(xs - 1.6, 1.08, -0.45)), tgt: V(xs - 1.6, 1.0, -1.4), fov: 40 }, t, W.smart, 1),
        act: (t, f) => f.setToon(f.sJ, K.J9, t > at('fast') ? 'smug' : f.blink(t) ? 'blink' : 'smile', 0.68, 1.05, 2),
      },
      {
        // skip two grades: the board, crossed out
        id: 'the chalkboard: skip',
        a: W.skip, b: W.tennis, bg: '#d8c8a0',
        cam: (t) => shake({ pos: move(t, W.skip, W.tennis, V(xs + 0.2, 1.8, 0.4), V(xs + 0.2, 1.8, -0.2)), tgt: V(xs + 0.2, 1.75, -3.6), fov: 44 }, t, W.skip + 0.1, 0.04),
      },
      {
        // table tennis: the rally, the ball coming at the lens
        id: 'table tennis',
        fz: -2.4, a: W.tennis, b: W.job, bg: '#2a3a5a',
        cam: (t) => ({ pos: move(t, W.tennis, W.job, V(xp + 0.9, 1.25, 1.0), V(xp + 0.3, 1.15, 0.4)), tgt: V(xp, 0.85, -2.2), fov: 44 }),
        act: (t, f) => {
          const ph = (t - W.tennis) / 0.9; // one return every 0.9 s
          const k = ph % 1;
          const sw = Math.sin(Math.min(1, k * 3) * Math.PI); // a swing at the start of each return
          f.player.place(xp + 0.25, 0, -2.4);
          f.player.pose({ expr: 'stern', armL: [0.3, 0.3, 0], armR: [lerp(0.4, 1.3, sw), lerp(0.6, 0.1, sw), 0.2], legL: [0.25, -0.2], legR: [-0.1, 0.2], handR: 'grip', handL: 'open', lean: 0.15, bob: -0.04 });
          f.player.root.updateMatrixWorld(true);
          const hand = f.player.handWorld(1);
          f.show(f.pad, f.ball);
          f.pad.position.set(hand.x, hand.y + 0.08, hand.z + 0.02);
          f.pad.rotation.z = lerp(0.3, -0.6, sw);
          // the ball: out from the paddle toward us, a bounce on our half, back again
          const out = Math.floor(ph) % 2 === 0;
          const u = out ? k : 1 - k;
          f.ball.position.set(lerp(hand.x, xp - 0.1, u), 0.95 + 0.25 * Math.abs(Math.sin(u * Math.PI * 1.6)) - 0.1 * u, lerp(-2.3, -0.6, u));
        },
        grade: () => ({ exposure: 1.0, sat: 1.1 }),
      },
      {
        // fifteen: the first job, a diner; the boy in white at the counter
        id: 'fifteen: a diner job',
        fz: -1.3, a: W.job, b: W.washing, bg: '#d9b98a',
        cam: (t) => ({ pos: move(t, W.job, W.washing, V(xr + 1.3, 1.45, 1.0), V(xr + 1.6, 1.42, 0.4)), tgt: V(xr + 1.7, 1.3, -1.3), fov: 42 }),
        act: (t, f) => {
          f.setToon(f.waiter, K.J15, t > W.dennys ? 'smile' : f.blink(t) ? 'blink' : 'neutral', 1, 1.42);
        },
      },
      {
        // washing: elbows deep at the sink, steam
        id: 'washing dishes',
        fz: -2.2, a: W.washing, b: W.busing, bg: '#6a6e74',
        cam: (t) => whip({ pos: move(t, W.washing, W.busing, V(xk - 0.6, 1.3, 0.6), V(xk - 0.5, 1.25, 0.2)), tgt: V(xk - 0.4, 1.0, -2.2), fov: 42 }, t, W.washing, -1),
        act: (t, f) => {
          const s = Math.sin(t * 11);
          f.washer.place(xk - 0.4, 0, -2.25);
          f.washer.pose({ expr: 'worried', armL: [0.45 + 0.08 * s, 0.9 + 0.2 * s, 0.1], armR: [-0.45 - 0.08 * s, -0.9 - 0.2 * s, 0], legL: [0.06, 0], legR: [0.06, 0], handL: 'grip', handR: 'grip', lean: 0.2 });
          f.show(f.steam);
          f.steam.position.y = 1.3 + 0.05 * Math.sin(t * 2);
        },
        grade: () => ({ sat: 0.95, exposure: 0.85 }),
      },
      {
        // busing: the aisle, a tub of dishes, coming at us
        id: 'busing tables',
        fz: (t) => lerp(-3.3, -2.0, remap(t, W.busing, W.waiting)), a: W.busing, b: W.waiting, bg: '#d9b98a',
        cam: (t) => whip({ pos: V(xr + 1.4, 1.2, 0.6), tgt: V(xr + 1.7, 0.9, -2.5), fov: 42 }, t, W.busing, 1),
        act: (t, f) => f.bus(t, -3.3, -2.0, W.busing, W.waiting),
      },
      {
        // waiting on customers: notepad up, a smile at the booth
        id: 'waiting on customers',
        fz: -1.3, a: W.waiting, b: W.hot, bg: '#d9b98a',
        cam: (t) => whip({ pos: move(t, W.waiting, W.hot, V(xr + 0.9, 1.5, 0.6), V(xr + 1.1, 1.48, 0.3)), tgt: V(xr + 1.6, 1.3, -1.3), fov: 42 }, t, W.waiting, -1),
        act: (t, f) => {
          f.setToon(f.waiter, K.J15, f.talk(t, 'smile'), 1, 1.42);
          f.show(f.pad2);
          f.pad2.position.set(xr + 1.95, 1.0 + 0.01 * Math.sin(t * 9), -1.25);
        },
        grade: () => ({ exposure: 0.95, warm: 0.1 }),
      },
      {
        // hot, chaos: the rush; tickets fly, the lamps glow, the camera can't hold still
        id: 'the rush: hot, chaos',
        a: W.hot, b: W.teaches, bg: '#5a5e64',
        cam: (t) => shake({ pos: move(t, W.hot, W.teaches, V(xk + 0.5, 1.4, 1.4), V(xk - 0.3, 1.3, 0.9)), tgt: V(xk, 1.2, -3), fov: 48, roll: 0.06 * Math.sin(t * 2) }, t, W.chaos, 0.12, 1.5),
        act: (t, f) => {
          f.show(f.fire);
          f.fire.scale.setScalar(1 + 0.15 * Math.sin(t * 13));
          f.tickets.forEach((m: THREE.Mesh, i: number) => {
            const u = ((t - W.hot) * 0.9 + i * 0.13) % 1;
            m.visible = t > W.hot + i * 0.12;
            m.position.set(xk - 1.6 + u * 3.2 + 0.2 * Math.sin(i * 4), 2.2 - u * 1.6 + 0.3 * Math.sin(i * 7.1), -1.6 + 0.15 * (i % 3));
            m.rotation.set(0.3 * Math.sin(t * 3 + i), 0.5 * Math.sin(t * 2 + i), t * 3 + i);
          });
        },
        grade: (t) => ({ warm: 0.25, sat: 1.2, exposure: 0.82, flash: t > W.chaos ? 0.25 * Math.exp(-(t - W.chaos) * 6) : 0 }),
      },
      {
        // the lesson: in the middle of it all, he stays calm; the fire flares behind him
        id: 'stay calm while it burns',
        fz: -1.4, a: W.teaches, b: W.remember, bg: '#5a5e64',
        cam: (t) => ({ pos: move(t, W.teaches, W.remember, V(xk, 1.32, 0.6), V(xk, 1.3, -0.15)), tgt: V(xk, 1.25, -1.4), fov: 40 }),
        act: (t, f) => {
          f.setToon(f.kJ, K.J15, f.blink(t) ? 'blink' : t > W.calm ? 'smile' : 'neutral', 1, 1.3, 2);
          f.show(f.fire);
          f.fire.scale.setScalar((t > W.fire ? 1.4 : 1) + 0.12 * Math.sin(t * 11));
          f.tickets.forEach((m: THREE.Mesh, i: number) => {
            const u = ((t - W.teaches) * 0.12 + i * 0.125) % 1; // drifting slowly now
            m.visible = true;
            m.position.set(xk - 1.4 + (i % 4) * 0.95, 2.4 - u * 2.2, -2.2 - 0.1 * (i % 2));
            m.rotation.set(0, 0, t * 0.4 + i);
          });
        },
        grade: (t) => ({ warm: 0.15, sat: 1.05, exposure: 0.88, flash: t > W.fire ? 0.2 * Math.exp(-(t - W.fire) * 5) : 0 }),
      },
      {
        // "Remember that.": close on the eyes
        id: 'remember that',
        fz: -1.4, a: W.remember, b: W.study, bg: '#5a5e64',
        cam: (t) => ({ pos: move(t, W.remember, W.study, V(xk, 1.32, -0.45), V(xk, 1.32, -0.7)), tgt: V(xk, 1.3, -1.4), fov: 36 }),
        act: (t, f) => {
          f.setToon(f.kJ, K.J15, 'stern', 1, 1.3, 2);
          f.show(f.fire);
          f.fire.scale.setScalar(0.8);
        },
        grade: () => ({ warm: 0.1, sat: 0.9, exposure: 0.92 }),
      },
      {
        // Oregon State: electrical engineering, the books and the lamp
        id: 'Oregon State',
        fz: -1.2, a: W.study, b: W.amd, bg: '#141c2e',
        cam: (t) => ({ pos: move(t, W.study, W.amd, V(xl - 3.2, 1.0, 0.6), V(xl - 2.9, 0.95, 0.2)), tgt: V(xl - 3, 0.8, -1.2), fov: 42 }),
      },
      {
        // AMD, then LSI Logic: the camera slides from one die to the next
        id: 'AMD, then LSI Logic',
        fz: -1.5, a: W.amd, b: W.stanford, bg: '#141c2e',
        cam: (t) => {
          const k = easeInOutCubic(remap(t, W.lsi - 0.2, W.lsi + 0.4));
          return { pos: V(xl + 2.4 * k, 1.2, 0.2), tgt: V(xl + 2.4 * k, 1.2, -1.5), fov: 44 };
        },
        act: (t, f) => {
          f.chipA.rotation.z = 0.05 * Math.sin(t);
          f.chipB.rotation.z = -0.05 * Math.sin(t);
        },
        grade: () => ({ sat: 1.1 }),
      },
      {
        // Stanford at night: 2 a.m., the lamp, the books, tired eyes
        id: 'Stanford at night',
        fz: -1.6, a: W.stanford, b: W.y1993, bg: '#1e2234',
        cam: (t) => ({ pos: move(t, W.stanford, W.y1993, V(xd + 0.6, 1.35, 1.2), V(xd + 0.35, 1.32, 0.5)), tgt: V(xd + 0.3, 1.2, -1.6), fov: 42 }),
        act: (t, f) => f.setToon(f.nJ, K.J30, f.blink(t) || (t > W.night && t % 1.6 < 0.3) ? 'blink' : 'worried', 1, 1.3),
        grade: () => ({ exposure: 0.9, warm: 0.1 }),
      },
      {
        // 1993, thirty: turning from the screen to us
        id: '1993: thirty',
        fz: -1.6, a: W.y1993, b: W.spotted, bg: '#1a1424',
        cam: (t) => whip({ pos: move(t, W.y1993, W.spotted, V(xc - 1.0, 1.38, 0.6), V(xc - 0.95, 1.36, 0.2)), tgt: V(xc - 1.0, 1.3, -1.6), fov: 40 }, t, W.y1993, 1),
        act: (t, f) => {
          f.setToon(f.cJ, K.J30, f.blink(t) ? 'blink' : 'smile', 1, 1.35);
          f.game(t, 0);
        },
      },
      {
        // the thing nobody takes seriously: past his shoulder to the glowing screen
        id: 'something nobody takes seriously',
        fz: -2.2, a: W.spotted, b: W.video, bg: '#1a1424',
        cam: (t) => ({ pos: move(t, W.spotted, W.video, V(xc - 1.3, 1.5, 0.4), V(xc - 0.4, 1.4, -0.6)), tgt: V(xc, 1.3, -2.2), fov: 42 }),
        act: (t, f) => {
          f.setToon(f.cJ, K.J30, 'smug', 1, 1.35);
          f.game(t, 0);
        },
      },
      {
        // video games: into the screen
        id: 'video games: the screen',
        fz: -2.21, a: W.video, b: W.cpu, bg: '#1a1424',
        cam: (t) => ({ pos: move(t, W.video, W.cpu, V(xc, 1.32, -1.0), V(xc, 1.32, -1.45)), tgt: V(xc, 1.32, -2.21), fov: 40 }),
        act: (t, f) => f.game(t, 0),
        grade: (t) => ({ sat: 1.25, flash: t > W.games ? 0.15 * Math.exp(-(t - W.games) * 6) : 0 }),
      },
      {
        // the CPU can't keep up: the frame rate chokes, the monitor sweats
        id: 'the CPU chokes',
        fz: -2.21, a: W.cpu, b: W.so, bg: '#1a1424',
        cam: (t) => shake({ pos: move(t, W.cpu, W.so, V(xc, 1.32, -1.2), V(xc, 1.3, -0.9)), tgt: V(xc, 1.3, -2.21), fov: 42 }, t, W.math, 0.06, 3),
        act: (t, f) => {
          f.game(t, smoothstep(W.cpu, W.cpu + 1.2, t));
          f.show(f.sweat);
          f.sweat.position.set(xc + 0.42, 1.72 - ((t * 0.4) % 0.3), -2.15);
        },
        grade: (t) => ({ sat: 1.1, flash: t > W.math ? 0.25 * Math.exp(-(t - W.math) * 6) : 0 }),
      },
      {
        // so you sit down with two engineers: the booth, the three of them
        id: 'the booth: three engineers',
        fz: -1.5, a: W.so, b: W.where, bg: '#d9b98a',
        cam: (t) => {
          const k = t < W.chris ? 0 : t < W.curtis ? -0.8 : 0.8; // to each name as it is said
          const c = { pos: move(t, W.so, W.chris, V(xr, 1.5, 1.6), V(xr, 1.48, 1.2)), tgt: V(xr, 1.35, -1.5), fov: 44 };
          if (k !== 0) {
            const t0 = k < 0 ? W.chris : W.curtis;
            c.pos = V(xr + k * 0.75, 1.48, 0.4);
            c.tgt = V(xr + k, 1.35, -1.5);
            return whip(c, t, t0, k < 0 ? -1 : 1, 0.18);
          }
          return c;
        },
        act: (t, f) => f.founders3(t, t < W.chris),
      },
      {
        // where? a Denny's in San Jose: whip onto the roadside sign
        id: 'where: the sign',
        a: W.where, b: W.same, bg: '#141a3a',
        cam: (t) => whip({ pos: move(t, W.where, W.same, V(xr + 3.21, 5.0, -2.4), V(xr + 3.21, 5.05, -3.1)), tgt: V(xr + 3.21, 5.2, -5.6), fov: 40 }, t, W.where, 1, 0.25),
        grade: (t) => ({ sat: 1.15, flash: 0.3 * (1 - smoothstep(W.where, W.where + 0.2, t)) }),
      },
      {
        // the same kind of booth you used to clean: 1978, the busboy, sepia
        id: 'the booth you used to clean',
        fz: (t) => lerp(-3.3, -2.2, remap(t, W.same, W.no1)), a: W.same, b: W.no1, bg: '#d9b98a',
        cam: (t) => ({ pos: move(t, W.same, W.no1, V(xr + 1.0, 1.25, 1.0), V(xr + 1.3, 1.15, 0.5)), tgt: V(xr + 1.7, 0.9, -2.6), fov: 44 }),
        act: (t, f) => f.bus(t, -3.3, -2.2, W.same, W.no1),
        grade: (t) => ({ ...sepia, flash: t > W.clean + 0.3 ? 0.4 * Math.exp(-(t - W.clean - 0.3) * 8) : 0 }),
      },
      {
        // no plan, no product, no name: pushing in on the three of them
        id: 'no plan, no product, no name',
        fz: -1.45, a: W.no1, b: W.just, bg: '#d9b98a',
        cam: (t) => ({ pos: move(t, W.no1, W.just, V(xr + 0.3, 1.45, 1.3), V(xr + 0.1, 1.42, 0.3)), tgt: V(xr, 1.35, -1.45), fov: 42 }),
        act: (t, f) => {
          f.founders3(t, false);
          f.setToon(f.founders[1], K.J30, t > W.no3 ? 'smug' : 'neutral');
        },
      },
      {
        // forty thousand dollars: down onto the table
        id: 'forty thousand dollars',
        a: W.just, b: W.idea, bg: '#d9b98a',
        cam: (t) => ({ pos: move(t, W.just, W.idea, V(xr, 1.46, 0.2), V(xr, 1.44, -0.1)), tgt: V(xr, 1.32, -1.42), fov: 38 }),
        act: (t, f) => f.founders3(t, false),
      },
      {
        // an idea serious investors think is ridiculous: three suits, laughing
        id: 'the investors laugh',
        fz: -1.65, a: W.idea, b: W.chip, bg: '#2a2a34',
        cam: (t) => shake({ pos: move(t, W.idea, W.chip, V(xi, 1.4, 1.4), V(xi, 1.38, 0.8)), tgt: V(xi, 1.3, -1.65), fov: 44 }, t, W.ridiculous, 0.05, 2),
        act: (t, f) => {
          const who = [T.SEN_A, T.SEN_D, T.SEN_C];
          f.inv.forEach((m: THREE.Mesh, i: number) => {
            const laugh = t > W.ridiculous - 0.3 + i * 0.1;
            f.setToon(m, who[i], laugh ? 'grin' : 'smug', 1, 1.32 + (i === 1 ? 0.05 : 0) + (laugh ? 0.015 * Math.sin(t * 25 + i) : 0));
          });
        },
        grade: () => ({ sat: 0.9, exposure: 0.95 }),
      },
      {
        // a chip built for one job: the die glows in front of the game
        id: 'the chip for games',
        fz: -1.4, a: W.chip, b: W.call, bg: '#1a1424',
        cam: (t) => ({ pos: move(t, W.chip, W.call, V(xc + 0.75, 1.15, -0.4), V(xc + 0.4, 1.2, -0.2)), tgt: V(xc + 0.5, 1.15, -1.6), fov: 40 }),
        act: (t, f) => {
          f.show(f.gChip, f.gGlow);
          f.gChip.rotation.z = 0.15 * Math.sin(t * 0.8);
          f.gGlow.scale.setScalar(1 + (t > W.real ? 0.35 : 0) + 0.06 * Math.sin(t * 5));
          f.game(t, 0);
        },
        grade: (t) => ({ sat: 1.2, flash: t > W.real ? 0.3 * Math.exp(-(t - W.real) * 5) : 0 }),
      },
      {
        // you call it Nvidia: the name, written on the napkin
        id: 'the name on the napkin',
        a: W.call, b: W.three, bg: '#2a1a14',
        cam: (t) => ({ pos: move(t, W.call, W.three, V(xt, 1.0, 0.35), V(xt, 0.85, 0.25)), tgt: V(xt, 0, 0), fov: 44 }),
        act: (t, f) => setMap(f.napkin, C.napkinName(remap(t, W.nvidia - 0.3, W.nvidia + 0.9))),
        grade: (t) => ({ exposure: 0.7, warm: 0.12, flash: t > W.envy ? 0.2 * Math.exp(-(t - W.envy) * 6) : 0 }),
      },
      {
        // three years later: thirty days from death; the calendar tears down, red
        id: 'thirty days from death',
        fz: -0.4, a: W.three, b: W.end, bg: '#1a0a0a',
        cam: (t) => shake({ pos: move(t, W.three, W.end, V(xt + 2.5, 0.42, 1.6), V(xt + 2.5, 0.42, 0.8)), tgt: V(xt + 2.5, 0.5, -0.4), fov: 40 }, t, W.death, 0.05, 2),
        act: (t, f) => {
          const n = Math.round(lerp(90, 30, easeOutCubic(remap(t, W.three + 0.3, W.thirty + 0.2))));
          f.show(f.cal);
          setMap(f.cal, C.daysLeft(n));
        },
        grade: (t) => ({ sat: 0.85, warm: 0.2, exposure: 0.72 - 0.2 * smoothstep(W.death, W.end, t), flash: t > W.death ? 0.35 * Math.exp(-(t - W.death) * 4) : 0 }),
      },
    ];
  }
}
