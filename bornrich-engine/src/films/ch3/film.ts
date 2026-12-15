// Chapter 3, "The First Chip" (1995 to 1999): the NV1 bets on curves, the industry picks triangles, the boxes come
// back, thirty days of cash, the console contract and the honest meeting in Tokyo ("cancel it, but pay us anyway"),
// $5 million, the layoffs (100 to 40), the RIVA 128 tested on an emulator, a million sold, the GeForce 256 and the
// word "GPU". "Or so you think." Built on films/_kit/toonfilm.ts; every time comes from this chapter's words.json.
import * as THREE from 'three';
import { Callout, Word } from '../../types';
import words from './words.json';
import { ToonFilm, Shot, V, X, cues, move, whip, shake, setMap, lerp, remap, easeOutCubic } from '../_kit/toonfilm';
import * as T from '../../art/toon';
import * as C1 from '../../art/ch1';
import * as C2 from '../../art/ch2';
import * as C from '../../art/ch3';
import * as K from '../../art/cast';
import { mapTex, drawRoutes, MapTex } from '../../art/map';
import { liveTex } from '../coldopen/art';
import { easeInOutCubic, smoothstep } from '../../engine/util';

const WORDS = words as Word[];
const { at, endOf } = cues(WORDS, 'ch3');

const W = {
  nv1: 0,
  bet: at('You'),
  quad: at('quadratic'),
  then: at('Then'),
  industry: at('and'),
  triangles: at('triangles'),
  overnight: at('Overnight'),
  stores: at('Stores'),
  y1996: at('By'),
  thirty: at('Thirty'),
  lifeline: at('Your', 1),
  sega: at('Sega'),
  but: at('But'),
  wrong: at('Your', 2),
  know: at('And'),
  most: at('Most'),
  checks: at('cash', 1),
  pray: at('pray'),
  fly: at('You', 1),
  sit: at('You', 2),
  truth: at('truth'),
  our: at('Our'),
  cancel: at('Cancel'),
  please: at('please'),
  finished: at('Or'),
  crazy: at("It's"),
  yes0: at('And', 1),
  yes: at('yes'),
  five: at('Five'),
  shot: at('It'),
  home: at('You', 3),
  layoff: at('You', 4),
  hundred: at('A'),
  forty: at('forty'),
  bet2: at('Then', 1),
  riva: at('The'),
  notime: at("There's"),
  machine: at('So'),
  launch: at('When'),
  almost: at("you're"),
  works: at('It', 1),
  fastest: at("It's", 1),
  sell: at('You', 5),
  lives: at('Nvidia', 1),
  two: at('Two'),
  geforce: at('GeForce'),
  gpu: at('The', 1),
  survived: at("You've"),
  orso: at('Or', 1),
  end: endOf('think') + 1.8,
};
export const DURATION = W.end;

const D = { lab: 0, office: 1, store: 2, table: 3, map: 4, tokyo: 5, ceos: 6, staff: 7, emu: 8, bench: 9, crt: 10, gpu: 11 } as const;
const PLACES = { sanjose: [-121.9, 37.3], tokyo: [139.7, 35.7] } as Record<string, [number, number]>;

