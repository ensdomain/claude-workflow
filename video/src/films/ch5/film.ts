// Chapter 5, "Under Oath" (late 2026, and the whole story back): chips as weapons, Washington watching, the Megaspeed
// probe (Singapore, chips allegedly diverted to China), the reported affairs (people in the news appear only as
// silhouettes in case files), Nov 11: he resigns after 33 years; eleven days later the board brings him back at a price
// ($189M in stock, $1 a year); the Senate hearing, the Attorney General: no evidence of a crime. Back where we started,
// then the callbacks: the toilets, thirty days, the chair, the school, the cards. Flat and premium (no glows).
// Built on films/_kit/toonfilm.ts; every time comes from this chapter's words.json.
import * as THREE from 'three';
import { Callout, Word } from '../../types';
import words from './words.json';
import { ToonFilm, Shot, V, X, cues, move, whip, shake, setMap, lerp, remap, easeOutCubic } from '../_kit/toonfilm';
import * as T from '../../art/toon';
import * as C1 from '../../art/ch1';
import * as C2 from '../../art/ch2';
import * as C4 from '../../art/ch4';
import * as C from '../../art/ch5';
import * as K from '../../art/cast';
import * as A from '../coldopen/art';
import { mapTex, drawRoutes, MapTex } from '../../art/map';
import { liveTex } from '../coldopen/art';
import { walk } from '../../art/rig';
import { easeInOutCubic, smoothstep } from '../../engine/util';

const WORDS = words as Word[];
const { at, endOf } = cues(WORDS, 'ch5');

const W = {
  start: 0,
  weapons: at('They'),
  washington: at('And'),
  late: at('In'),
  megaspeed: at('Megaspeed'),
  diverted: at('over'),
  china: at('China'),
  then: at('Then'),
  affair: at('You'),
  her: at('Her'),
  alice: at('Alice'),
  officials: at('And', 1),
  suspect: at('suspect'),
  say: at('You', 1),
  but: at('But'),
  including: at('including'),
  nov: at('On'),
  after: at('after'),
  resign: at('resign') - 0.24,
  uproar: at('Washington', 1),
  investors: at('And', 2),
  who: at('who'),
  eleven: at('Eleven'),
  you2: at('You', 2),
  back: at('They', 1),
  price: at('But', 1),
  stock: at('You', 3),
  salary: at('Your'),
  hill: at('And', 3),
  justice: at('The'),
  ag: at('But', 2),
  crime: at('crime'),
  so: at('So'),
  backw: at('Back'),
  oath: at('Under'),
  flash: at('Flash'),
  dollar: at('A'),
  stake: at('And', 4),
  from: at('From'),
  thirty: at('thirty') - 0.22,
  chair: at('most', 1) - 0.18,
  lost: at('lost'),
  won: at('won'),
  rule: at('You', 4),
  school: at('school') - 0.3,
  take: at('take'),
  trade: at('trade'),
  cut: at('They', 2),
  oath2: at('They', 3),
  engine: at('But', 3),
  cant: at('they'),
  end: endOf('go') + 2.6,
};
export const DURATION = W.end;

const D = { dc: 0, map: 1, capitol: 2, news: 3, press: 4, files: 5, phone: 6, chart: 7, letter: 8, board: 9, days: 10, senate: 11, front: 12, bath: 13, cal: 14, school: 15, cards: 16 } as const;
const PL = { dc: [-77.04, 38.9], beijing: [116.4, 39.9], singapore: [103.82, 1.35], china: [108, 33] } as Record<string, [number, number]>;
const GREEN = '#76b900';
const HEAD_SEATED = 0.25 + 1.8 * (1 - 270 / 820); // a seated eye line (as in the cold open)
const STAND = 1.8 * (1 - 270 / 820);
const SENATORS = [T.SEN_C, T.SEN_B, T.SEN_A, T.SEN_D, T.SEN_E];

