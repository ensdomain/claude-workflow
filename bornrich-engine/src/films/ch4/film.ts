// Chapter 4, "The Bet Nobody Saw" (2004 to 2024): the leather jacket, CUDA (investors furious, it eats the profits,
// nobody uses it), 2008 and the 80% fall, "cut CUDA" - he doesn't; 2012, Toronto, AlexNet on two gaming cards wins by
// a landslide; every AI lab sees it; ChatGPT and the gold rush; one, three, five trillion; on top of the world, and the
// floor gives way. The look from this chapter on: flat and premium, no glows (see STYLE_LOG / memory).
// Built on films/_kit/toonfilm.ts; every time comes from this chapter's words.json.
import * as THREE from 'three';
import { Callout, Word } from '../../types';
import words from './words.json';
import { ToonFilm, Shot, V, X, cues, move, whip, shake, setMap, lerp, remap, easeOutCubic } from '../_kit/toonfilm';
import * as T from '../../art/toon';
import * as C3 from '../../art/ch3';
import * as C from '../../art/ch4';
import * as K from '../../art/cast';
import { mapTex, drawRoutes, MapTex } from '../../art/map';
import { liveTex } from '../coldopen/art';
import { easeInOutCubic, smoothstep } from '../../engine/util';

const WORDS = words as Word[];
const { at, endOf } = cues(WORDS, 'ch4');

const W = {
  winning: 0,
  uniform: at('And'),
  leather: at('leather'),
  all: at('All'),
  instead: at('Instead'),
  furious: at('furious'),
  you: at('You'),
  cuda: at('CUDA'),
  software: at('software'),
  medicine: at('Medicine'),
  physics: at('Physics'),
  weather: at('Weather'),
  costs: at('It'),
  year: at('Year'),
  nobody: at('And', 1),
  then: at('Then'),
  crisis: at('The'),
  stock: at('Your'),
  everyone: at('Everyone'),
  dont: at('You', 1),
  keep: at('You', 2),
  y2012: at('And', 2),
  toronto: at('In'),
  trains: at('trains'),
  alexnet: at('AlexNet'),
  crushes: at('It', 1),
  notby: at('Not'),
  landslide: at('landslide'),
  suddenly: at('Suddenly'),
  engine: at('The', 1),
  exists: at('exists'),
  own: at('And', 3),
  ten: at('Ten'),
  chat: at('chat'),
  gold: at('gold'),
  microsoft: at('Microsoft'),
  google: at('Google'),
  meta: at('Meta'),
  elon: at('Elon'),
  they: at('They'),
  tens: at('Tens'),
  hundreds: at('Then', 1),
  trillion: at('Nvidia', 1),
  three: at('Then', 2),
  five: at('Then', 3),
  top: at("You're"),
  floor: at('And', 4),
  gives: at('gives'),
  end: endOf('way') + 1.6,
};
export const DURATION = W.end;

const D = { stage: 0, closet: 1, shelf: 2, board: 3, screen: 4, tiles: 5, table: 6, map: 7, lab: 8, chart: 9, queue: 10, roof: 11, floor: 12 } as const;
const LABS: [number, number][] = [[-122.4, 37.8], [-122.3, 47.6], [-74, 40.7], [-79.4, 43.65], [-73.6, 45.5], [-0.13, 51.5], [2.35, 48.85], [8.5, 47.4], [34.8, 32.1],
  [116.4, 39.9], [121.5, 31.2], [127, 37.5], [139.7, 35.7], [77.6, 12.97], [103.8, 1.35], [-71.1, 42.4], [13.4, 52.5], [-97.7, 30.3]];
const TORONTO: [number, number] = [-79.4, 43.65];
const GREEN = '#76b900';