export const CALLOUTS: Callout[] = [
  { a: W.nv1 + 1.6, b: W.bet - 0.1, kind: 'box', text: 'NV1', sub: '1995 · YOUR FIRST CHIP', x: 0.24, y: 0.16, color: '#ffd24a' },
  { a: W.quad, b: W.then - 0.1, kind: 'box', text: 'QUADRATIC TEXTURE MAPPING', sub: 'CURVES, NOT TRIANGLES', x: 0.3, y: 0.16, color: '#ffd24a' },
  { a: W.then + 0.6, b: W.industry - 0.1, kind: 'box', text: 'MICROSOFT · DIRECTX', sub: 'THE NEW STANDARD', x: 0.26, y: 0.16 },
  { a: W.triangles, b: W.overnight - 0.1, kind: 'title', text: 'EVERYONE PICKS TRIANGLES', x: 0.5, y: 0.84 },
  { a: W.stores + 0.3, b: W.y1996 - 0.1, kind: 'stat', text: 'RETURNS', sub: 'STORES SEND THE CARDS BACK', x: 0.78, y: 0.17, color: '#ff5a5a' },
  { a: W.y1996, b: W.thirty - 0.1, kind: 'box', text: '1996', sub: 'CASH IN THE BANK', x: 0.22, y: 0.16 },
  { a: W.lifeline + 0.4, b: W.but - 0.1, kind: 'box', text: 'SEGA', sub: 'GRAPHICS CHIP · NEXT CONSOLE', x: 0.24, y: 0.16, color: '#46d8ff' },
  { a: W.wrong + 0.3, b: W.most - 0.1, kind: 'title', text: 'THE WRONG TECH', x: 0.5, y: 0.84 },
  { a: W.most + 0.6, b: W.fly - 0.1, kind: 'box', text: '1. KEEP QUIET', x: 0.2, y: 0.2 },
  { a: W.checks, b: W.fly - 0.1, kind: 'box', text: '2. CASH THE CHECKS', x: 0.2, y: 0.32 },
  { a: W.pray, b: W.fly - 0.1, kind: 'box', text: '3. PRAY', x: 0.2, y: 0.44 },
  { a: W.sit + 0.2, b: W.our - 0.1, kind: 'place', text: 'TOKYO, JAPAN', sub: "1996 · the client's boardroom", x: 0.06, y: 0.84 },
  { a: W.cancel, b: W.please - 0.05, kind: 'title', text: '"CANCEL THE CONTRACT"', x: 0.5, y: 0.16 },
  { a: W.please + 0.1, b: W.crazy - 0.05, kind: 'title', text: '"...BUT PAY US ANYWAY"', x: 0.5, y: 0.16 },
  { a: W.five, b: W.shot - 0.1, kind: 'stat', text: '$#', sub: 'PAID FOR A CANCELLED CHIP', count: [1, 5000000], x: 0.76, y: 0.82, color: '#46ff8a' },
  { a: W.shot + 0.6, b: W.home - 0.1, kind: 'title', text: 'ONE MORE SHOT', x: 0.5, y: 0.84 },
  { a: W.hundred, b: W.bet2 - 0.1, kind: 'stat', text: '#', sub: 'EMPLOYEES', count: [100, 40], x: 0.82, y: 0.17, color: '#ff5a5a' },
  { a: W.riva, b: W.notime - 0.1, kind: 'title', text: 'RIVA 128', x: 0.5, y: 0.16 },
  { a: W.machine + 0.8, b: W.launch - 0.1, kind: 'box', text: 'EMULATOR', sub: 'TEST THE CHIP IN SOFTWARE', x: 0.26, y: 0.16, color: '#46ff8a' },
  { a: W.launch + 1.8, b: W.works - 0.1, kind: 'box', text: '1997', sub: 'ALMOST OUT OF MONEY. AGAIN.', x: 0.26, y: 0.16, color: '#ff8a5a' },
  { a: W.sell + 0.2, b: W.lives - 0.1, kind: 'stat', text: '#', sub: 'SOLD IN 4 MONTHS', count: [1, 1000000], x: 0.5, y: 0.8, color: '#46ff8a' },
  { a: W.lives, b: W.two - 0.1, kind: 'title', text: 'NVIDIA LIVES', x: 0.5, y: 0.16 },
  { a: W.geforce, b: W.gpu - 0.1, kind: 'box', text: 'GEFORCE 256', sub: '1999', x: 0.24, y: 0.16, color: '#46ff8a' },
];