export const CALLOUTS: Callout[] = [
  { a: W.start + 1.4, b: W.weapons - 0.1, kind: 'box', text: 'AI CHIPS', sub: 'THE MOST WANTED HARDWARE ON EARTH', x: 0.28, y: 0.16, color: GREEN },
  { a: W.weapons + 0.5, b: W.washington - 0.1, kind: 'title', text: 'A SUPERPOWER RACE', x: 0.5, y: 0.84 },
  { a: W.washington + 0.3, b: W.late - 0.1, kind: 'box', text: 'EXPORT CONTROLS', sub: 'WASHINGTON TRACKS EVERY CHIP', x: 0.26, y: 0.16 },
  { a: W.late, b: W.diverted - 0.1, kind: 'box', text: 'LATE 2026', sub: 'A FEDERAL PROBE', x: 0.8, y: 0.84, color: '#e0505a' },
  { a: W.diverted + 0.2, b: W.then - 0.1, kind: 'place', text: 'SINGAPORE → CHINA', sub: 'chips allegedly diverted', x: 0.06, y: 0.84 },
  { a: W.officials + 0.3, b: W.say - 0.1, kind: 'box', text: 'REPORTEDLY', sub: 'U.S. OFFICIALS · UNPROVEN', x: 0.78, y: 0.84, color: '#e0a03a' },
  { a: W.say + 0.3, b: W.but - 0.1, kind: 'box', text: '"I NEVER BELIEVED SHE WAS A SPY"', sub: 'HIS RESPONSE', x: 0.5, y: 0.14 },
  { a: W.nov, b: W.resign - 0.1, kind: 'box', text: 'NOVEMBER 11, 2026', sub: 'THE ONLY CEO NVIDIA HAS EVER HAD', x: 0.74, y: 0.15 },
  { a: W.resign + 0.3, b: W.uproar - 0.05, kind: 'box', text: 'HE RESIGNS', sub: 'AFTER 33 YEARS', x: 0.8, y: 0.5 },
  { a: W.who - 0.1, b: W.eleven - 0.1, kind: 'title', text: 'WHO RUNS NVIDIA NOW?', x: 0.5, y: 0.16 },
  { a: W.price + 0.2, b: W.stock - 0.05, kind: 'title', text: 'AT A PRICE', x: 0.5, y: 0.84 },
  { a: W.stock + 0.4, b: W.salary - 0.1, kind: 'stat', text: '−$#', sub: 'IN STOCK, GIVEN UP', count: [1, 189000000], x: 0.78, y: 0.17, color: '#e0505a' },
  { a: W.salary + 0.8, b: W.hill - 0.1, kind: 'box', text: 'NO BONUSES', sub: 'THROUGH 2028', x: 0.22, y: 0.16, color: '#e0505a' },
  { a: W.hill + 0.4, b: W.justice - 0.1, kind: 'place', text: 'CAPITOL HILL', sub: 'senate hearing · december 2026', x: 0.06, y: 0.84 },
  { a: W.ag + 0.3, b: W.so - 0.1, kind: 'box', text: 'THE ATTORNEY GENERAL', sub: '"NO EVIDENCE OF A CRIME"', x: 0.26, y: 0.84, color: '#5ac878' },
  { a: W.backw, b: W.oath - 0.05, kind: 'title', text: 'BACK WHERE WE STARTED', x: 0.5, y: 0.16 },
  { a: W.stake + 0.3, b: W.from - 0.1, kind: 'stat', text: '$#+', sub: 'HIS STAKE IN NVIDIA, STILL', count: [1, 100000000000], x: 0.5, y: 0.82, color: GREEN },
  { a: W.from + 0.2, b: W.thirty - 0.05, kind: 'box', text: '1973', sub: 'KENTUCKY · AGE 9', x: 0.2, y: 0.16 },
  { a: W.thirty + 0.1, b: W.chair - 0.05, kind: 'box', text: '1996', sub: 'THIRTY DAYS OF CASH', x: 0.2, y: 0.16 },
  { a: W.lost, b: W.rule - 0.1, kind: 'title', text: 'LOST, AND WON BACK', x: 0.5, y: 0.16 },
  { a: W.take, b: W.cut - 0.1, kind: 'title', text: 'TRADE THE BAD HAND', x: 0.5, y: 0.16 },
];