export const CALLOUTS: Callout[] = [
  { a: W.winning + 0.3, b: W.uniform - 0.1, kind: 'box', text: 'THE MID-2000s', sub: 'WINNING', x: 0.22, y: 0.16 },
  { a: W.leather + 0.3, b: W.all - 0.1, kind: 'title', text: 'THE UNIFORM', x: 0.5, y: 0.84 },
  { a: W.all + 0.6, b: W.instead - 0.1, kind: 'box', text: 'THE EASY PATH', sub: 'KEEP SELLING GAMING CHIPS', x: 0.26, y: 0.16 },
  { a: W.instead + 0.9, b: W.you - 0.1, kind: 'box', text: '2006', sub: 'INVESTORS: FURIOUS', x: 0.22, y: 0.16, color: '#e0505a' },
  { a: W.cuda, b: W.medicine - 0.1, kind: 'box', text: 'CUDA', sub: 'GAMING CHIPS → ANY HEAVY MATH', x: 0.26, y: 0.16, color: GREEN },
  { a: W.costs, b: W.nobody - 0.1, kind: 'box', text: 'A FORTUNE', sub: 'YEAR AFTER YEAR', x: 0.8, y: 0.17, color: '#e0505a' },
  { a: W.nobody + 0.2, b: W.then - 0.1, kind: 'title', text: 'ALMOST NOBODY USES IT', x: 0.5, y: 0.84 },
  { a: W.stock + 0.6, b: W.everyone - 0.1, kind: 'stat', text: '−80%', sub: 'THE STOCK', x: 0.8, y: 0.2, color: '#e0505a' },
  { a: W.dont, b: W.keep - 0.05, kind: 'title', text: "YOU DON'T.", x: 0.5, y: 0.84 },
  { a: W.y2012, b: W.toronto - 0.1, kind: 'title', text: '2012', x: 0.5, y: 0.2 },
  { a: W.toronto + 0.2, b: W.trains - 0.1, kind: 'place', text: 'TORONTO, CANADA', sub: 'a small research team', x: 0.06, y: 0.84 },
  { a: W.alexnet, b: W.crushes - 0.1, kind: 'box', text: 'ALEXNET', sub: 'TRAINED ON 2 GAMING CARDS', x: 0.26, y: 0.16, color: GREEN },
  { a: W.landslide, b: W.suddenly - 0.1, kind: 'title', text: 'A LANDSLIDE', x: 0.5, y: 0.84 },
  { a: W.exists - 0.2, b: W.own - 0.1, kind: 'title', text: 'IT ALREADY EXISTS', x: 0.5, y: 0.84 },
  { a: W.chat, b: W.microsoft - 0.1, kind: 'box', text: 'CHATGPT', sub: 'NOV 2022', x: 0.22, y: 0.16 },
  { a: W.gold - 0.1, b: W.microsoft - 0.1, kind: 'title', text: 'THE GOLD RUSH', x: 0.5, y: 0.84 },
  { a: W.tens, b: W.hundreds - 0.05, kind: 'stat', text: '$10s OF BILLIONS', sub: 'FOR YOUR CHIPS', x: 0.5, y: 0.82, color: GREEN },
  { a: W.hundreds, b: W.trillion - 0.1, kind: 'stat', text: '$100s OF BILLIONS', sub: 'FOR YOUR CHIPS', x: 0.5, y: 0.82, color: GREEN },
  { a: W.top + 0.2, b: W.floor - 0.1, kind: 'title', text: 'ON TOP OF THE WORLD', x: 0.5, y: 0.16 },
];