export class Ch3 extends ToonFilm {
  [k: string]: any;
  // assigned in build(), which the base constructor calls before subclass fields would initialise: declare only
  declare pac: MapTex;
  declare mapCard: THREE.Mesh;
  declare mapOv: THREE.Mesh;
  declare ov: ReturnType<typeof liveTex>;
  declare scr: ReturnType<typeof liveTex>;
  declare bench: ReturnType<typeof liveTex>;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Ch3(canvas, o);
  }

  build() {
    this.ov = liveTex(2048, 1024);
    this.scr = liveTex(720, 540);
    this.bench = liveTex(1280, 720);
    // ---- the lab: the NV1, curves against triangles, the new standard
    {
      const x = X(D.lab);
      this.card(null, 14, 8, x, -2, -4, { color: '#141c2e' });
      this.card(T.glowTex('#4a8aff'), 6, 6, x, 1.2, -3.8, { center: true, additive: true });
      this.nv1 = this.card(C2.chipDie('NV1', '#8a6a2a'), 1, 1, x, 1.2, -1.5, { center: true });
      this.quad = this.card(C.quadPatch(), 1.3, 1.3, x - 2.2, 1.2, -1.5, { center: true });
      this.tri = this.card(C.triMesh(), 1.3, 1.3, x + 2.2, 1.2, -1.5, { center: true });
      this.std = this.extra(this.card(C.standardCard('DirectX'), 1.2, 0.72, x + 2.2, 1.2, -1.2, { center: true }));
    }
    // ---- the office at night: the man at the desk
    {
      const x = X(D.office);
      this.card(C2.nightDeskBG(), 9, 5.06, x, -0.9, -4.2);
      this.card(T.glowTex('#ffcf80'), 2.5, 2.5, x - 0.6, 1.4, -2, { center: true, additive: true });
      this.oJ = this.toonCard(x - 0.3, 1.3, -1.6);
      this.card(C2.books(), 1.1, 0.61, x + 0.5, 0.75, -1.2);
      this.card(C1.woodTable('#4a3424'), 3.4, 0.9, x, -0.05, -1.0);
    }
    // ---- the store shelf: boxes
    {
      const x = X(D.store);
      this.card(null, 14, 8, x, -2, -4, { color: '#c8ccd4' });
      this.floor(null, 14, 10, x, 0, -2, { color: '#8a8e96' });
      this.shelf = this.card(null, 5, 0.06, x, 0.82, -1.95, { color: '#5a5e66' });
      this.boxes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => this.extra(this.card(C.cardBox('NV1'), 0.42, 0.49, x, 0, -2, { center: false })));
    }
    // ---- the dark table: the calendar, the contract
    {
      const x = X(D.table);
      this.floor(null, 8, 6, x, 0, 0, { color: '#2a1a14' });
      this.cal = this.extra(this.card(C2.daysLeft(90), 0.7, 0.82, x + 2.5, 0.0, -0.4));
      this.deal = this.extra(this.floor(C.contract('open'), 0.64, 0.8, x, 0.01, 0));
    }
    // ---- the map: San Jose to Tokyo
    {
      const x = X(D.map);
      this.pac = mapTex({ key: 'pacific', lon0: 70, lon1: 300, lat0: -14, lat1: 60, w: 4096, hi: { 'United States of America': '#e8c45a', Japan: '#ef8a4a' },
        labels: [{ text: 'AMERICA', lon: -100, lat: 40, size: 1.5 }, { text: 'JAPAN', lon: 140, lat: 41, size: 0.9 }, { text: 'PACIFIC OCEAN', lon: -170, lat: 28, size: 0.9, col: '#9ad0e0' }] });
      const h = 8 / this.pac.aspect;
      this.mapCard = this.card(this.pac.tex, 8, h, x, 0, 0, { center: true });
      this.mapOv = this.card(this.ov.t, 8, h, x, 0, 0.01, { center: true });
      (this.mapOv.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = 2; // no depth
    }
    // ---- the Tokyo boardroom: three executives across the table, him with his back to us; his own seat to one side
    {
      const x = X(D.tokyo);
      this.card(C.tokyoRoomBG(), 9, 5.06, x, -0.9, -4.2);
      this.execs = [-0.85, 0, 0.85].map((dx) => this.toonCard(x + dx, 1.32, -1.8));
      this.card(C1.woodTable('#3a2a1e'), 3.6, 0.9, x, -0.05, -1.3);
      this.tDeal = this.extra(this.floor(C.contract('open'), 0.32, 0.4, x, 0.86, -1.0));
      this.backJ = this.toonCard(x + 0.55, 1.3, -0.3);
      // the reverse angle: his face, against the paper screens (left of the room)
      this.faceJ = this.toonCard(x - 3.0, 1.3, -1.6);
    }
    // ---- the other CEOs: three suits
    {
      const x = X(D.ceos);
      this.card(null, 14, 8, x, -2, -4, { color: '#2a2a34' });
      this.card(T.glowTex('#ffe0b0'), 4, 4, x, 1.8, -3.5, { center: true, additive: true });
      this.ceos = [-0.85, 0, 0.85].map((dx, i) => this.toonCard(x + dx, 1.32 + (i === 1 ? 0.05 : 0), i === 1 ? -1.7 : -1.6));
      this.card(C1.woodTable('#2a1a14'), 3.6, 0.9, x, -0.05, -1.0);
    }
    // ---- the staff wall
    {
      const x = X(D.staff);
      this.card(null, 14, 8, x, -2, -4, { color: '#0c0e16' });
      this.staff = this.card(C.staffGrid(100), 2.8, 2.0, x, 1.2, -1.5, { center: true });
    }
    // ---- the emulator room: the cabinet, the RIVA 128 die, the one more shot
    {
      const x = X(D.emu);
      this.card(null, 14, 8, x, -2, -4, { color: '#10161c' });
      this.card(T.glowTex('#46ff8a'), 5, 5, x + 1.4, 1.3, -3.4, { center: true, additive: true });
      this.floor(null, 12, 8, x, 0, -1.5, { color: '#24282e' });
      this.emu = this.card(C.emulator(0), 1.1, 1.59, x + 1.4, 0, -2.4);
      this.riva = this.card(C2.chipDie('RIVA 128', '#2a8a4a'), 0.9, 0.9, x - 0.6, 1.2, -1.6, { center: true });
      this.rGlow = this.extra(this.card(T.glowTex('#46ff8a'), 2.2, 2.2, x - 0.6, 1.2, -1.65, { center: true, additive: true }));
    }
    // ---- the benchmark screen
    {
      const x = X(D.bench);
      this.card(null, 14, 8, x, -2, -4, { color: '#0c0e16' });
      this.benchCard = this.card(this.bench.t, 3.2, 1.8, x, 1.2, -1.5, { center: true });
      (this.benchCard.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1;
    }
    // ---- the CRT: the game runs smooth now
    {
      const x = X(D.crt);
      this.card(null, 14, 8, x, -2, -4, { color: '#1a1424' });
      this.card(T.glowTex('#8a5aff'), 5, 5, x, 1.2, -2.6, { center: true, additive: true });
      this.screen = this.card(this.scr.t, 0.74, 0.555, x, 1.32, -2.21, { center: true });
      (this.screen.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1;
      this.card(C2.crt(), 1.0, 0.86, x, 0.73, -2.2);
      this.card(C1.woodTable('#3a2a20'), 3.4, 0.8, x, 0, -1.9);
    }
    // ---- the GeForce and the word
    {
      const x = X(D.gpu);
      this.card(null, 14, 8, x, -2, -4, { color: '#06100a' });
      this.card(T.glowTex('#46ff8a'), 6, 6, x, 1.2, -3, { center: true, additive: true });
      this.gf = this.card(C2.chipDie('GEFORCE 256', '#1e7a3e'), 1.1, 1.1, x, 1.2, -1.5, { center: true });
      this.word = this.extra(this.card(C.gpuWord(), 2.4, 1.05, x, 1.2, -1.2, { center: true }));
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
  game(t: number) {
    if (!this.redraw) return;
    C2.drawGame(this.scr.c, 720, 540, t, 0);
    this.scr.t.needsUpdate = true;
  }
  /** Boxes on the shelf: n of them, stamped from index `stamped` on, each sliding off after it is stamped. */
  shelfBoxes(t: number, name: string, n: number, stampAt: (i: number) => number) {
    const x = X(D.store);
    this.boxes.forEach((m: THREE.Mesh, i: number) => {
      if (i >= n) return;
      const row = Math.floor(i / 6), col = i % 6;
      const ts = stampAt(i);
      const stamped = t > ts;
      setMap(m, C.cardBox(name, stamped));
      const off = easeOutCubic(remap(t, ts + 0.35, ts + 0.8));
      m.visible = true;
      m.position.set(x - 1.25 + col * 0.5, row ? 0.88 : 0, -2 - off * 1.5);
      m.rotation.set(0, off * 0.6, 0);
    });
  }
  labReset() {
    (this.quad.material as THREE.MeshBasicMaterial).color.setScalar(1);
    this.tri.scale.setScalar(1);
  }
  execsAt(t: number, e: (i: number) => T.Expr) {
    [K.EXEC_A, K.EXEC_C, K.EXEC_B].forEach((who, i) => this.setToon(this.execs[i], who, this.blink(t, i) && e(i) === 'neutral' ? 'blink' : e(i), 1, 1.32));
  }

  shots(): Shot<this>[] {
    const xl = X(D.lab), xo = X(D.office), xs = X(D.store), xt = X(D.table), xk = X(D.tokyo), xc = X(D.ceos);
    const xf = X(D.staff), xe = X(D.emu), xb = X(D.bench), xr = X(D.crt), xg = X(D.gpu);
    const office = (e: (t: number) => T.Expr) => (t: number, f: this) => f.setToon(f.oJ, K.J30, e(t), 1, 1.3);
    return [
      {
        // your first chip: the NV1 die, pushing in
        id: 'the NV1',
        fz: -1.5, a: W.nv1, b: W.bet, bg: '#141c2e',
        cam: (t) => ({ pos: move(t, W.nv1, W.bet, V(xl, 1.2, 1.4), V(xl, 1.2, 0.2)), tgt: V(xl, 1.2, -1.5), fov: 40 }),
        act: (t, f) => {
          f.labReset();
          f.nv1.rotation.z = 0.08 * Math.sin(t);
        },
        grade: (t) => ({ flash: 0.4 * (1 - smoothstep(0, 0.4, t)) }),
      },
      {
        // the bet: curves (quadratic texture mapping)
        id: 'curves: the bet',
        fz: -1.5, a: W.bet, b: W.then, bg: '#141c2e',
        cam: (t) => whip({ pos: move(t, W.bet, W.then, V(xl - 2.6, 1.3, 0.4), V(xl - 2.1, 1.2, 0.1)), tgt: V(xl - 2.2, 1.2, -1.5), fov: 42 }, t, W.bet, -1),
        act: (t, f) => {
          f.labReset();
          f.quad.rotation.y = 0.15 * Math.sin(t * 0.8);
        },
      },
      {
        // then the new standard pops up over the triangles
        id: 'the new standard',
        fz: -1.2, a: W.then, b: W.industry, bg: '#141c2e',
        cam: (t) => whip({ pos: move(t, W.then, W.industry, V(xl + 2.2, 1.25, 0.6), V(xl + 2.2, 1.22, 0.3)), tgt: V(xl + 2.2, 1.2, -1.3), fov: 42 }, t, W.then, 1),
        act: (t, f) => {
          f.labReset();
          f.pop(f.std, t, at('DirectX') - 0.1, 1);
        },
      },
      {
        // the whole industry goes with triangles: pull back to both; the curves go dark
        id: 'everyone picks triangles',
        fz: -1.5, a: W.industry, b: W.overnight, bg: '#141c2e',
        cam: (t) => ({ pos: move(t, W.industry, W.overnight, V(xl + 1.6, 1.25, 1.2), V(xl, 1.25, 3.2)), tgt: V(xl, 1.2, -1.5), fov: 46 }),
        act: (t, f) => {
          const k = smoothstep(W.triangles, W.triangles + 0.5, t);
          (f.quad.material as THREE.MeshBasicMaterial).color.setScalar(1 - 0.7 * k);
          f.tri.scale.setScalar(1 + 0.15 * k);
        },
      },
      {
        // overnight: his chip is built for a world that doesn't exist
        id: 'overnight: the wrong world',
        fz: -1.6, a: W.overnight, b: W.stores, bg: '#1e2234',
        cam: (t) => shake({ pos: move(t, W.overnight, W.stores, V(xo, 1.32, 0.6), V(xo - 0.15, 1.3, -0.1)), tgt: V(xo - 0.3, 1.25, -1.6), fov: 40 }, t, W.overnight, 0.05, 3),
        act: (t, f) => {
          f.setToon(f.oJ, K.J30, t < W.overnight + 0.8 ? 'shock' : 'worried', 1, 1.3);
        },
        grade: () => ({ exposure: 0.9 }),
      },
      {
        // stores ship the cards back: each box gets stamped RETURNED and slides away
        id: 'the boxes come back',
        fz: -2, a: W.stores, b: W.y1996, bg: '#c8ccd4',
        cam: (t) => ({ pos: move(t, W.stores, W.y1996, V(xs, 0.9, 1.2), V(xs, 0.85, 0.6)), tgt: V(xs, 0.7, -2), fov: 46 }),
        act: (t, f) => f.shelfBoxes(t, 'NV1', 12, (i) => W.stores + 0.3 + ((i * 5) % 12) * 0.13),
        grade: () => ({ sat: 0.85 }),
      },
      {
        // 1996: thirty days of cash; the calendar tears down to 30
        id: '1996: thirty days of cash',
        fz: -0.4, a: W.y1996, b: W.lifeline, bg: '#1a0a0a',
        cam: (t) => shake({ pos: move(t, W.y1996, W.lifeline, V(xt + 2.5, 0.42, 1.6), V(xt + 2.5, 0.42, 0.85)), tgt: V(xt + 2.5, 0.5, -0.4), fov: 40 }, t, W.thirty, 0.05, 2),
        act: (t, f) => {
          f.show(f.cal);
          setMap(f.cal, C2.daysLeft(Math.round(lerp(90, 30, easeOutCubic(remap(t, W.y1996 + 0.3, at('thirty') + 0.2))))));
        },
        grade: (t) => ({ sat: 0.85, warm: 0.2, exposure: 0.74, flash: t > W.thirty ? 0.3 * Math.exp(-(t - W.thirty) * 4) : 0 }),
      },
      {
        // the last lifeline: the console contract
        id: 'the contract',
        a: W.lifeline, b: W.but, bg: '#2a1a14',
        cam: (t) => ({ pos: move(t, W.lifeline, W.but, V(xt, 1.1, 0.4), V(xt, 0.95, 0.3)), tgt: V(xt, 0, 0), fov: 44 }),
        act: (t, f) => {
          f.show(f.deal);
          setMap(f.deal, C.contract('open'));
          f.deal.rotation.z = 0.08;
        },
        grade: () => ({ exposure: 0.8, warm: 0.12 }),
      },
      {
        // but: his technology is wrong, and he knows it
        id: 'the wrong technology',
        fz: -1.6, a: W.but, b: W.most, bg: '#1e2234',
        cam: (t) => ({ pos: move(t, W.but, W.most, V(xo - 0.3, 1.32, 0.3), V(xo - 0.3, 1.3, -0.5)), tgt: V(xo - 0.3, 1.25, -1.6), fov: 38 }),
        act: office((t) => (t > W.know ? 'stern' : 'worried')),
        grade: () => ({ exposure: 0.88, sat: 0.9 }),
      },
      {
        // what most CEOs would do: three suits, smug
        id: 'what most CEOs would do',
        fz: -1.65, a: W.most, b: W.fly, bg: '#2a2a34',
        cam: (t) => ({ pos: move(t, W.most, W.fly, V(xc + 0.6, 1.4, 1.4), V(xc + 0.4, 1.38, 0.8)), tgt: V(xc + 0.3, 1.3, -1.65), fov: 44 }),
        act: (t, f) => {
          const who = [T.SEN_B, T.SEN_E, T.SEN_C];
          f.ceos.forEach((m: THREE.Mesh, i: number) => f.setToon(m, who[i], t > W.pray && i === 1 ? 'blink' : t > W.checks ? 'smile' : 'smug', 1, 1.32 + (i === 1 ? 0.05 : 0)));
        },
        grade: () => ({ sat: 0.85, exposure: 0.92 }),
      },
      {
        // he flies to Japan instead
        id: 'map: to Tokyo',
        a: W.fly, b: W.sit, bg: '#1a4660',
        cam: (t) => {
          const p = this.mapAt(-170, 38);
          return { pos: move(t, W.fly, W.sit, V(p.x + 0.8, p.y - 0.3, 3.2), V(p.x - 0.4, p.y, 2.6), easeInOutCubic), tgt: V(p.x, p.y, 0), fov: 44 };
        },
        act: (t, f) => {
          f.show(f.mapCard, f.mapOv);
          const k = easeInOutCubic(remap(t, W.fly + 0.2, W.sit - 0.2));
          f.routes([{ from: PLACES.sanjose, to: PLACES.tokyo, k, plane: true }], [{ at: PLACES.tokyo, label: 'TOKYO', pulse: k > 0.95 ? t - W.sit + 0.6 : -1 }]);
        },
      },
      {
        // the boardroom: over his shoulder to the three executives
        id: 'the Tokyo boardroom',
        fz: -1.8, a: W.sit, b: W.our, bg: '#d8ccb0',
        cam: (t) => ({ pos: move(t, W.sit, W.our, V(xk + 0.9, 1.45, 1.1), V(xk + 0.75, 1.42, 0.7)), tgt: V(xk, 1.3, -1.8), fov: 44 }),
        act: (t, f) => {
          f.execsAt(t, () => 'neutral');
          f.setToon(f.backJ, K.J30, 'back', 1, 1.3);
          f.show(f.tDeal);
        },
        grade: () => ({ warm: 0.08 }),
      },
      {
        // "Our technology is the wrong one.": his face, straight on
        id: 'the truth',
        fz: -1.6, a: W.our, b: W.cancel, bg: '#d8ccb0',
        cam: (t) => ({ pos: move(t, W.our, W.cancel, V(xk - 3.0, 1.32, 0.0), V(xk - 3.0, 1.31, -0.3)), tgt: V(xk - 3.0, 1.25, -1.6), fov: 38 }),
        act: (t, f) => f.setToon(f.faceJ, K.J30, f.talk(t, 'stern'), 1, 1.3, 2),
      },
      {
        // "Cancel the contract": the contract crossed out on the table
        id: 'cancel the contract',
        a: W.cancel, b: W.please, bg: '#2a1a14',
        cam: (t) => shake({ pos: move(t, W.cancel, W.please, V(xt, 1.05, 0.35), V(xt, 0.9, 0.3)), tgt: V(xt, 0, 0), fov: 44 }, t, at('contract', 1), 0.04, 4),
        act: (t, f) => {
          f.show(f.deal);
          setMap(f.deal, C.contract(t > at('contract', 1) ? 'void' : 'open'));
          f.deal.rotation.z = 0.08;
        },
        grade: () => ({ exposure: 0.8, warm: 0.12 }),
      },
      {
        // "...but please pay us anyway. Or we're finished."
        id: 'pay us anyway',
        fz: -1.6, a: W.please, b: W.crazy, bg: '#d8ccb0',
        cam: (t) => ({ pos: move(t, W.please, W.crazy, V(xk - 3.0, 1.32, -0.4), V(xk - 3.0, 1.32, -0.65)), tgt: V(xk - 3.0, 1.27, -1.6), fov: 36 }),
        act: (t, f) => f.setToon(f.faceJ, K.J30, t > W.finished ? f.talk(t, 'worried') : f.talk(t, 'smile'), 1, 1.3, 2),
      },
      {
        // the craziest request of your life: the executives, frozen
        id: 'the craziest request',
        fz: -1.8, a: W.crazy, b: W.yes0, bg: '#d8ccb0',
        cam: (t) => ({ pos: move(t, W.crazy, W.yes0, V(xk, 1.4, 0.9), V(xk, 1.36, 0.2)), tgt: V(xk, 1.3, -1.8), fov: 42 }),
        act: (t, f) => {
          f.execsAt(t, (i) => (i === 1 ? 'shock' : 'stern'));
          f.backJ.visible = false;
        },
        grade: () => ({ sat: 0.9 }),
      },
      {
        // and they say yes
        id: 'they say yes',
        fz: -1.8, a: W.yes0, b: W.five, bg: '#d8ccb0',
        cam: (t) => ({ pos: move(t, W.yes0, W.five, V(xk, 1.36, 0.2), V(xk, 1.35, 0.0)), tgt: V(xk, 1.32, -1.8), fov: 42 }),
        act: (t, f) => f.execsAt(t, (i) => (t > W.yes - 0.1 ? 'smile' : i === 1 ? 'shock' : 'stern')),
        grade: (t) => ({ warm: 0.1, flash: t > W.yes ? 0.25 * Math.exp(-(t - W.yes) * 6) : 0 }),
      },
      {
        // five million dollars: PAID slams onto the contract
        id: 'five million: paid',
        a: W.five, b: W.shot, bg: '#2a1a14',
        cam: (t) => shake({ pos: move(t, W.five, W.shot, V(xt, 0.95, 0.3), V(xt, 0.85, 0.25)), tgt: V(xt, 0, 0), fov: 44 }, t, W.five + 0.1, 0.06, 4),
        act: (t, f) => {
          f.show(f.deal);
          setMap(f.deal, C.contract(t > W.five + 0.1 ? 'paid' : 'void'));
          f.deal.rotation.z = 0.08;
        },
        grade: (t) => ({ exposure: 0.8, warm: 0.1, flash: t > W.five + 0.1 ? 0.3 * Math.exp(-(t - W.five - 0.1) * 6) : 0 }),
      },
      {
        // one more shot: a single die in the dark
        id: 'one more shot',
        fz: -1.6, a: W.shot, b: W.home, bg: '#10161c',
        cam: (t) => ({ pos: move(t, W.shot, W.home, V(xe - 0.6, 1.2, 0.6), V(xe - 0.6, 1.2, -0.3)), tgt: V(xe - 0.6, 1.2, -1.6), fov: 40 }),
        act: (t, f) => {
          setMap(f.riva, C2.chipDie('?', '#2a6a4a'));
          f.show(f.rGlow);
          f.rGlow.scale.setScalar(0.7 + 0.05 * Math.sin(t * 4));
        },
        grade: () => ({ exposure: 0.85 }),
      },
      {
        // home, and the hardest thing: the desk at night
        id: 'the hardest thing',
        fz: -1.6, a: W.home, b: W.layoff, bg: '#1e2234',
        cam: (t) => ({ pos: move(t, W.home, W.layoff, V(xo + 0.3, 1.35, 1.0), V(xo, 1.32, 0.3)), tgt: V(xo - 0.2, 1.22, -1.6), fov: 42 }),
        act: office((t) => (t > at('hardest') ? 'sad' : 'worried')),
        grade: () => ({ exposure: 0.82, sat: 0.8 }),
      },
      {
        // more than half the company: a hundred lights go down to forty
        id: 'the layoffs: 100 to 40',
        a: W.layoff, b: W.bet2, bg: '#0c0e16',
        cam: (t) => ({ pos: move(t, W.layoff, W.bet2, V(xf, 1.2, 1.6), V(xf, 1.2, 0.9)), tgt: V(xf, 1.2, -1.5), fov: 44 }),
        act: (t, f) => setMap(f.staff, C.staffGrid(Math.round(lerp(100, 40, easeInOutCubic(remap(t, W.hundred + 0.3, W.forty + 0.3)))))),
        grade: () => ({ sat: 0.9 }),
      },
      {
        // everything on one chip: the RIVA 128
        id: 'the RIVA 128',
        fz: -1.6, a: W.bet2, b: W.notime, bg: '#10161c',
        cam: (t) => ({ pos: move(t, W.bet2, W.notime, V(xe - 0.6, 1.2, -0.3), V(xe - 0.5, 1.22, 0.6)), tgt: V(xe - 0.6, 1.2, -1.6), fov: 40 }),
        act: (t, f) => {
          setMap(f.riva, t > W.riva ? C2.chipDie('RIVA 128', '#2a8a4a') : C2.chipDie('?', '#2a6a4a'));
          f.show(f.rGlow);
          f.rGlow.scale.setScalar((t > W.riva ? 1.1 : 0.7) + 0.05 * Math.sin(t * 4));
        },
        grade: (t) => ({ flash: t > W.riva ? 0.35 * Math.exp(-(t - W.riva) * 5) : 0 }),
      },
      {
        // no time, no money: the cash calendar again, single digits
        id: 'no time, no money',
        fz: -0.4, a: W.notime, b: W.machine, bg: '#1a0a0a',
        cam: (t) => shake({ pos: move(t, W.notime, W.machine, V(xt + 2.5, 0.42, 1.0), V(xt + 2.5, 0.42, 0.8)), tgt: V(xt + 2.5, 0.5, -0.4), fov: 40 }, t, W.notime, 0.04, 2),
        act: (t, f) => {
          f.show(f.cal);
          setMap(f.cal, C2.daysLeft(Math.round(lerp(30, 9, remap(t, W.notime, W.machine)))));
        },
        grade: () => ({ sat: 0.85, warm: 0.2, exposure: 0.72 }),
      },
      {
        // the machine that simulates the chip: the emulator's lights
        id: 'the emulator',
        fz: -2.4, a: W.machine, b: W.launch, bg: '#10161c',
        cam: (t) => ({ pos: move(t, W.machine, W.launch, V(xe + 0.2, 1.1, 0.8), V(xe + 1.0, 1.0, 0.0)), tgt: V(xe + 1.2, 0.85, -2.4), fov: 44 }),
        act: (t, f) => {
          setMap(f.emu, C.emulator(t));
          setMap(f.riva, C2.chipDie('RIVA 128', '#2a8a4a'));
        },
      },
      {
        // 1997, the launch: new boxes on the shelf
        id: 'the launch, 1997',
        fz: -2, a: W.launch, b: W.works, bg: '#c8ccd4',
        cam: (t) => ({ pos: move(t, W.launch, W.works, V(xs - 0.5, 0.9, 1.0), V(xs + 0.3, 0.85, 0.7)), tgt: V(xs, 0.7, -2), fov: 46 }),
        act: (t, f) => f.shelfBoxes(t, 'RIVA 128', 12, () => 1e9),
      },
      {
        // it works: the game runs smooth
        id: 'it works',
        fz: -2.21, a: W.works, b: W.fastest, bg: '#1a1424',
        cam: (t) => ({ pos: move(t, W.works, W.fastest, V(xr, 1.32, -0.9), V(xr, 1.32, -1.3)), tgt: V(xr, 1.32, -2.21), fov: 40 }),
        act: (t, f) => f.game(t),
        grade: (t) => ({ sat: 1.2, flash: t > at('works') ? 0.3 * Math.exp(-(t - at('works')) * 6) : 0 }),
      },
      {
        // one of the fastest on the market: the bars race
        id: 'the benchmark',
        a: W.fastest, b: W.sell, bg: '#0c0e16',
        cam: (t) => ({ pos: move(t, W.fastest, W.sell, V(xb, 1.2, 1.4), V(xb, 1.2, 1.1)), tgt: V(xb, 1.2, -1.5), fov: 44 }),
        act: (t, f) => {
          if (!f.redraw) return;
          C.drawBench(f.bench.c, 1280, 720, easeOutCubic(remap(t, W.fastest + 0.2, W.sell - 0.3)));
          f.bench.t.needsUpdate = true;
        },
      },
      {
        // a million in four months: the shelf fills, again and again
        id: 'a million sold',
        fz: -2, a: W.sell, b: W.lives, bg: '#c8ccd4',
        cam: (t) => ({ pos: move(t, W.sell, W.lives, V(xs, 0.9, 0.6), V(xs, 0.95, 1.4)), tgt: V(xs, 0.7, -2), fov: 46 }),
        act: (t, f) => {
          // boxes pop on, then fly off (sold), in waves
          const n = 12;
          f.boxes.forEach((m: THREE.Mesh, i: number) => {
            const ph = ((t - W.sell) * 1.6 + i * 0.083) % 1;
            const row = Math.floor(i / 6), col = i % 6;
            setMap(m, C.cardBox('RIVA 128'));
            m.visible = i < n;
            m.position.set(xs - 1.25 + col * 0.5, (row ? 0.88 : 0) + (ph > 0.8 ? (ph - 0.8) * 4 : 0), -2 + (ph > 0.8 ? (ph - 0.8) * 5 : 0));
            m.rotation.set(0, 0, ph > 0.8 ? (ph - 0.8) * 2 : 0);
          });
        },
        grade: () => ({ sat: 1.1 }),
      },
      {
        // Nvidia lives: his face, relief
        id: 'Nvidia lives',
        fz: -1.6, a: W.lives, b: W.two, bg: '#1e2234',
        cam: (t) => whip({ pos: move(t, W.lives, W.two, V(xo - 0.3, 1.32, 0.2), V(xo - 0.3, 1.31, -0.2)), tgt: V(xo - 0.3, 1.26, -1.6), fov: 38 }, t, W.lives, 1),
        act: office((t) => (t > W.lives + 0.4 ? 'smile' : 'neutral')),
        grade: (t) => ({ warm: 0.15, flash: t > W.lives + 0.4 ? 0.25 * Math.exp(-(t - W.lives - 0.4) * 5) : 0 }),
      },
      {
        // two years later: the GeForce 256
        id: 'the GeForce 256',
        fz: -1.5, a: W.two, b: W.gpu, bg: '#06100a',
        cam: (t) => ({ pos: move(t, W.two, W.gpu, V(xg + 0.5, 1.4, 1.6), V(xg, 1.2, 0.5)), tgt: V(xg, 1.2, -1.5), fov: 42 }),
        act: (t, f) => {
          f.gf.visible = true;
          f.gf.rotation.z = 0.12 * Math.sin(t * 0.7);
        },
        grade: (t) => ({ sat: 1.15, flash: t > W.geforce ? 0.3 * Math.exp(-(t - W.geforce) * 5) : 0 }),
      },
      {
        // the GPU
        id: 'the GPU',
        fz: -1.2, a: W.gpu, b: W.survived, bg: '#06100a',
        cam: (t) => shake({ pos: move(t, W.gpu, W.survived, V(xg, 1.2, 0.6), V(xg, 1.2, 0.9)), tgt: V(xg, 1.2, -1.2), fov: 42 }, t, at('GPU'), 0.05, 3),
        act: (t, f) => {
          f.gf.visible = t < at('GPU');
          f.pop(f.word, t, at('GPU') - 0.1, 1);
        },
        grade: (t) => ({ sat: 1.2, flash: t > at('GPU') ? 0.45 * Math.exp(-(t - at('GPU')) * 5) : 0 }),
      },
      {
        // the closest call of your career... or so you think: the smile fades, the room goes dark
        id: 'or so you think',
        fz: -1.6, a: W.survived, b: W.end, bg: '#1e2234',
        cam: (t) => ({ pos: move(t, W.survived, W.end, V(xo - 0.3, 1.33, 0.4), V(xo - 0.3, 1.31, -0.6)), tgt: V(xo - 0.3, 1.26, -1.6), fov: 38 }),
        act: office((t) => (t > W.orso + 0.6 ? 'worried' : 'smile')),
        grade: (t) => ({ warm: 0.12 - 0.2 * smoothstep(W.orso, W.end, t), exposure: 0.95 - 0.35 * smoothstep(W.orso, W.end, t), sat: 1 - 0.3 * smoothstep(W.orso, W.end, t) }),
      },
    ];
  }
}