export class Ch5 extends ToonFilm {
  [k: string]: any;
  // assigned in build(), which the base constructor calls before subclass fields would initialise: declare only
  declare world: MapTex;
  declare mapCard: THREE.Mesh;
  declare mapOv: THREE.Mesh;
  declare ov: ReturnType<typeof liveTex>;
  declare feed: ReturnType<typeof liveTex>;
  declare chartTex: ReturnType<typeof liveTex>;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Ch5(canvas, o);
  }

  build() {
    this.ov = liveTex(2048, 1024);
    this.feed = liveTex(520, 1120);
    this.chartTex = liveTex(1600, 900);
    // ---- the data hall
    {
      const x = X(D.dc);
      this.card(C.datacenterBG(), 10, 5.63, x, -1.2, -4.5);
      this.floor(null, 12, 10, x, 0, -1.5, { color: '#1c2028' });
      this.dcChip = this.card(C4.flatChip('AI CHIP', '#2a3a2e'), 0.7, 0.7, x, 1.15, -1.3, { center: true });
    }
    // ---- the world map: the race, the diversion, the engine
    {
      const x = X(D.map);
      this.world = mapTex({ key: 'world5b', lon0: -128, lon1: 150, lat0: -60, lat1: 88, /* ~16:9: the whole world fills the frame */ w: 4096, hi: { 'United States of America': '#d8c49a', China: '#e0a08a' },
        labels: [{ text: 'UNITED STATES', lon: -94, lat: 40, size: 0.9 }, { text: 'CHINA', lon: 103, lat: 35, size: 1.0 }] });
      const h = 8 / this.world.aspect;
      this.mapCard = this.card(this.world.tex, 8, h, x, 0, 0, { center: true });
      this.mapOv = this.card(this.ov.t, 8, h, x, 0, 0.01, { center: true });
      (this.mapOv.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = 2;
    }
    // ---- the Capitol
    {
      const x = X(D.capitol);
      this.card(C.capitolBG(), 12, 6.75, x, -1.0, -5);
    }
    // ---- the news desk: wire cards and front pages
    {
      const x = X(D.news);
      this.card(null, 14, 8, x, -2, -4, { color: '#24262e' });
      this.heads = [
        C.headline('EXCLUSIVE', 'Federal investigators probe Singapore cloud firm Megaspeed', 'LATE 2026'),
        C.headline('AI CHIPS', 'Advanced chips allegedly diverted to China', 'LATE 2026'),
        C.headline('BREAKING', "Nvidia CEO's personal life under scrutiny", 'NOV 2026'),
      ].map((tex, i) => this.extra(this.card(tex, 1.5, 0.65, x - 0.5 + i * 0.5, 1.5 - i * 0.42, -1.6 + i * 0.05, { center: true })));
      this.fronts = [
        C.frontPage('CEO AFFAIR REPORT', 'Executive at probed chip firm'),
        C.frontPage('SPY FEARS', 'Officials reportedly suspect ties'),
        C.frontPage('CHIP KING SCANDAL', 'Washington wants answers'),
      ].map((tex, i) => this.extra(this.card(tex, 0.72, 0.88, x - 0.9 + i * 0.9, 1.2, -1.5 + i * 0.03, { center: true })));
    }
    // ---- the press scrum: him at the microphones
    {
      const x = X(D.press);
      this.card(C.capitolBG(), 12, 6.75, x, -2.2, -6);
      this.pJ = this.toonCard(x, 1.32, -1.6);
      this.card(A.mics(), 1.3, 0.65, x, 0.62, -1.2);
      this.card(T.pressCamera(), 0.5, 0.457, x - 1.1, 0.95, -0.6);
    }
    // ---- the case files
    {
      const x = X(D.files);
      this.card(null, 14, 8, x, -2, -4, { color: '#2a2420' });
      this.file = this.card(C.caseFile({ title: 'IN THE NEWS', name: 'ALICE HUANG', hair: 'long', fields: [['ROLE', "Former executive, Megaspeed"], ['REPORTS', 'U.S. officials reportedly suspect ties to Chinese intelligence']] }), 1.0, 1.3, x, 1.2, -1.5, { center: true });
    }
    // ---- the phone feed
    {
      const x = X(D.phone);
      this.card(null, 14, 8, x, -2, -4, { color: '#1c1d22' });
      this.feedCard = this.card(this.feed.t, 0.52, 1.12, x, 1.2, -1.51, { center: true });
      (this.feedCard.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1;
      this.card(C.phone(), 0.6, 1.2, x, 1.2, -1.5, { center: true });
    }
    // ---- the chart wall (timeline, the stock award)
    {
      const x = X(D.chart);
      this.card(null, 14, 8, x, -2, -4, { color: '#121318' });
      this.chart = this.card(this.chartTex.t, 3.2, 1.8, x, 1.2, -1.5, { center: true });
      (this.chart.userData.normalMaterial as THREE.ShaderMaterial).uniforms.cut.value = -1;
    }
    // ---- the desk: the letter, the paycheck
    {
      const x = X(D.letter);
      this.floor(null, 8, 6, x, 0, 0, { color: '#2a2420' });
      this.letter = this.floor(C.letter(0), 0.72, 0.88, x, 0.01, 0);
      this.check = this.floor(C.paycheck(), 1.1, 0.47, x + 3, 0.01, 0);
      this.pen = this.extra(this.floor(null, 0.02, 0.22, x, 0.03, 0, { color: '#1a1a20' }));
    }
    // ---- the boardroom: the empty chair, the board
    {
      const x = X(D.board);
      this.card(C.boardroomBG(), 9, 5.06, x, -0.9, -4.2);
      this.floor(null, 12, 8, x, 0, -1.5, { color: '#22252e' });
      this.chairCard = this.card(C.chair(), 0.75, 1.18, x, 0, -2.2);
      this.seatJ = this.toonCard(x, 1.36, -2.1);
      this.board = [-1.75, -1.1, 1.1, 1.75].map((dx) => this.toonCard(x + dx, 1.28, -1.9 + Math.abs(dx) * 0.2));
      this.card(null, 3.6, 0.78, x, 0, -1.2, { color: '#1a1614' });
      this.walker = this.rig(T.JENSEN, 0.6);
    }
    // ---- the day tiles
    {
      const x = X(D.days);
      this.card(null, 14, 8, x, -2, -4, { color: '#1c1d22' });
      this.day = this.card(C.dayTile(1), 1.0, 1.0, x, 1.2, -1.5, { center: true });
    }
    // ---- the Senate room from behind him (the cold open's set, without its glows)
    {
      const x = X(D.senate);
      this.card(T.senateWallBG(), 16, 9, x, -0.6, -9.5);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: A.carpet(), fog: false }));
      fl.rotation.x = -Math.PI / 2;
      fl.position.set(x, 0, -2);
      this.scene.add(fl);
      this.senators = SENATORS.map((_, i) => this.toonCard(x - 4.4 + i * 2.2, 2.95, -6.6));
      const names = ['SEN. HALE', 'SEN. ORTIZ', 'CHAIRMAN', 'SEN. BRANDT', 'SEN. COLE'];
      this.card(T.daisFront(names, names.map((_, i) => ((i * 2.2 - 4.4 + 7) / 14) * 4096)), 14, 2.45, x, -0.55, -6.0);
      this.card(A.witnessTable(false), 4.2, 1.0, x, 0, -1.0);
      this.card(A.mics(), 1.6, 0.8, x, 0.87, -1.1);
      this.backJ = this.toonCard(x, HEAD_SEATED, -0.45);
    }
    // ---- the witness table from the front
    {
      const x = X(D.front);
      this.card(null, 18, 10, x, -1, -7.6, { color: '#4a2a18' });
      this.card(T.galleryBG(), 12, 6.75, x, -1.2, -6.0);
      this.fJ = this.toonCard(x, HEAD_SEATED, -1.4);
      this.oathHand = this.extra(this.card(T.hand('oath', T.JENSEN.skin, T.JENSEN.topColor), 0.26, 0.43, x - 0.3, HEAD_SEATED - 0.36, -1.2));
      this.card(A.witnessTable(true), 4.2, 1.0, x, 0, -0.8);
      const mic = this.card(A.mics(), 1.0, 0.5, x + 0.62, 0.87, -0.84);
      mic.rotation.y = -0.1;
      this.card(A.photographer(false), 1.1, 1.32, x - 1.35, -0.35, 0.9);
      this.card(A.photographer(true), 1.1, 1.32, x + 1.45, -0.4, 1.0);
      this.bill = this.floor(T.dollarBill(), 0.46, 0.196, x - 0.78, 0.925, -0.62);
      this.bill.rotation.z = 0.12;
    }
    // ---- callbacks: the bathroom (1973), the calendar (1996), the school, the cards
    {
      const x = X(D.bath);
      this.card(T.bathroomBG(), 8, 4.5, x, -0.35, -4.0);
      this.floor(null, 10, 8, x, 0, -1.5, { color: '#a8c4b8' });
      for (let i = 0; i < 4; i++) this.card(T.toilet(), 0.5, 0.615, x - 1.4 + i * 0.95, 0, -2.42);
      this.kid = this.rig(K.J9, 0.48);
    }
    {
      const x = X(D.cal);
      this.floor(null, 8, 6, x, 0, 0, { color: '#2a1a14' });
      this.card(C2.daysLeft(30), 0.7, 0.82, x, 0.0, -0.4);
    }
    {
      const x = X(D.school);
      this.card(C1.schoolBG(), 12, 6.75, x, -1.5, -5);
      this.sKid = this.toonCard(x + 0.9, 1.05, -1.45, 0.72);
    }
    {
      const x = X(D.cards);
      this.floor(C1.felt(), 6, 4, x, 0, 0);
      this.cards = [0, 1, 2, 3, 4].map((i) => {
        const m = this.card(C1.playingCard('2', '♣'), 0.36, 0.5, x - 0.8 + i * 0.4, 0.02, 0.1, { center: true });
        m.rotation.x = -Math.PI / 2 + 0.25;
        (m.material as THREE.MeshBasicMaterial).color.setScalar(0.78); // white cards bloom: tone them down
        return m;
      });
    }
  }

  /** Keep a map camera on the card: straight on, never past an edge (no blank ocean round the map, no cut labels). */
  fitMap(c: { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number }) {
    const h = 8 / this.world.aspect, x0 = X(D.map), asp = 16 / 9;
    const tan = Math.tan((c.fov * Math.PI) / 360);
    const d = Math.min(c.pos.z - c.tgt.z, (0.96 * h) / 2 / tan, (0.96 * 4) / (tan * asp));
    const hh = d * tan, hw = hh * asp;
    const cx = THREE.MathUtils.clamp(c.tgt.x, x0 - 4 + hw, x0 + 4 - hw);
    const cy = THREE.MathUtils.clamp(c.tgt.y, -h / 2 + hh, h / 2 - hh);
    return { ...c, pos: V(cx, cy, d), tgt: V(cx, cy, 0) };
  }
  mapAt(lon: number, lat: number) {
    const [u, v] = this.world.proj(lon, lat);
    const h = 8 / this.world.aspect;
    return V(X(D.map) + (u - 0.5) * 8, (0.5 - v) * h, 0);
  }
  routes(routes: Parameters<typeof drawRoutes>[4], pins: Parameters<typeof drawRoutes>[5]) {
    if (!this.redraw) return;
    drawRoutes(this.ov.c, this.ov.cv.width, this.ov.cv.height, this.world, routes, pins);
    this.ov.t.needsUpdate = true;
  }
  chartDraw(fn: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    if (!this.redraw) return;
    fn(this.chartTex.c, 1600, 900);
    this.chartTex.t.needsUpdate = true;
  }
  boardFaces(t: number, e: T.Expr) {
    [K.BOARD_A, K.BOARD_B, K.BOARD_C, K.EXEC_B].forEach((who, i) => this.setToon(this.board[i], who, this.blink(t, i) ? 'blink' : e, 0.9, 1.28));
  }

  shots(): Shot<this>[] {
    const xd = X(D.dc), xm = X(D.map), xc = X(D.capitol), xn = X(D.news), xp = X(D.press), xf = X(D.files), xph = X(D.phone);
    const xch = X(D.chart), xl = X(D.letter), xb = X(D.board), xy = X(D.days), xs = X(D.senate), xw = X(D.front);
    const xba = X(D.bath), xca = X(D.cal), xsc = X(D.school), xcd = X(D.cards);
    const flashes = (t: number, t0: number, n: number) => {
      let f = 0;
      for (let i = 0; i < n; i++) {
        const ti = t0 + ((i * 0.618) % 1) * 1.6;
        if (t > ti) f = Math.max(f, 0.55 * Math.exp(-(t - ti) * 14));
      }
      return f;
    };
    const front = (e: (t: number) => T.Expr) => (t: number, f: this) => f.setToon(f.fJ, T.JENSEN, e(t), 1, HEAD_SEATED);
    const frontCam = (a: number, b: number, z0: number, z1: number, fov = 38) => (t: number) => ({ pos: move(t, a, b, V(xw + 0.12, 1.5, z0), V(xw + 0.08, 1.48, z1)), tgt: V(xw, 1.38, -1.4), fov });
    return [
      {
        // the chips that power AI: down the aisle of a data hall to one chip
        id: 'the data hall',
        fz: -1.3, a: W.start, b: W.weapons, bg: '#14171e',
        cam: (t) => ({ pos: move(t, W.start, W.weapons, V(xd, 1.5, 2.6), V(xd, 1.2, 0.0)), tgt: V(xd, 1.15, -1.3), fov: 46 }),
        act: (t, f) => (f.dcChip.rotation.z = 0.05 * Math.sin(t)),
      },
      {
        // weapons in a race between superpowers: two countries, one line between them
        id: 'map: the superpowers',
        a: W.weapons, b: W.washington, bg: '#1a4660',
        cam: (t) => {
          const p = this.mapAt(10, 38);
          return this.fitMap({ pos: move(t, W.weapons, W.washington, V(p.x, p.y, 5.4), V(p.x, p.y, 4.6)), tgt: V(p.x, p.y, 0), fov: 44 });
        },
        act: (t, f) => {
          f.show(f.mapCard, f.mapOv);
          const k = easeInOutCubic(remap(t, W.weapons + 0.3, W.washington - 0.3));
          f.routes([{ from: PL.dc, to: PL.beijing, k, col: '#e0505a' }], [{ at: PL.dc, label: 'WASHINGTON', pulse: t - W.weapons }, { at: PL.beijing, label: 'BEIJING', pulse: t - W.weapons - 0.3 }]);
        },
      },
      {
        // Washington is watching: up the Capitol steps
        id: 'the Capitol',
        a: W.washington, b: W.late, bg: '#2a3048',
        cam: (t) => ({ pos: move(t, W.washington, W.late, V(xc, 0.6, 1.6), V(xc, 1.2, 0.4)), tgt: V(xc, 2.2, -5), fov: 44 }),
        grade: () => ({ warm: 0.08 }),
      },
      {
        // late 2026: the wire cards land, one after another
        id: 'the wire: the probe',
        fz: -1.55, a: W.late, b: W.diverted, bg: '#24262e',
        cam: (t) => ({ pos: move(t, W.late, W.diverted, V(xn - 0.3, 1.3, 0.6), V(xn, 1.2, 0.3)), tgt: V(xn, 1.2, -1.55), fov: 46 }),
        act: (t, f) => {
          f.pop(f.heads[0], t, W.late + 0.3, 1);
          f.pop(f.heads[1], t, W.megaspeed - 0.4, 1);
        },
      },
      {
        // allegedly diverted: Singapore to China, dashed
        id: 'map: Singapore to China',
        a: W.diverted, b: W.then, bg: '#1a4660',
        cam: (t) => {
          const p = this.mapAt(106, 18);
          return this.fitMap({ pos: move(t, W.diverted, W.then, V(p.x + 0.3, p.y - 0.4, 3.6), V(p.x, p.y, 2.8)), tgt: V(p.x, p.y, 0), fov: 42 });
        },
        act: (t, f) => {
          f.show(f.mapCard, f.mapOv);
          const k = easeInOutCubic(remap(t, W.diverted + 0.6, W.china + 0.3));
          f.routes([{ from: PL.singapore, to: PL.china, k, col: '#e0505a' }], [{ at: PL.singapore, label: 'SINGAPORE', pulse: t - W.diverted }, { at: PL.china, label: 'CHINA', pulse: k > 0.95 ? t - W.china : -1, col: '#e0505a' }]);
        },
      },
      {
        // every front page
        id: 'front pages',
        fz: -1.5, a: W.then, b: W.affair, bg: '#24262e',
        cam: (t) => shake({ pos: move(t, W.then, W.affair, V(xn, 1.2, 1.7), V(xn, 1.2, 1.3)), tgt: V(xn, 1.2, -1.5), fov: 46 }, t, at('front'), 0.03, 4),
        act: (t, f) => f.fronts.forEach((m: THREE.Mesh, i: number) => {
          f.pop(m, t, W.then + 0.4 + i * 0.4, 1);
          m.rotation.z = (i - 1) * 0.08;
        }),
      },
      {
        // the affair: him, cameras going off
        id: 'the affair: the scrum',
        fz: -1.6, a: W.affair, b: W.her, bg: '#2a3048',
        cam: (t) => ({ pos: move(t, W.affair, W.her, V(xp + 0.3, 1.38, 0.8), V(xp + 0.15, 1.36, 0.3)), tgt: V(xp, 1.28, -1.6), fov: 40 }),
        act: (t, f) => f.setToon(f.pJ, T.JENSEN, 'worried', 1, 1.32),
        grade: (t) => ({ flash: flashes(t, W.affair, 5) }),
      },
      {
        // her name: the case file (a silhouette, no face); the reported suspicion stamped on it
        id: 'the case file',
        fz: -1.5, a: W.her, b: W.say, bg: '#2a2420',
        cam: (t) => ({ pos: move(t, W.her, W.say, V(xf, 1.25, 0.2), V(xf + 0.05, 1.18, -0.15)), tgt: V(xf, 1.15, -1.5), fov: 44 }),
        act: (t, f) => setMap(f.file, C.caseFile({
          title: 'IN THE NEWS', name: 'ALICE HUANG', hair: 'long', fields: [['ROLE', 'Former executive, Megaspeed'], ['REPORTS', 'U.S. officials reportedly suspect ties to Chinese intelligence']],
          stamp: t > W.suspect ? 'SUSPECTED TIES (REPORTED)' : undefined,
        })),
      },
      {
        // he says he never believed she was a spy
        id: 'his answer',
        fz: -1.6, a: W.say, b: W.but, bg: '#2a3048',
        cam: (t) => ({ pos: move(t, W.say, W.but, V(xp - 0.2, 1.36, 0.4), V(xp - 0.1, 1.35, 0.1)), tgt: V(xp, 1.3, -1.6), fov: 38 }),
        act: (t, f) => f.setToon(f.pJ, T.JENSEN, f.talk(t, 'stern'), 1, 1.32),
        grade: (t) => ({ flash: flashes(t, W.say + 0.4, 3) }),
      },
      {
        // days later, more reports: the phone fills with alerts
        id: 'the phone feed',
        fz: -1.5, a: W.but, b: W.including, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.but, W.including, V(xph, 1.22, 0.55), V(xph, 1.2, 0.2)), tgt: V(xph, 1.2, -1.5), fov: 40 }),
        act: (t, f) => {
          if (!f.redraw) return;
          C.drawFeed(f.feed.c, 520, 1120, remap(t, W.but + 0.2, W.including), [['BREAKING', 'New reports on Nvidia CEO'], ['WASHINGTON', 'Lawmakers demand answers'], ['MARKETS', 'Nvidia shares slide on report'], ['UPDATE', 'Second relationship reported']]);
          f.feed.t.needsUpdate = true;
        },
      },
      {
        // a second file: inside Nvidia itself (unnamed)
        id: 'the second file',
        fz: -1.5, a: W.including, b: W.nov, bg: '#2a2420',
        cam: (t) => whip({ pos: move(t, W.including, W.nov, V(xf + 0.1, 1.25, 0.2), V(xf, 1.2, -0.15)), tgt: V(xf, 1.15, -1.5), fov: 44 }, t, W.including, 1),
        act: (t, f) => setMap(f.file, C.caseFile({ title: 'IN THE NEWS', name: 'NOT NAMED', hair: 'short', fields: [['ROLE', 'Senior executive, inside Nvidia'], ['REPORTS', 'A second relationship, reported days later']] })),
      },
      {
        // November 11: thirty-three years on one line
        id: 'the 33-year timeline',
        fz: -1.5, a: W.nov, b: W.resign, bg: '#121318',
        cam: (t) => ({ pos: move(t, W.nov, W.resign, V(xch, 1.2, 1.4), V(xch, 1.2, 1.0)), tgt: V(xch, 1.2, -1.5), fov: 44 }),
        act: (t, f) => f.chartDraw((c, w, h) => C.drawTimeline(c, w, h, easeInOutCubic(remap(t, W.nov + 0.3, W.resign - 0.4)))),
      },
      {
        // you resign: the signature
        id: 'the resignation letter',
        a: W.resign, b: W.uproar, bg: '#2a2420',
        cam: (t) => ({ pos: move(t, W.resign, W.uproar, V(xl, 1.05, 0.25), V(xl, 0.92, 0.2)), tgt: V(xl, 0, 0), fov: 44 }),
        act: (t, f) => setMap(f.letter, C.letter(remap(t, W.resign + 0.1, W.uproar - 0.2))),
        grade: () => ({ exposure: 0.85, warm: 0.1 }),
      },
      {
        // Washington in an uproar: the dome, shaking, the wire cards flying past
        id: 'the uproar',
        a: W.uproar, b: W.investors, bg: '#2a3048',
        cam: (t) => shake({ pos: move(t, W.uproar, W.investors, V(xc, 1.3, 0.8), V(xc, 1.4, 0.2)), tgt: V(xc, 2.3, -5), fov: 44 }, t, W.uproar, 0.06, 1.5),
        grade: () => ({ warm: 0.1, sat: 1.05 }),
      },
      {
        // who runs it now? the empty chair
        id: 'the empty chair',
        fz: -2.2, a: W.investors, b: W.eleven, bg: '#2a2e38',
        cam: (t) => ({ pos: move(t, W.investors, W.eleven, V(xb, 1.2, 1.6), V(xb, 1.05, 0.2)), tgt: V(xb, 0.85, -2.2), fov: 44 }),
        act: (t, f) => f.boardFaces(t, 'worried'),
        grade: () => ({ exposure: 0.9, sat: 0.85 }),
      },
      {
        // eleven days later: the days flip
        id: 'eleven days',
        fz: -1.5, a: W.eleven, b: W.you2, bg: '#1c1d22',
        cam: (t) => ({ pos: move(t, W.eleven, W.you2, V(xy, 1.2, 0.8), V(xy, 1.2, 0.5)), tgt: V(xy, 1.2, -1.5), fov: 44 }),
        act: (t, f) => {
          const n = Math.max(1, Math.min(11, Math.round(lerp(1, 11, easeOutCubic(remap(t, W.eleven, at('later', 1)))))));
          setMap(f.day, C.dayTile(n));
        },
      },
      {
        // You. They bring you back: he walks back in, the board turns
        id: 'he walks back in',
        fz: (t) => lerp(-0.6, -1.7, remap(t, W.you2, W.price)), a: W.you2, b: W.price, bg: '#2a2e38',
        cam: (t) => ({ pos: move(t, W.you2, W.price, V(xb - 0.4, 1.3, 1.8), V(xb - 0.2, 1.25, 1.4)), tgt: V(xb + 0.3, 1.0, -1.6), fov: 44 }),
        act: (t, f) => {
          const k = remap(t, W.you2, W.price);
          f.walker.place(lerp(xb + 1.6, xb + 0.5, k), 0, lerp(-0.6, -1.7, k));
          f.walker.pose(walk(t * 1.6, 'stern'));
          f.boardFaces(t, t > W.back ? 'smile' : 'neutral');
        },
      },
      {
        // at a price: in the chair, stern
        id: 'back in the chair',
        fz: -2.1, a: W.price, b: W.stock, bg: '#2a2e38',
        cam: (t) => ({ pos: move(t, W.price, W.stock, V(xb, 1.4, 0.4), V(xb, 1.38, 0.0)), tgt: V(xb, 1.32, -2.1), fov: 40 }),
        act: (t, f) => f.setToon(f.seatJ, T.JENSEN, 'stern', 1, 1.36),
      },
      {
        // $189 million in stock, given up: the bar drains
        id: 'the stock given up',
        fz: -1.5, a: W.stock, b: W.salary, bg: '#121318',
        cam: (t) => ({ pos: move(t, W.stock, W.salary, V(xch, 1.2, 1.2), V(xch, 1.2, 1.0)), tgt: V(xch, 1.2, -1.5), fov: 44 }),
        act: (t, f) => {
          const k = easeInOutCubic(remap(t, W.stock + 0.6, W.salary - 0.5));
          f.chartDraw((c, w, h) => C4.drawBars(c, w, h, 'HIS STOCK AWARD', ['BEFORE', 'AFTER'], [0.92, 0.92 * (1 - k) + 0.001], 1, ['#c8ccd6', '#e0505a']));
        },
      },
      {
        // one dollar a year: the paycheck
        id: 'the one-dollar paycheck',
        a: W.salary, b: W.hill, bg: '#2a2420',
        cam: (t) => ({ pos: move(t, W.salary, W.hill, V(xl + 2.7, 0.9, 0.3), V(xl + 3.3, 0.75, 0.25)), tgt: move(t, W.salary, W.hill, V(xl + 2.8, 0, 0), V(xl + 3.25, 0, 0)), fov: 44 }),
        grade: () => ({ exposure: 0.85, warm: 0.08 }),
      },
      {
        // Capitol Hill: the dais from below, senators towering
        id: 'the senators',
        fz: -6.6, a: W.hill, b: W.justice, bg: '#1a1410',
        cam: (t) => ({ pos: move(t, W.hill, W.justice, V(xs, 0.75, -2.4), V(xs, 0.85, -3.3)), tgt: V(xs, 2.55, -6.6), fov: 50 }),
        act: (t, f) => {
          f.setToon(f.backJ, T.JENSEN, 'back', 1, HEAD_SEATED);
          f.senators.forEach((m: THREE.Mesh, i: number) => f.setToon(m, SENATORS[i], t > at('grill') && i === 2 ? f.talk(t, 'stern') : 'stern', 1, 2.95));
        },
      },
      {
        // the Justice Department's file: Megaspeed
        id: 'the DOJ file',
        fz: -1.5, a: W.justice, b: W.ag, bg: '#2a2420',
        cam: (t) => ({ pos: move(t, W.justice, W.ag, V(xf - 0.1, 1.25, 0.2), V(xf, 1.2, -0.15)), tgt: V(xf, 1.15, -1.5), fov: 44 }),
        act: (t, f) => setMap(f.file, C.caseFile({ title: 'JUSTICE DEPT. · OPEN INQUIRY', name: 'MEGASPEED', hair: 'short', fields: [['ALSO NAMED', 'Alice Huang'], ['STATUS', 'Under investigation']] })),
      },
      {
        // the Attorney General: no evidence that he, or Nvidia, committed a crime
        id: 'no evidence of a crime',
        fz: -1.5, a: W.ag, b: W.so, bg: '#2a2420',
        cam: (t) => shake({ pos: move(t, W.ag, W.so, V(xf + 0.1, 1.2, 0.2), V(xf, 1.15, -0.15)), tgt: V(xf, 1.15, -1.5), fov: 44 }, t, W.crime, 0.03, 4),
        act: (t, f) => setMap(f.file, C.caseFile({ title: 'JUSTICE DEPT.', name: 'NVIDIA · J. HUANG', hair: 'short', fields: [['QUESTION', 'Any crime committed?'], ['ATTORNEY GENERAL', 'No evidence']],
          stamp: t > W.crime - 0.1 ? 'NO EVIDENCE OF A CRIME' : undefined, stampCol: '#2a8a4a' })),
      },
      {
        // so here you are, back where we started: behind him, the dais ahead
        id: 'back where we started',
        fz: -6.6, a: W.so, b: W.oath, bg: '#1a1410',
        cam: (t) => ({ pos: move(t, W.so, W.oath, V(xs + 0.5, 1.6, 1.4), V(xs + 0.2, 1.55, 0.6)), tgt: V(xs, 1.6, -6.6), fov: 44 }),
        act: (t, f) => {
          f.setToon(f.backJ, T.JENSEN, 'back', 1, HEAD_SEATED);
          f.senators.forEach((m: THREE.Mesh, i: number) => f.setToon(m, SENATORS[i], 'stern', 1, 2.95));
        },
      },
      {
        // under oath: the hand goes up
        id: 'under oath',
        fz: -1.4, a: W.oath, b: W.flash, bg: '#20140e',
        cam: frontCam(W.oath, W.flash, -0.3, -0.5, 36),
        act: (t, f) => {
          front(() => 'stern')(t, f);
          f.show(f.oathHand);
          f.oathHand.position.y = HEAD_SEATED - 0.36 + 0.03 * easeOutCubic(remap(t, W.oath, W.oath + 0.3));
        },
      },
      {
        // flashbulbs
        id: 'flashbulbs',
        fz: -1.4, a: W.flash, b: W.dollar, bg: '#20140e',
        cam: (t) => shake(frontCam(W.flash, W.dollar, 1.2, 0.9)(t), t, W.flash, 0.03, 8),
        act: front(() => 'stern'),
        grade: (t) => ({ flash: flashes(t, W.flash - 0.05, 6) }),
      },
      {
        // a one-dollar salary: the bill on the witness table
        id: 'the dollar on the table',
        a: W.dollar, b: W.stake, bg: '#20140e',
        cam: (t) => ({ pos: move(t, W.dollar, W.stake, V(xw - 0.78, 1.45, -0.2), V(xw - 0.78, 1.28, -0.35)), tgt: V(xw - 0.78, 0.92, -0.62), fov: 40 }),
        act: front(() => 'stern'),
      },
      {
        // and a stake still worth more than $100 billion: the half-smile
        id: 'the stake',
        fz: -1.4, a: W.stake, b: W.from, bg: '#20140e',
        cam: frontCam(W.stake, W.from, 0.6, -0.1),
        act: front((t) => (t > W.stake + 1.6 ? 'smug' : 'neutral')),
      },
      {
        // from scrubbing toilets in Kentucky: the boy again, in sepia
        id: 'callback: the toilets',
        fz: -2.5, a: W.from, b: W.thirty, bg: '#a8c4b8',
        cam: (t) => ({ pos: move(t, W.from, W.thirty, V(xba + 0.45, 0.95, -1.0), V(xba + 0.7, 0.92, -1.3)), tgt: move(t, W.from, W.thirty, V(xba + 0.6, 0.74, -2.5), V(xba + 0.72, 0.72, -2.5)), fov: 42 }), // close: his upper body over the toilet
        act: (t, f) => {
          const s = Math.sin(t * 10);
          f.kid.place(xba + 0.86, 0, -2.5); // beside the toilet, not behind its tank
          f.kid.pose({ expr: 'worried', armL: [0.28 + 0.05 * s, 0.12 + 0.15 * s, 0.1], armR: [0.1, -0.12, 0], legL: [0.16, -0.06], legR: [0.04, 0], handL: 'grip', handR: 'open', lean: 0.45 + 0.02 * s, bob: -0.05 });
        },
        grade: () => ({ sat: 0.35, warm: 0.25, exposure: 0.95 }),
      },
      {
        // to thirty days from bankruptcy
        id: 'callback: thirty days',
        fz: -0.4, a: W.thirty, b: W.chair, bg: '#1a0a0a',
        cam: (t) => ({ pos: move(t, W.thirty, W.chair, V(xca, 0.42, 1.1), V(xca, 0.42, 0.85)), tgt: V(xca, 0.5, -0.4), fov: 40 }),
        grade: () => ({ sat: 0.35, warm: 0.25, exposure: 0.75 }),
      },
      {
        // to the most powerful chair in tech: rising up to him in it
        id: 'the most powerful chair',
        fz: -2.1, a: W.chair, b: W.lost, bg: '#2a2e38',
        cam: (t) => ({ pos: move(t, W.chair, W.lost, V(xb, 1.3, 0.6), V(xb, 1.5, 0.2)), tgt: move(t, W.chair, W.lost, V(xb, 1.26, -2.1), V(xb, 1.32, -2.1)), fov: 42 }),
        act: (t, f) => {
          f.setToon(f.seatJ, T.JENSEN, 'smug', 1, 1.36);
          f.boardFaces(t, 'neutral');
        },
      },
      {
        // lost, and won back, in eleven days: the chair empties, the days run, he's back
        id: 'lost and won back',
        fz: -2.1, a: W.lost, b: W.rule, bg: '#2a2e38',
        cam: (t) => ({ pos: V(xb, 1.5, 0.2), tgt: V(xb, 1.32, -2.1), fov: 42 }), // above the table edge: faces, not a black band
        act: (t, f) => {
          f.boardFaces(t, 'neutral');
          if (t > W.won) f.setToon(f.seatJ, T.JENSEN, 'smile', 1, 1.36);
          else f.seatJ.visible = false;
        },
        grade: (t) => ({ flash: t > W.won ? 0.2 * Math.exp(-(t - W.won) * 6) : 0 }),
      },
      {
        // the rule, learned a long time ago, in a school he was never supposed to be in
        id: 'callback: the school',
        fz: -1.45, a: W.rule, b: W.take, bg: '#3a3450',
        cam: (t) => ({ pos: move(t, W.rule, W.take, V(xsc + 0.5, 1.2, 0.2), V(xsc + 0.88, 1.08, -0.55)), tgt: V(xsc + 0.9, 1.0, -1.45), fov: 44 }), // close on him, the school behind
        act: (t, f) => f.setToon(f.sKid, K.J9, t > W.school ? 'stern' : 'neutral', 0.72, 1.05),
        grade: () => ({ sat: 0.45, warm: 0.2, exposure: 0.92 }),
      },
      {
        // take the bad hand, trade it for leverage: the cards flip
        id: 'callback: the cards',
        a: W.take, b: W.cut, bg: '#0e2a1a',
        cam: (t) => ({ pos: move(t, W.take, W.cut, V(xcd, 1.7, 1.45), V(xcd, 1.55, 1.25)), tgt: V(xcd, 0, 0.05), fov: 42 }), // all five cards whole, under the title
        act: (t, f) => {
          const bad: [string, any][] = [['2', '♣'], ['7', '♦'], ['3', '♠'], ['9', '♥'], ['4', '♣']];
          const good: [string, any][] = [['A', '♠'], ['A', '♥'], ['A', '♦'], ['A', '♣'], ['K', '♠']];
          f.cards.forEach((m: THREE.Mesh, i: number) => {
            const k = remap(t, W.trade + i * 0.12, W.trade + i * 0.12 + 0.3);
            setMap(m, k > 0.5 ? C1.playingCard(...good[i]) : C1.playingCard(...bad[i]));
            m.rotation.set(-Math.PI / 2 + 0.25, 0, (i - 2) * 0.12);
            m.scale.x = Math.abs(Math.cos(k * Math.PI)) + 0.001;
            m.position.y = 0.02 + 0.12 * Math.sin(k * Math.PI);
          });
        },
        grade: () => ({ exposure: 0.62, sat: 1.05 }),
      },
      {
        // they can cut your pay; they can put you under oath
        id: 'they can cut your pay',
        fz: -1.4, a: W.cut, b: W.engine, bg: '#20140e',
        cam: frontCam(W.cut, W.engine, 0.3, -0.2),
        act: (t, f) => {
          front(() => 'stern')(t, f);
          if (t > W.oath2) {
            f.show(f.oathHand);
            f.oathHand.position.y = HEAD_SEATED - 0.33;
          }
        },
        grade: (t) => ({ flash: t > W.oath2 ? flashes(t, W.oath2, 3) : 0 }),
      },
      {
        // the engine the whole world runs on: the map fills with points
        id: 'the engine the world runs on',
        a: W.engine, b: W.cant, bg: '#1a4660',
        cam: (t) => {
          const p = this.mapAt(11, 14); // the map's middle: the whole world in frame
          return this.fitMap({ pos: move(t, W.engine, W.cant, V(p.x, p.y, 4.9), V(p.x, p.y, 5.6)), tgt: V(p.x, p.y, 0), fov: 44 });
        },
        act: (t, f) => {
          f.show(f.mapCard, f.mapOv);
          if (!f.redraw) return;
          C.drawEngineWorld(f.ov.c, 2048, 1024, easeOutCubic(remap(t, W.engine, W.cant)), f.world.proj);
          f.ov.t.needsUpdate = true;
        },
      },
      {
        // they still can't afford to let you go: the half-smile, held, then black
        id: 'they can\'t let you go',
        fz: -1.4, a: W.cant, b: W.end, bg: '#20140e',
        cam: frontCam(W.cant, W.end, 0.2, -0.45, 36),
        act: front((t) => (t > at('go') ? 'smug' : 'stern')),
        grade: (t) => ({ exposure: 1 - smoothstep(W.end - 1.4, W.end - 0.2, t) }),
      },
    ];
  }
}