export class Ch4 extends ToonFilm {
  [k: string]: any;
  // assigned in build(), which the base constructor calls before subclass fields would initialise: declare only
  declare maps: Record<'lakes' | 'world', MapTex>;
  declare mapCard: THREE.Mesh;
  declare mapOv: THREE.Mesh;
  declare ov: ReturnType<typeof liveTex>;
  declare scr: ReturnType<typeof liveTex>;
  declare chartTex: ReturnType<typeof liveTex>;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Ch4(canvas, o);
  }

  build() {
    this.ov = liveTex(2048, 1024);
    this.scr = liveTex(960, 540);
    this.chartTex = liveTex(1600, 900);
    // ---- the keynote stage
    {
      const x = X(D.stage);
      this.card(C.stageBG(), 9, 5.06, x, -0.9, -4.2);
      this.floor(null, 12, 8, x, 0, -1.5, { color: '#18181c' });
      this.sJ = this.toonCard(x, 1.32, -1.6);
      const say: [string, boolean, number, number][] = [['CUT CUDA!', false, -1.1, 1.92], ['KILL IT.', true, 1.1, 1.98], ['FOCUS ON GAMES!', true, 1.05, 1.36], ['WHY?!', false, -1.05, 1.3]];
      this.bubbles = say.map(([s, right, dx, y]) => this.extra(this.card(C.bubble(s, right), 0.9, 0.42, x + dx, y, -1.3, { center: true })));
    }
    // ---- the closet: the suit becomes the jacket
    {
      const x = X(D.closet);
      this.card(C.closetBG(), 9, 5.06, x, -0.9, -4.2);
      this.cJ = this.toonCard(x, 1.32, -1.6);
    }
    // ---- the shelf of gaming cards
    {
      const x = X(D.shelf);
      this.card(null, 14, 8, x, -2, -4, { color: '#bfc3cb' });
      this.floor(null, 14, 10, x, 0, -2, { color: '#8a8e96' });
      this.card(null, 5, 0.06, x, 0.82, -1.95, { color: '#5a5e66' });
      for (let i = 0; i < 12; i++) this.card(C3.cardBox('GEFORCE'), 0.42, 0.49, x - 1.25 + (i % 6) * 0.5, i < 6 ? 0 : 0.88, -2);
    }
    // ---- the boardroom: investors
    {
      const x = X(D.board);
      this.card(null, 14, 8, x, -2, -4, { color: '#2a2b33' });
      this.card(null, 14, 0.04, x, 2.4, -3.9, { color: '#3a3c46' });
      this.inv = [-0.85, 0, 0.85].map((dx, i) => this.toonCard(x + dx, 1.32 + (i === 1 ? 0.05 : 0), i === 1 ? -1.7 : -1.6));
      this.card(null, 3.6, 0.9, x, 0, -1.0, { color: '#2a1e18' });
    }
    // ---- the desk screen: code, then the chat window
    {
      const x = X(D.screen);
      this.card(null, 14, 8, x, -2, -4, { color: '#24262e' });
      this.floor(null, 10, 6, x, 0.6, -1, { color: '#3a3430' });
      this.screen = this.card(this.scr.t, 0.96 * 1.6, 0.54 * 1.6, x, 1.43, -1.81, { center: true });
      (this.screen.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1;
      this.card(C.monitor(), 1.1 * 1.6, 0.8 * 1.6, x, 0.6, -1.8);
    }
    // ---- science tiles
    {
      const x = X(D.tiles);
      this.card(null, 14, 8, x, -2, -4, { color: '#22242c' });
      this.sci = (['MEDICINE', 'PHYSICS', 'WEATHER'] as const).map((k, i) => this.extra(this.card(C.scienceTile(k), 0.84, 0.96, x - 1.1 + i * 1.1, 1.2, -1.5, { center: true })));
    }
    // ---- the table: the 2008 newspaper
    {
      const x = X(D.table);
      this.floor(null, 8, 6, x, 0, 0, { color: '#2a2420' });
      this.paper = this.floor(C.newspaper(), 0.72, 0.88, x, 0.01, 0);
    }
    // ---- maps: the Great Lakes (Toronto), the world (the AI labs)
    {
      const x = X(D.map);
      this.maps = {
        lakes: mapTex({ key: 'lakes', lon0: -100, lon1: -60, lat0: 32, lat1: 52, w: 4096, states: true, hi: { Canada: '#d8c49a' },
          labels: [{ text: 'CANADA', lon: -88, lat: 49.5, size: 1.1 }, { text: 'UNITED STATES', lon: -90, lat: 38, size: 1.0, col: '#c8b890' }] }),
        world: mapTex({ key: 'world', lon0: -130, lon1: 150, lat0: -40, lat1: 68, w: 4096, hi: {}, labels: [] }),
      };
      this.mapCard = this.card(this.maps.lakes.tex, 8, 4, x, 0, 0, { center: true });
      this.mapOv = this.card(this.ov.t, 8, 4, x, 0, 0.01, { center: true });
      (this.mapOv.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = 2;
    }
    // ---- the Toronto lab: three researchers, two gaming cards
    {
      const x = X(D.lab);
      this.card(C.labBG(), 9, 5.06, x, -0.9, -4.2);
      this.res = [-0.9, 0, 0.9].map((dx) => this.toonCard(x + dx, 1.3, -1.7));
      this.card(null, 3.8, 0.85, x, 0, -1.1, { color: '#4a4036' });
      this.cards2 = [-0.42, 0.42].map((dx) => this.card(C.gpuCard(), 0.66, 0.23, x + dx, 0.86, -0.95));
    }
    // ---- the chart wall: profits, the stock, the contest, the market cap; the engine chip
    {
      const x = X(D.chart);
      this.card(null, 14, 8, x, -2, -4, { color: '#121318' });
      this.chart = this.card(this.chartTex.t, 3.2, 1.8, x, 1.2, -1.5, { center: true });
      (this.chart.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1;
      this.engine = this.extra(this.card(C.flatChip('GPU', '#2a3a2e'), 1.1, 1.1, x, 1.2, -1.45, { center: true }));
    }
    // ---- the queue: name tiles lining up toward the chip
    {
      const x = X(D.queue);
      this.card(null, 14, 8, x, -2, -4, { color: '#1c1d22' });
      this.floor(null, 14, 10, x, 0, -2, { color: '#26272e' });
      this.qChip = this.card(C.flatChip('YOUR CHIPS', '#2a3a2e'), 0.9, 0.9, x + 1.9, 1.1, -1.8, { center: true });
      const names: [string, string][] = [['MICROSOFT', '#4a7ad8'], ['GOOGLE', '#d8505a'], ['META', '#3a6ae8'], ['ELON MUSK', '#8a8c98'], ['AMAZON', '#d89a3a'], ['ORACLE', '#c84a3a'], ['OPENAI', '#3aa88a'], ['TESLA', '#a8a8b0']];
      this.tiles = names.map(([n, c]) => this.extra(this.card(C.nameTile(n, c), 0.9, 0.3, x, 1, -1.8, { center: true })));
    }
    // ---- the roof: on top of the world
    {
      const x = X(D.roof);
      this.card(C.skylineBG(), 12, 6.75, x, -2.2, -5.5);
      this.floor(null, 10, 6, x, 0, -1.5, { color: '#3a3a44' });
      this.rJ = this.toonCard(x, 1.32, -1.6);
    }
    // ---- the floor, cracking
    {
      const x = X(D.floor);
      this.crack = this.floor(C.crackedFloor(0), 3.2, 2, x, 0, 0);
    }
  }

  live(fn: (c: CanvasRenderingContext2D, w: number, h: number) => void, which: 'scr' | 'chartTex' = 'scr') {
    if (!this.redraw) return;
    const L = this[which];
    fn(L.c, L.cv.width, L.cv.height);
    L.t.needsUpdate = true;
  }
  useMap(key: 'lakes' | 'world') {
    const m = this.maps[key];
    setMap(this.mapCard, m.tex);
    const h = 8 / m.aspect;
    this.mapCard.scale.set(1, h / 4, 1);
    this.mapOv.scale.set(1, h / 4, 1);
    return (lon: number, lat: number) => {
      const [u, v] = m.proj(lon, lat);
      return V(X(D.map) + (u - 0.5) * 8, (0.5 - v) * h, 0);
    };
  }
  routes(key: 'lakes' | 'world', pins: Parameters<typeof drawRoutes>[5]) {
    if (!this.redraw) return;
    drawRoutes(this.ov.c, this.ov.cv.width, this.ov.cv.height, this.maps[key], [], pins);
    this.ov.t.needsUpdate = true;
  }

  shots(): Shot<this>[] {
    const xs = X(D.stage), xc = X(D.closet), xh = X(D.shelf), xb = X(D.board), xm = X(D.screen), xt = X(D.tiles), xn = X(D.table);
    const xl = X(D.lab), xg = X(D.chart), xq = X(D.queue), xr = X(D.roof), xf = X(D.floor);
    const stage = (who: T.Toon, e: (t: number) => T.Expr) => (t: number, f: this) => f.setToon(f.sJ, who, e(t), 1, 1.32);
    const stock: [number, number][] = [[0, 0.62], [0.12, 0.7], [0.24, 0.8], [0.34, 0.92], [0.44, 0.86], [0.54, 0.7], [0.64, 0.5], [0.74, 0.34], [0.84, 0.22], [0.94, 0.18]];
    const cap: [number, number][] = [[0, 0.02], [0.14, 0.04], [0.28, 0.06], [0.4, 0.1], [0.5, 0.2], [0.58, 0.18], [0.66, 0.36], [0.76, 0.6], [0.86, 0.82], [0.96, 0.98]];
    return [
      {
        // the mid-2000s: winning; the man on the stage, still in a suit
        id: 'winning',
        fz: -1.6, a: W.winning, b: W.uniform, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.winning, W.uniform, V(xs, 1.4, 1.6), V(xs, 1.36, 0.6)), tgt: V(xs, 1.25, -1.6), fov: 42 }),
        act: stage(K.J30, (t) => (t > 1.6 ? 'smile' : 'neutral')),
        grade: () => ({ exposure: 1.0 }),
      },
      {
        // the uniform: a flip, and the suit is the black leather jacket
        id: 'the leather jacket',
        fz: -1.6, a: W.uniform, b: W.all, bg: '#cfc6b4',
        cam: (t) => ({ pos: move(t, W.uniform, W.all, V(xc, 1.36, 0.8), V(xc, 1.34, 0.2)), tgt: V(xc, 1.25, -1.6), fov: 40 }),
        act: (t, f) => {
          const k = remap(t, W.leather - 0.15, W.leather + 0.15);
          f.setToon(f.cJ, k < 0.5 ? K.J30 : K.J42, k < 0.5 ? 'neutral' : 'smug', 1, 1.32);
          f.cJ.scale.x = Math.max(0.02, Math.abs(Math.cos(k * Math.PI)));
        },
      },
      {
        // all you have to do: keep selling gaming chips
        id: 'the easy path',
        fz: -2, a: W.all, b: W.instead, bg: '#bfc3cb',
        cam: (t) => ({ pos: move(t, W.all, W.instead, V(xh - 0.8, 0.9, 1.0), V(xh + 0.6, 0.9, 0.9)), tgt: V(xh, 0.7, -2), fov: 44 }),
        grade: () => ({ sat: 0.95 }),
      },
      {
        // instead, 2006: something that makes investors furious
        id: 'investors, furious',
        fz: -1.65, a: W.instead, b: W.you, bg: '#2a2b33',
        cam: (t) => shake({ pos: move(t, W.instead, W.you, V(xb, 1.4, 1.4), V(xb, 1.38, 0.8)), tgt: V(xb, 1.3, -1.65), fov: 44 }, t, W.furious, 0.04, 3),
        act: (t, f) => {
          const who = [T.SEN_A, T.SEN_D, T.SEN_C];
          f.inv.forEach((m: THREE.Mesh, i: number) => f.setToon(m, who[i], t > W.furious - 0.2 + i * 0.1 ? (i === 1 ? 'shock' : 'stern') : f.blink(t, i) ? 'blink' : 'neutral', 1, 1.32 + (i === 1 ? 0.05 : 0)));
        },
        grade: () => ({ sat: 0.9 }),
      },
      {
        // you launch CUDA: on the stage, in the jacket
        id: 'you launch CUDA',
        fz: -1.6, a: W.you, b: W.software, bg: '#1c1d22',
        cam: (t) => whip({ pos: move(t, W.you, W.software, V(xs + 0.3, 1.36, 0.6), V(xs + 0.2, 1.34, 0.3)), tgt: V(xs, 1.26, -1.6), fov: 40 }, t, W.you, 1),
        act: stage(K.J42, (t) => f_talk(t, 'smile')),
      },
      {
        // software for any heavy math: the code types itself out
        id: 'the code',
        fz: -1.81, a: W.software, b: W.medicine, bg: '#24262e',
        cam: (t) => ({ pos: move(t, W.software, W.medicine, V(xm, 1.45, 0.3), V(xm, 1.44, -0.3)), tgt: V(xm, 1.43, -1.81), fov: 40 }),
        act: (t, f) => f.live((c, w, h) => C.drawCode(c, w, h, remap(t, W.software, W.medicine - 0.3))),
      },
      {
        // medicine, physics, weather: three tiles, one per word
        id: 'medicine, physics, weather',
        fz: -1.5, a: W.medicine, b: W.costs, bg: '#22242c',
        cam: (t) => ({ pos: move(t, W.medicine, W.costs, V(xt, 1.2, 1.6), V(xt, 1.2, 1.3)), tgt: V(xt, 1.2, -1.5), fov: 44 }),
        act: (t, f) => f.sci.forEach((m: THREE.Mesh, i: number) => f.pop(m, t, [W.medicine, W.physics, W.weather][i] - 0.05, 1)),
      },
      {
        // it costs a fortune, year after year: the profit bars shrink
        id: 'it eats the profits',
        fz: -1.5, a: W.costs, b: W.nobody, bg: '#121318',
        cam: (t) => ({ pos: move(t, W.costs, W.nobody, V(xg, 1.2, 1.3), V(xg, 1.2, 1.0)), tgt: V(xg, 1.2, -1.5), fov: 44 }),
        act: (t, f) => {
          f.chart.visible = true;
          f.live((c, w, h) => C.drawBars(c, w, h, 'PROFIT, AFTER PAYING FOR CUDA', ['2006', '2007', '2008', '2009'], [0.9, 0.62, 0.38, 0.16], easeOutCubic(remap(t, W.costs + 0.2, W.nobody - 0.4)), ['#c8ccd6', '#b0a8a0', '#c88a6a', '#e0505a']), 'chartTex');
        },
      },
      {
        // almost nobody uses it: alone on the stage
        id: 'nobody uses it',
        fz: -1.6, a: W.nobody, b: W.then, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.nobody, W.then, V(xs + 1.6, 1.6, 2.6), V(xs + 1.8, 1.7, 3.2)), tgt: V(xs, 1.1, -1.6), fov: 42 }),
        act: stage(K.J42, () => 'worried'),
        grade: () => ({ exposure: 0.78, sat: 0.8 }),
      },
      {
        // 2008: the newspaper
        id: '2008: the newspaper',
        a: W.then, b: W.stock, bg: '#2a2420',
        cam: (t) => shake({ pos: move(t, W.then, W.stock, V(xn, 1.3, 0.3), V(xn, 1.0, 0.25)), tgt: V(xn, 0, 0), fov: 44 }, t, W.crisis, 0.04, 3),
        act: (t, f) => {
          const k = easeOutCubic(remap(t, W.then, W.then + 0.6));
          f.paper.rotation.z = (1 - k) * 6 + 0.06;
          f.paper.scale.setScalar(0.2 + 0.8 * k);
        },
        grade: () => ({ exposure: 0.85, sat: 0.8 }),
      },
      {
        // the stock collapses by about eighty percent
        id: 'the stock falls',
        fz: -1.5, a: W.stock, b: W.everyone, bg: '#121318',
        cam: (t) => shake({ pos: move(t, W.stock, W.everyone, V(xg, 1.2, 1.0), V(xg, 1.2, 1.2)), tgt: V(xg, 1.2, -1.5), fov: 44 }, t, at('80'), 0.05, 3),
        act: (t, f) => {
          f.chart.visible = true;
          f.live((c, w, h) => C.drawLine(c, w, h, 'NVIDIA STOCK, 2007–2008', stock, easeInOutCubic(remap(t, W.stock, at('80') + 0.4)), '#e0505a'), 'chartTex');
        },
      },
      {
        // everyone tells you to cut CUDA: bubbles crowd in
        id: 'cut CUDA',
        fz: -1.6, a: W.everyone, b: W.dont, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.everyone, W.dont, V(xs, 1.4, 1.2), V(xs, 1.38, 0.9)), tgt: V(xs, 1.3, -1.6), fov: 44 }),
        act: (t, f) => {
          f.setToon(f.sJ, K.J42, 'worried', 1, 1.32);
          f.bubbles.forEach((m: THREE.Mesh, i: number) => f.pop(m, t, W.everyone + i * 0.35, 1));
        },
        grade: () => ({ exposure: 0.9 }),
      },
      {
        // you don't
        id: "you don't",
        fz: -1.6, a: W.dont, b: W.keep, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.dont, W.keep, V(xs, 1.32, -0.3), V(xs, 1.32, -0.55)), tgt: V(xs, 1.3, -1.6), fov: 36 }),
        act: stage(K.J42, () => 'stern'),
      },
      {
        // you keep building, for a future nobody else can see: the code, late
        id: 'keep building',
        fz: -1.81, a: W.keep, b: W.y2012, bg: '#24262e',
        cam: (t) => ({ pos: move(t, W.keep, W.y2012, V(xm - 0.6, 1.5, 0.9), V(xm + 0.4, 1.45, 0.5)), tgt: V(xm, 1.43, -1.81), fov: 42 }),
        act: (t, f) => f.live((c, w, h) => C.drawCode(c, w, h, 0.4 + 0.6 * remap(t, W.keep, W.y2012))),
        grade: () => ({ exposure: 0.85, sat: 0.85 }),
      },
      {
        // 2012, it shows up: down onto Toronto
        id: 'map: Toronto',
        a: W.y2012, b: W.trains, bg: '#1a4660',
        cam: (t) => {
          const p = this.useMap('lakes')(...TORONTO);
          return { pos: move(t, W.y2012, W.trains, V(p.x - 0.6, p.y - 0.5, 4.0), V(p.x, p.y - 0.1, 1.6), easeInOutCubic), tgt: V(p.x, p.y, 0), fov: 40 };
        },
        act: (t, f) => {
          f.useMap('lakes');
          f.show(f.mapCard, f.mapOv);
          f.routes('lakes', [{ at: TORONTO, label: 'TORONTO', pulse: t > W.toronto ? t - W.toronto : -1 }]);
        },
      },
      {
        // a small team, two gaming cards on the desk
        id: 'the Toronto team',
        fz: -1.7, a: W.trains, b: W.crushes, bg: '#3a4050',
        cam: (t) => ({ pos: move(t, W.trains, W.crushes, V(xl, 1.45, 1.4), V(xl, 1.2, 0.5)), tgt: move(t, W.trains, W.crushes, V(xl, 1.3, -1.7), V(xl, 0.95, -0.95)), fov: 44 }),
        fd: (t, cam) => cam.pos.distanceTo(cam.tgt),
        act: (t, f) => [K.RES_A, K.RES_C, K.RES_B].forEach((who, i) => f.setToon(f.res[i], who, f.blink(t, i) ? 'blink' : t > W.alexnet ? 'smile' : 'neutral', 1, 1.3)),
      },
      {
        // it crushes the contest: the leaderboard, a landslide
        id: 'the leaderboard',
        fz: -1.5, a: W.crushes, b: W.suddenly, bg: '#121318',
        cam: (t) => shake({ pos: move(t, W.crushes, W.suddenly, V(xg, 1.2, 1.3), V(xg, 1.2, 0.9)), tgt: V(xg, 1.2, -1.5), fov: 44 }, t, W.landslide, 0.04, 3),
        act: (t, f) => {
          f.chart.visible = true;
          f.live((c, w, h) => C.drawBoard(c, w, h, easeOutCubic(remap(t, W.crushes + 0.3, W.notby))), 'chartTex');
        },
      },
      {
        // every AI lab on Earth: pins pop across the world
        id: 'every AI lab on Earth',
        a: W.suddenly, b: W.engine, bg: '#1a4660',
        cam: (t) => {
          const p = this.useMap('world')(10, 25);
          return { pos: move(t, W.suddenly, W.engine, V(p.x, p.y, 4.6), V(p.x, p.y, 5.6)), tgt: V(p.x, p.y, 0), fov: 44 };
        },
        act: (t, f) => {
          f.useMap('world');
          f.show(f.mapCard, f.mapOv);
          f.routes('world', LABS.map((at, i) => ({ at, pulse: t > W.suddenly + 0.6 + i * 0.12 ? t - W.suddenly - 0.6 - i * 0.12 : -1, col: '#ffd24a' })));
        },
      },
      {
        // the engine for artificial intelligence already exists
        id: 'the engine exists',
        fz: -1.45, a: W.engine, b: W.own, bg: '#121318',
        cam: (t) => ({ pos: move(t, W.engine, W.own, V(xg, 1.2, 1.6), V(xg, 1.2, 0.4)), tgt: V(xg, 1.2, -1.45), fov: 40 }),
        act: (t, f) => {
          f.chart.visible = false;
          f.show(f.engine);
          f.engine.rotation.z = 0.06 * Math.sin(t * 0.8);
        },
      },
      {
        // and you own it
        id: 'you own it',
        fz: -1.6, a: W.own, b: W.ten, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.own, W.ten, V(xs, 1.32, -0.2), V(xs, 1.32, -0.5)), tgt: V(xs, 1.3, -1.6), fov: 36 }),
        act: stage(K.J42, () => 'smug'),
      },
      {
        // ten years later: a chat window; the gold rush begins
        id: 'the chat window',
        fz: -1.81, a: W.ten, b: W.microsoft, bg: '#24262e',
        cam: (t) => ({ pos: move(t, W.ten, W.microsoft, V(xm, 1.45, 0.7), V(xm, 1.44, 0.1)), tgt: V(xm, 1.43, -1.81), fov: 40 }),
        act: (t, f) => f.live((c, w, h) => C.drawChat(c, w, h, remap(t, W.chat + 0.2, W.microsoft - 0.3))),
      },
      {
        // Microsoft, Google, Meta, Elon Musk: the queue forms in front of the chip, then grows
        id: 'the line for your chips',
        fz: -1.8, a: W.microsoft, b: W.trillion, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.microsoft, W.trillion, V(xq + 0.4, 1.2, 1.6), V(xq + 0.4, 1.2, 1.9)), tgt: V(xq + 0.4, 1.1, -1.8), fov: 44 }),
        act: (t, f) => {
          const at4 = [W.microsoft, W.google, W.meta, W.elon];
          f.tiles.forEach((m: THREE.Mesh, i: number) => {
            const t0 = i < 4 ? at4[i] - 0.05 : W.tens + (i - 4) * 0.4;
            const lined = easeInOutCubic(remap(t, W.they, W.they + 0.8));
            const free = V(xq - 1.4 + (i % 4) * 0.95, i < 4 ? 1.7 : 0.6, -1.8);
            const queue = V(xq + 0.95 - (i % 4) * 0.72, 1.3 - Math.floor(i / 4) * 0.36, -1.8 + 0.02 * i);
            m.position.copy(i < 4 ? free.lerp(queue, lined) : queue);
            m.scale.setScalar(i < 4 ? lerp(1, 0.75, lined) : 0.75);
            f.pop(m, t, t0, m.scale.x);
          });
        },
      },
      {
        // one trillion, then three, then five: the market-cap line
        id: 'one, three, five trillion',
        fz: -1.5, a: W.trillion, b: W.top, bg: '#121318',
        cam: (t) => ({ pos: move(t, W.trillion, W.top, V(xg, 1.2, 1.0), V(xg, 1.2, 1.4)), tgt: V(xg, 1.2, -1.5), fov: 44 }),
        act: (t, f) => {
          f.chart.visible = true;
          const k = t < W.three ? lerp(0.5, 0.66, remap(t, W.trillion, W.three)) : t < W.five ? lerp(0.66, 0.85, remap(t, W.three, W.five)) : lerp(0.85, 1, remap(t, W.five, W.five + 0.6));
          f.live((c, w, h) => C.drawLine(c, w, h, 'NVIDIA MARKET VALUE', cap, k, GREEN, [[4, '$1T'], [7, '$3T'], [9, '$5T']]), 'chartTex');
        },
      },
      {
        // on top of the world: today, on the roof over the city
        id: 'on top of the world',
        fz: -1.6, a: W.top, b: W.floor, bg: '#2a3456',
        cam: (t) => ({ pos: move(t, W.top, W.floor, V(xr + 0.4, 0.9, 1.4), V(xr + 0.2, 0.95, 0.8)), tgt: V(xr, 1.35, -1.6), fov: 44 }),
        act: (t, f) => f.setToon(f.rJ, T.JENSEN, f.blink(t) ? 'blink' : 'smug', 1, 1.32),
        grade: () => ({ warm: 0.12 }),
      },
      {
        // and that's exactly when the floor gives way
        id: 'the floor gives way',
        a: W.floor, b: W.end, bg: '#050506',
        cam: (t) => {
          const fall = easeOutCubic(remap(t, W.gives + 0.1, W.end));
          return shake({ pos: V(xf, 1.6 - 0.2 * remap(t, W.floor, W.gives) - 1.4 * fall, 0.25), tgt: V(xf, -0.2 - 1.4 * fall, 0), fov: 46, roll: 0.2 * fall }, t, W.gives, 0.08, 1.5);
        },
        act: (t, f) => setMap(f.crack, C.crackedFloor(remap(t, W.floor + 0.3, W.gives + 0.3))),
        grade: (t) => ({ exposure: 0.85 - 0.8 * smoothstep(W.gives + 0.3, W.end - 0.3, t), sat: 0.8 }),
      },
    ];
  }

}

/** Was a talking mouth; now the held expression (the narration is voice-over: flapping meant nothing). */
function f_talk(_t: number, rest: T.Expr): T.Expr {
  return rest;
}
