// The cold open of "What If You Were Born as Jensen Huang?": 2.5D. Every set is a diorama of flat drawn cards
// (art.ts) at different depths, each diorama far from the others (DX apart); the camera moves through them, so near
// cards slide past far ones (the parallax that makes flat art read as depth). All times come from the words.
import * as THREE from 'three';
import { Core, DEFAULT_GRADE, Grade } from '../../engine/core';
import { easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, lerp, noise1, remap, smoothstep } from '../../engine/util';
import { Word } from '../../types';
import words from './words.json';
import * as A from './art';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const WORDS = words as Word[];
function at(w: string, n = 0) {
  const hit = WORDS.filter((x) => x.w === w)[n];
  if (!hit) throw new Error(`coldopen: "${w}" (#${n}) is not in words.json`);
  return hit.s;
}
function endOf(w: string, n = 0) {
  return WORDS.filter((x) => x.w === w)[n].e;
}

// ---------------------------------------------------------------------------------------------- the cut points
const W = {
  open: 0,
  flash: at('Flashbulbs'),
  every: at('every'),
  what: at('What'),
  six: at('Six'),
  then: at('Then'),
  affair: at('affair'),
  chinese: at('Chinese'),
  smuggled: at('Smuggled'),
  resigned: at('resigned'),
  gave: at('gave'),
  and11: at('eleven') - 0.25,
  dollar: at('dollar'),
  so: at('So'),
  holding: at('holding'),
  almost: at('almost'),
  rewind: at('To'),
  jacket: at('Before', 0),
  billions: at('Before', 1),
  name: at('Before', 2),
  right: at('Right'),
  sperm: at('sperm'),
  end: endOf('life') + 2.0,
};
export const DURATION = W.end;

// ---------------------------------------------------------------------------------------------- shots
interface Cam { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; roll?: number }
interface Shot {
  id: string;
  a: number;
  b: number;
  bg: string; // clear colour
  cam: (t: number) => Cam;
  act?: (t: number, f: Film) => void;
  grade?: (t: number) => Partial<Grade>;
  hand?: number; // handheld wobble (1 = default)
  blur?: number; // motion-blur subframes at quality 1
}

function move(t: number, a: number, b: number, p0: THREE.Vector3, p1: THREE.Vector3, ease = easeInOutSine) {
  return p0.clone().lerp(p1, ease(remap(t, a, b)));
}
function shake(c: Cam, t: number, t0: number, amp: number, decay = 6) {
  if (t < t0) return c;
  const k = amp * Math.exp(-(t - t0) * decay);
  c.pos = c.pos.clone().add(V(noise1(t * 31, 41) * k, noise1(t * 29, 42) * k, 0));
  c.roll = (c.roll ?? 0) + noise1(t * 23, 43) * k * 0.4;
  return c;
}
/** A small aim wobble, so no shot is ever dead still. */
function handheld(c: Cam, t: number, k = 1) {
  const d = c.pos.distanceTo(c.tgt);
  const a = 0.004 * k;
  c.tgt = c.tgt.clone().add(V(noise1(t * 1.3, 21) * a * d, noise1(t * 1.1, 23) * a * d * 0.8, 0));
  c.roll = (c.roll ?? 0) + noise1(t * 0.9, 25) * 0.003 * k;
  return c;
}

// the dioramas, 100 m apart along x
const DX = 100;
const D = { back: 0, front: 1, stage: 2, desk: 3, hq: 4, ky: 5, globe: 6, race: 7 } as const;
const X = (d: number) => d * DX;

const SEAT_Y = 0.25; // a seated character's feet (legs hidden behind the table, the torso just above its top at 1.0 m)
const HEAD_SEATED = SEAT_Y + A.CH_H * (1 - 270 / 820); // the head's centre

function buildShots(): Shot[] {
  const xf = X(D.front);
  const xb = X(D.back);
  return [
    {
      // 0: through the doors into the hearing room; we see him from behind, the senators across the room
      id: 'doors open: the Senate',
      a: W.open, b: W.flash, bg: '#1a1410',
      cam: (t) => ({ pos: move(t, 0, W.flash, V(xb, 1.6, 5.4), V(xb + 0.15, 1.55, 1.7), easeInOutCubic), tgt: V(xb, 1.7, -6), fov: 42 }),
      act: (t, f) => {
        const k = easeInOutCubic(remap(t, 0.25, 1.9));
        f.doors[0].rotation.y = k * 1.7;
        f.doors[1].rotation.y = -k * 1.7;
        f.setChar(f.jensenBack, A.JENSEN, { face: 'none', arms: 'table', back: true });
        f.senators.forEach((m, i) => f.setChar(m, A.SENATORS[i], { face: i === 2 ? 'angry' : 'neutral', arms: 'table', look: (2 - i) * 0.4 }));
      },
    },
    {
      // 1: the flashbulbs: a front view of him at the witness table, photographers in the foreground
      id: 'flashbulbs: front, the witness table',
      a: W.flash, b: W.every, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.flash, W.every, V(xf + 0.35, 1.5, 2.9), V(xf + 0.15, 1.48, 2.3)), tgt: V(xf, 1.3, -1.4), fov: 38 }),
      act: (t, f) => {
        f.setChar(f.jensenFront, A.JENSEN, { face: f.blink(t) ? 'blink' : 'neutral', arms: 'table' });
        f.flashes(t, W.flash, 9);
      },
      grade: (t) => ({ flash: f_flashGrade(t, W.flash) }),
    },
    {
      // 2: the senators: push in on the centre one, who asks the question
      id: 'the dais: "What did you know?"',
      a: W.every, b: W.what + 0.55, bg: '#1a1410',
      cam: (t) => ({ pos: move(t, W.every, W.what + 0.55, V(xb, 2.15, -1.6), V(xb, 2.2, -4.0)), tgt: V(xb, 2.15, -6.6), fov: 40 }),
      act: (t, f) => {
        f.setChar(f.jensenBack, A.JENSEN, { face: 'none', arms: 'table', back: true });
        const talking = t > W.what && Math.floor(t * 8) % 2 === 0;
        f.senators.forEach((m, i) => f.setChar(m, A.SENATORS[i], { face: i === 2 ? (talking ? 'talk' : 'angry') : 'angry', arms: 'table', look: (2 - i) * 0.5 }));
      },
    },
    {
      // 3: his face: worried, a bead of sweat, a slow push
      id: 'close-up: worried',
      a: W.what + 0.55, b: W.six, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.what + 0.55, W.six, V(xf, HEAD_SEATED + 0.05, 1.2), V(xf, HEAD_SEATED + 0.03, 0.75)), tgt: V(xf, HEAD_SEATED - 0.05, -1.4), fov: 34 }),
      act: (t, f) => {
        f.setChar(f.jensenFront, A.JENSEN, { face: 'worried', arms: 'table', sweat: true, look: -0.3 });
        f.flashes(t, W.what, 2);
      },
    },
    {
      // 4: six weeks ago: the keynote stage, arms up, the screen counting to five trillion
      id: 'keynote: the king of AI',
      a: W.six, b: W.then, bg: '#05070c',
      hand: 0.6,
      cam: (t) => ({ pos: move(t, W.six, W.then, V(X(D.stage), 0.9, 6.0), V(X(D.stage) + 0.3, 1.7, 2.4), easeInOutCubic), tgt: V(X(D.stage), 2.3, -4), fov: 44 }),
      act: (t, f) => {
        f.setChar(f.stageJensen, A.JENSEN, { face: 'smile', arms: 'up' }, 1.35);
        f.stageJensen.scale.y *= 1 + 0.02 * Math.sin(t * 6); // a little bounce
        const v = lerp(1, 5, easeOutCubic(remap(t, W.six + 2.4, W.six + 5.2)));
        f.drawScreen(v, t);
      },
    },
    {
      // 5: the story breaks: newspapers slam onto a desk, one per beat
      id: 'headlines slam down',
      a: W.then, b: W.resigned, bg: '#2a1a10',
      cam: (t) => {
        let c: Cam = { pos: move(t, W.then, W.resigned, V(X(D.desk), 2.7, 1.2), V(X(D.desk) + 0.2, 2.65, 0.5)), tgt: V(X(D.desk) + 0.05, 2.7, -3), fov: 42 };
        for (const tt of [W.affair, W.chinese, W.smuggled]) c = shake(c, t, tt + 0.18, 0.06);
        return c;
      },
      act: (t, f) => {
        [W.affair, W.chinese, W.smuggled].forEach((tt, i) => {
          const m = f.papers[i];
          const k = remap(t, tt - 0.05, tt + 0.2);
          m.visible = t > tt - 0.05;
          const base = f.paperRest[i];
          m.position.set(base.x, base.y, lerp(1.0, base.z, easeInOutCubic(k)));
          m.rotation.z = base.r + (1 - k) * 0.5;
        });
      },
      grade: (t) => ({ sat: lerp(1.2, 0.9, smoothstep(W.then, W.resigned, t)) }),
    },
    {
      // 6: he resigns: walks out of headquarters with a box, no jacket; the cost pops up
      id: 'HQ: walking out',
      a: W.resigned, b: W.and11, bg: '#6a8ab8',
      cam: (t) => {
        const p = f_walk(t);
        return { pos: V(p.x + 0.4, 1.3, p.z + 3.4), tgt: V(p.x, 1.1, p.z - 2), fov: 40 };
      },
      act: (t, f) => {
        const p = f_walk(t);
        f.setChar(f.walker, A.JENSEN_SHIRT, { face: 'sad', arms: 'box', look: -0.2 });
        f.walker.position.set(p.x, Math.abs(Math.sin(t * 6.5)) * 0.04, p.z);
        f.walker.rotation.z = 0.03 * Math.sin(t * 6.5);
        f.pop(f.lossLabel, t, W.gave + 0.4, V(p.x + 0.95, 2.05, p.z - 0.4), 0.9);
        f.pop(f.dateLabel, t, W.resigned + 0.2, V(p.x - 1.3, 2.35, p.z - 1.2), 0.8);
      },
      grade: () => ({ sat: 0.75 }),
    },
    {
      // 7: eleven days later: back at the table, a single dollar floats down in front of him
      id: 'the $1 floats down',
      a: W.and11, b: W.so, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.and11, W.so, V(xf - 0.25, 1.42, 2.4), V(xf - 0.1, 1.38, 1.7)), tgt: V(xf, 1.25, -1.4), fov: 38 }),
      act: (t, f) => {
        const landed = t > W.dollar + 0.5;
        f.setChar(f.jensenFront, A.JENSEN, { face: landed ? 'smug' : f.blink(t) ? 'blink' : 'neutral', arms: 'table', look: landed ? 0 : 0.5 });
        const k = remap(t, W.dollar - 1.6, W.dollar + 0.5);
        const b = f.bill;
        b.visible = true;
        b.position.set(xf + 0.35 + 0.25 * Math.sin(k * 7), lerp(2.6, 1.04, easeInOutSine(k)), -0.7);
        b.rotation.set(lerp(0, -1.35, smoothstep(0.85, 1, k)), 0, 0.35 * Math.sin(k * 7) * (1 - k));
      },
    },
    {
      // 8: the kid in Kentucky, scrubbing toilets
      id: 'Kentucky: the toilet brush',
      a: W.so, b: W.holding, bg: '#d8efe6',
      cam: (t) => ({ pos: move(t, W.so, W.holding, V(X(D.ky) - 0.5, 1.05, 1.6), V(X(D.ky) - 0.15, 1.0, 0.7)), tgt: V(X(D.ky), 0.95, -2.5), fov: 40 }),
      act: (t, f) => {
        f.setChar(f.kid, A.KID_KY, { face: 'worried', arms: 'brush', sweat: true }, 0.95); // round 1: 0.72 was lost among the toilets
        f.kid.rotation.z = 0.05 * Math.sin(t * 9); // scrubbing
        f.pop(f.kyLabel, t, W.so + 1.6, V(X(D.ky) - 0.95, 1.75, -2.2), 1.25);
        f.pop(f.ageLabel, t, W.so + 2.3, V(X(D.ky) + 0.8, 1.45, -2.2), 1.3);
      },
    },
    {
      // 9: the grown man holding the AI economy: a glowing globe of circuits, which cracks
      id: 'the globe in his hands',
      a: W.holding, b: W.rewind, bg: '#03050a',
      cam: (t) => shake({ pos: move(t, W.holding, W.rewind, V(X(D.globe), 1.1, 2.6), V(X(D.globe), 1.0, 1.4)), tgt: V(X(D.globe), 0.95, -2.4), fov: 40 }, t, W.almost + 0.3, 0.07, 3),
      act: (t, f) => {
        const cracked = t > W.almost + 0.3;
        f.setChar(f.globeJensen, A.JENSEN, { face: cracked ? 'shock' : 'smug', arms: 'forward' });
        f.globe.rotation.y = t * 0.6;
        (f.globe.material as THREE.MeshBasicMaterial).map = cracked ? f.globeTex[1] : f.globeTex[0];
        (f.globeGlow.material as THREE.MeshBasicMaterial).color.set(cracked ? '#ff3040' : '#46ff8a');
      },
      grade: (t) => ({ flash: 0.5 * (1 - smoothstep(W.almost + 0.3, W.almost + 0.6, t)) * (t > W.almost + 0.3 ? 1 : 0) }),
    },
    {
      // 10: REWIND: back at the witness table, the tape runs backwards; he grows younger on each "Before"
      id: 'rewind: four ages',
      a: W.rewind, b: W.right, bg: '#20140e',
      blur: 4,
      cam: (t) => {
        const k = remap(t, W.rewind, W.right);
        return shake({ pos: V(xf + 0.1 * Math.sin(t * 13), 1.35, lerp(1.5, 2.1, easeInOutCubic(k))), tgt: V(xf, 1.25, -1.4), fov: 40, roll: 0.03 * Math.sin(t * 31) }, t, W.rewind, 0.03, 0.2);
      },
      act: (t, f) => {
        let who: A.Look = A.JENSEN;
        let s = 1;
        let y = SEAT_Y;
        if (t > W.name) [who, s, y] = [A.BABY, 0.55, 1.0];
        else if (t > W.billions) [who, s, y] = [A.KID, 0.72, 0.5];
        else if (t > W.jacket) [who, s, y] = [A.TEEN, 0.9, 0.35];
        f.setChar(f.jensenFront, who, { face: who === A.BABY ? 'smile' : 'shock', arms: 'table' }, s);
        f.jensenFront.position.y = y;
        const year = Math.round(
          t < W.jacket ? lerp(2026, 1993, remap(t, W.rewind, W.jacket)) : t < W.billions ? lerp(1993, 1978, remap(t, W.jacket, W.billions)) : t < W.name ? lerp(1978, 1972, remap(t, W.billions, W.name)) : lerp(1972, 1963, remap(t, W.name, W.name + 1.2)),
        );
        f.overlay(year, t);
      },
      grade: () => ({ sat: 0.6, contrast: 1.15 }),
    },
    {
      // 11: "you're not a CEO, not even a baby": a dive down into the glowing circuit board
      id: 'dive into the circuit board',
      a: W.right, b: W.sperm, bg: '#000000',
      cam: (t) => ({ pos: move(t, W.right, W.sperm, V(X(D.race) + 1, 0.4, 9), V(X(D.race) - 1.5, 0.2, -0.6), easeInOutCubic), tgt: V(X(D.race) - 1.5, 0, -12), fov: 42 }),
      act: (t, f) => f.race(W.sperm),
      grade: (t) => ({ lift: 0, flash: 0.6 * (1 - smoothstep(W.right, W.right + 0.3, t)) }),
    },
    {
      // 12: the race: he swims past CPU, 3dfx and Intel to the golden wafer, then a white flash
      id: 'the race to the wafer',
      a: W.sperm, b: W.end, bg: '#000000',
      cam: (t) => {
        const h = f_heroX(t);
        return { pos: V(h + 1.0, 0.1, -1.6), tgt: V(h + 1.4, 0, -6.4), fov: 40 };
      },
      act: (t, f) => f.race(t),
      grade: (t) => ({ flash: smoothstep(W.end - 0.55, W.end - 0.1, t) * 1.2 }),
    },
  ];
}

/** Where he walks out of HQ: from the doors towards the camera. */
function f_walk(t: number) {
  const k = remap(t, W.resigned, W.and11);
  return { x: X(D.hq) + lerp(0.2, -0.1, k), z: lerp(-5.6, -2.4, k) };
}
/** The hero swimmer's x in the race. */
function f_heroX(t: number) {
  return X(D.race) - 2 + (t - W.sperm) * 2.4;
}
function f_flashGrade(t: number, t0: number) {
  // a few full-frame flashes in the first seconds
  let v = 0;
  for (const dt of [0.15, 0.75, 1.3, 1.9]) v = Math.max(v, 0.55 * Math.exp(-Math.max(0, t - t0 - dt) * 14) * (t > t0 + dt ? 1 : 0));
  return v;
}

// ---------------------------------------------------------------------------------------------- the film
export class Film {
  core: Core;
  scene = new THREE.Scene();
  shots = buildShots();
  doors: THREE.Mesh[] = [];
  senators: THREE.Mesh[] = [];
  jensenBack!: THREE.Mesh;
  jensenFront!: THREE.Mesh;
  stageJensen!: THREE.Mesh;
  walker!: THREE.Mesh;
  kid!: THREE.Mesh;
  globeJensen!: THREE.Mesh;
  globe!: THREE.Mesh;
  globeGlow!: THREE.Mesh;
  globeTex: THREE.Texture[] = [];
  papers: THREE.Mesh[] = [];
  paperRest: { x: number; y: number; z: number; r: number }[] = [];
  bill!: THREE.Mesh;
  flashCards: THREE.Mesh[] = [];
  lossLabel!: THREE.Mesh;
  dateLabel!: THREE.Mesh;
  kyLabel!: THREE.Mesh;
  ageLabel!: THREE.Mesh;
  swimmers: { m: THREE.Mesh; kind: string; y: number; z: number; speed: number; x0: number }[] = [];
  screen = A.liveTex(1600, 700);
  ov = A.liveTex(960, 540);
  ovMesh!: THREE.Mesh;
  private redraw = true;
  private curT = 0;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Film(canvas, o);
  }

  private constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    this.core = new Core(canvas, o);
    this.build();
    this.core.collect(this.scene);
  }

  // ---------------------------------------------------------------- building blocks
  /** A flat card: w x h metres, its pivot at the bottom centre (or the centre), facing +z. */
  card(map: THREE.Texture | null, w: number, h: number, x: number, y: number, z: number, o: { center?: boolean; additive?: boolean; color?: string } = {}) {
    const g = new THREE.PlaneGeometry(w, h);
    if (!o.center) g.translate(0, h / 2, 0);
    const m = new THREE.MeshBasicMaterial({
      map, color: o.color ?? '#ffffff', transparent: true, alphaTest: o.additive ? 0 : 0.02,
      depthWrite: !o.additive, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide, fog: false,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    return mesh;
  }
  /** A character card (an adult is A.CH_W x A.CH_H), feet at (x, y, z). */
  charCard(x: number, y: number, z: number) {
    return this.card(null, A.CH_W, A.CH_H, x, y, z);
  }
  /** Show a character in a pose on a card, at a scale, breathing a little. */
  setChar(m: THREE.Mesh, L: A.Look, P: A.Pose, s = 1) {
    (m.material as THREE.MeshBasicMaterial).map = A.character(L, P);
    (m.material as THREE.MeshBasicMaterial).needsUpdate = true;
    m.scale.set(s, s * (1 + 0.012 * Math.sin(this.curT * 2.4 + m.id)), 1);
  }
  blink(t: number) {
    return (t + 0.7) % 3.3 < 0.1;
  }
  /** Pop a label in (an overshoot scale) at t0, then hold. */
  pop(m: THREE.Mesh, t: number, t0: number, p: THREE.Vector3, s: number) {
    const k = remap(t, t0, t0 + 0.35);
    m.visible = t > t0;
    m.position.copy(p);
    m.scale.setScalar(Math.max(0.001, s * easeOutBack(k)));
  }
  /** Photographers' flashes: bursts at seeded times after t0. */
  flashes(t: number, t0: number, n: number) {
    this.flashCards.forEach((m, i) => {
      const ti = t0 + ((i * 0.618) % 1) * 2.4 + (i >= n ? 99 : 0);
      const k = t - ti;
      m.visible = k > 0 && k < 0.18;
      if (m.visible) m.scale.setScalar(1 - k * 3);
    });
  }

  // ---------------------------------------------------------------- the sets
  private build() {
    const s = this.scene;
    // ---- D.back: the hearing room seen from behind him, towards the senators
    {
      const x = X(D.back);
      this.card(A.senateWall(), 16, 9, x, -0.6, -9.5);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: A.carpet(), fog: false }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0, -2);
      s.add(floor);
      for (let i = 0; i < 5; i++) this.senators.push(this.charCard(x - 4.4 + i * 2.2, 1.0, -6.6));
      this.card(A.dais(), 14, 2.45, x, -0.55, -6.0);
      this.card(A.witnessTable(false), 4.2, 1.0, x, 0, -1.0);
      this.card(A.mics(), 1.6, 0.8, x, 0.98, -1.1);
      this.jensenBack = this.charCard(x, SEAT_Y, -0.45);
      // the doors, hinged at their outer edges
      for (const side of [-1, 1]) {
        const g = new THREE.PlaneGeometry(1.7, 3.4);
        g.translate((-side * 1.7) / 2, 1.7, 0);
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: A.doorLeaf(), side: THREE.DoubleSide, fog: false }));
        m.position.set(x + side * 1.7, 0, 3.4);
        s.add(m);
        this.doors.push(m);
      }
      (this.card(null, 20, 9, x, 0, 3.39, { color: '#2a1a10' }) as THREE.Mesh<THREE.BufferGeometry>).geometry = (() => {
        // the wall around the doorway: a frame with a hole
        const sh = new THREE.Shape();
        sh.moveTo(-10, -1);
        sh.lineTo(10, -1);
        sh.lineTo(10, 8);
        sh.lineTo(-10, 8);
        sh.closePath();
        const hole = new THREE.Path();
        hole.moveTo(-1.7, 0);
        hole.lineTo(1.7, 0);
        hole.lineTo(1.7, 3.4);
        hole.lineTo(-1.7, 3.4);
        hole.closePath();
        sh.holes.push(hole);
        return new THREE.ShapeGeometry(sh);
      })();
    }
    // ---- D.front: the witness table from the front, the public gallery behind, photographers in front
    {
      const x = X(D.front);
      this.card(null, 18, 10, x, -1, -7.6, { color: '#4a2a18' });
      this.card(A.gallery(), 14, 5.1, x, -0.6, -6.0);
      this.jensenFront = this.charCard(x, SEAT_Y, -1.4);
      this.card(A.witnessTable(true), 4.2, 1.0, x, 0, -0.8);
      const mic = this.card(A.mics(), 1.0, 0.5, x + 0.62, 0.98, -0.75);
      mic.rotation.y = -0.1;
      this.card(A.photographer(false), 1.1, 1.32, x - 1.35, -0.35, 0.9);
      this.card(A.photographer(true), 1.1, 1.32, x + 1.45, -0.4, 1.0);
      const fb = A.flashBurst();
      for (let i = 0; i < 9; i++) {
        const m = this.card(fb, 1.4, 1.4, x + Math.sin(i * 2.3) * 2.4, 1.2 + Math.cos(i * 1.7) * 0.6, -3 + (i % 3) * 1.6, { center: true, additive: true });
        m.visible = false;
        this.flashCards.push(m);
      }
      this.bill = this.card(A.dollarBill(), 0.6, 0.255, x, 2, -0.7, { center: true });
      this.bill.visible = false;
    }
    // ---- D.stage: the keynote
    {
      const x = X(D.stage);
      this.card(A.stageBack(), 18, 10.1, x, -1.5, -8);
      this.card(this.screen.t, 6.4, 2.8, x, 3.55, -6.5); // round 2: at 2.4 his head covered the number
      this.stageJensen = this.charCard(x, 0.9, -2.6); // round 1: at 0.6 the crowd hid him
      this.card(A.stageLip(), 16, 2.5, x, -1.6, -2.2);
      this.card(A.crowd(), 16, 4.33, x, -2.15, 0.6);
      this.card(A.glow('#76ff8c'), 6, 6, x, 1.2, -2.8, { center: true, additive: true });
    }
    // ---- D.desk: newspapers on a desk
    {
      const x = X(D.desk);
      this.card(A.desk(), 9.6, 5.4, x, 0, -3.0);
      const heads: [string, string][] = [['CEO AFFAIR REVEALED', 'Board in crisis talks'], ['CHINESE SPY PROBE', 'Ex-executive under investigation'], ['SMUGGLED SUPERCHIPS', 'AI chips diverted to China, prosecutors say']];
      const rest = [{ x: x - 1.05, y: 2.75, z: -2.98, r: -0.12 }, { x: x + 0.15, y: 2.85, z: -2.96, r: 0.07 }, { x: x + 1.05, y: 2.6, z: -2.94, r: -0.04 }];
      heads.forEach(([h, sub], i) => {
        const m = this.card(A.newspaper(h, sub, i + 1), 1.4, 1.79, rest[i].x, rest[i].y, rest[i].z, { center: true });
        m.visible = false;
        this.papers.push(m);
      });
      this.paperRest = rest;
    }
    // ---- D.hq: walking out of headquarters
    {
      const x = X(D.hq);
      this.card(A.hqFront(), 18, 10.1, x, -1.6, -8);
      const walk = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ color: '#9a9aa2', fog: false }));
      walk.rotation.x = -Math.PI / 2;
      walk.position.set(x, 0, -2);
      s.add(walk);
      this.walker = this.charCard(x, 0, -5);
      const loss = A.tex(900, 220, (c) => {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.roundRect(10, 10, 880, 200, 30);
        c.fill();
        c.lineWidth = 10;
        c.strokeStyle = A.INK;
        c.stroke();
        c.fillStyle = '#d0202e';
        c.font = '900 92px Inter';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('−$189,000,000', 450, 92);
        c.fillStyle = A.INK;
        c.font = '800 36px Inter';
        c.fillText('IN STOCK, FORFEITED', 450, 170);
      });
      this.lossLabel = this.card(loss, 1.6, 0.39, x, 0, 0, { center: true });
      this.dateLabel = this.card(A.label('NOV 11, 2026', 'RESIGNS'), 1.25, 0.39, x, 0, 0, { center: true });
    }
    // ---- D.ky: the bathroom in Kentucky
    {
      const x = X(D.ky);
      this.card(A.bathroom(), 12, 6.75, x, -1.2, -4.0);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: '#8aa69c', fog: false }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0, -2);
      s.add(floor);
      this.kid = this.charCard(x + 0.1, 0, -2.5);
      this.kyLabel = this.card(A.label('ONEIDA, KENTUCKY', 'Boarding school, 1973'), 1.5, 0.47, x, 0, 0, { center: true });
      this.ageLabel = this.card(A.label('AGE 9'), 0.8, 0.19, x, 0, 0, { center: true });
    }
    // ---- D.globe: the AI economy in his hands
    {
      const x = X(D.globe);
      this.card(A.stars(), 20, 11.25, x, -4, -10);
      this.card(A.glow('#24408a'), 2.4, 2.4, x, 1.1, -2.75, { center: true, additive: true }); // round 1: a rim so the jacket reads on space
      this.globeJensen = this.charCard(x, 0, -2.6);
      this.globeTex = [A.circuitGlobe(false), A.circuitGlobe(true)];
      this.globeGlow = this.card(A.glow('#ffffff'), 1.5, 1.5, x, 0.55, -2.45, { center: true, additive: true });
      this.globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 48, 24), new THREE.MeshBasicMaterial({ map: this.globeTex[0], fog: false }));
      this.globe.position.set(x, 0.55, -2.25); // round 1: at 0.95 it hid his face
      s.add(this.globe);
    }
    // ---- D.race: the circuit board and the swimmers
    {
      const x = X(D.race);
      this.card(A.circuitBoard(), 24, 13.5, x + 4, -6.75, -14);
      this.card(null, 300, 300, x, -150, -15, { color: '#000000' }); // round 2: the void round the board read grey
      this.card(A.waferEgg(), 3.6, 3.6, x + 10.5, 0, -7.2, { center: true });
      this.card(A.glow('#ffd860'), 7, 7, x + 10.5, 0, -7.3, { center: true, additive: true });
      const specs: [string, number, number, number, number][] = [
        ['CPU', 0.75, -6.4, 1.55, -0.6],
        ['3dfx', -0.7, -6.6, 1.7, 0.3],
        ['Intel', 0.05, -7.0, 1.6, 1.4],
        ['hero', -0.05, -6.0, 2.4, 0],
      ];
      for (const [kind, y, z, speed, x0] of specs) {
        const m = this.card(null, 3.0, 1.2, x, y, z, { center: true }); // round 1: 2.0 wide read small
        this.swimmers.push({ m, kind, y, z, speed, x0 });
      }
      this.card(A.glow('#46ff8a'), 1.6, 1.6, x, 0, -6.05, { center: true, additive: true }).name = 'heroGlow';
    }
    // ---- the rewind overlay: a plane held just in front of the lens
    this.ovMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.ov.t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    this.ovMesh.renderOrder = 999;
    this.ovMesh.frustumCulled = false;
    this.ovMesh.visible = false;
    s.add(this.ovMesh);
  }

  // ---------------------------------------------------------------- per-frame pieces
  /** The keynote screen: the market cap counting up. */
  drawScreen(trillions: number, t: number) {
    if (!this.redraw) return;
    const { c, cv, t: tx } = this.screen;
    c.fillStyle = '#050a08';
    c.fillRect(0, 0, cv.width, cv.height);
    c.strokeStyle = '#46ff8a';
    c.lineWidth = 10;
    c.strokeRect(10, 10, cv.width - 20, cv.height - 20);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#46ff8a';
    c.font = '900 80px Inter';
    c.fillText('NVIDIA  MARKET CAP', 800, 140);
    const v = Math.round(trillions * 1000) * 1e9;
    c.fillStyle = '#ffffff';
    c.font = '900 150px Inter';
    c.fillText('$' + v.toLocaleString('en-US'), 800, 380);
    c.fillStyle = '#46ff8a';
    c.font = '800 60px Inter';
    c.fillText(trillions >= 4.99 ? '▲ FIVE TRILLION DOLLARS' : '▲', 800, 560 + Math.sin(t * 8) * 4);
    tx.needsUpdate = true;
  }
  /** The tape-rewind overlay: scanlines, a rolling tracking band, "◀◀ REWIND" and the year. */
  overlay(year: number, t: number) {
    const cam = this.core.camera;
    const d = 0.5;
    const h = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    this.ovMesh.visible = true;
    this.ovMesh.position.copy(cam.position).add(cam.getWorldDirection(V(0, 0, 0)).multiplyScalar(d));
    this.ovMesh.quaternion.copy(cam.quaternion);
    this.ovMesh.scale.set(h * cam.aspect, h, 1);
    if (!this.redraw) return;
    const { c, cv, t: tx } = this.ov;
    c.clearRect(0, 0, cv.width, cv.height);
    c.fillStyle = 'rgba(0,0,0,0.2)';
    for (let y = 0; y < cv.height; y += 4) c.fillRect(0, y, cv.width, 2);
    const band = ((t * 700) % (cv.height + 100)) - 50;
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.fillRect(0, cv.height - band, cv.width, 18);
    c.font = '900 44px Inter';
    c.textBaseline = 'top';
    c.lineWidth = 6;
    c.strokeStyle = 'rgba(0,0,0,0.7)';
    c.fillStyle = '#e0e0e0';
    if (Math.floor(t * 4) % 2 === 0) {
      c.strokeText('◀◀ REWIND', 36, 30);
      c.fillText('◀◀ REWIND', 36, 30);
    }
    c.font = '900 64px Inter';
    c.textAlign = 'right';
    c.strokeText(String(year), cv.width - 36, 26);
    c.fillText(String(year), cv.width - 36, 26);
    c.textAlign = 'left';
    tx.needsUpdate = true;
  }
  /** The race at time t: every swimmer at its x, its tail at one of four phases. */
  race(t: number) {
    const u = Math.max(0, t - W.sperm);
    const x0 = X(D.race) - 2;
    for (const sw of this.swimmers) {
      const x = x0 + sw.x0 + u * sw.speed;
      sw.m.position.set(x, sw.y + 0.05 * Math.sin(t * 5 + sw.x0), sw.z);
      (sw.m.material as THREE.MeshBasicMaterial).map = A.swimmer(sw.kind, Math.floor(t * 15 + sw.x0 * 3) % 4);
      (sw.m.material as THREE.MeshBasicMaterial).needsUpdate = true;
    }
    const hero = this.swimmers[3].m;
    const g = this.scene.getObjectByName('heroGlow')!;
    g.position.set(hero.position.x + 0.3, hero.position.y, hero.position.z - 0.05);
  }

  // ---------------------------------------------------------------- frames
  private shotAt(t: number) {
    return this.shots.find((s) => t >= s.a && t < s.b) ?? this.shots[this.shots.length - 1];
  }

  private render(shot: Shot, t: number, weight: number) {
    const cam = handheld(shot.cam(t), t, shot.hand ?? 1);
    const q = this.core.camera;
    q.fov = cam.fov;
    q.updateProjectionMatrix();
    q.position.copy(cam.pos);
    q.up.set(0, 1, 0);
    q.lookAt(cam.tgt);
    if (cam.roll) q.rotateZ(cam.roll);
    q.updateMatrixWorld();
    this.curT = t;
    this.ovMesh.visible = false;
    shot.act?.(t, this);
    this.scene.updateMatrixWorld();
    this.core.view(this.scene, weight, { clear: new THREE.Color(shot.bg), ink: 0, inkFar: 60, bloom: 0.25, bloomThreshold: 1.0 });
  }

  /** Draw the frame at t seconds. quality 0: one subframe; 1: motion blur (subframes across half a frame). */
  frame(t: number, fps: number, quality: number) {
    const shot = this.shotAt(t);
    const n = quality > 0 ? shot.blur ?? 3 : 1;
    const shutter = 0.5 / fps;
    this.core.begin();
    this.core.setLayer(0);
    for (let i = 0; i < n; i++) {
      this.redraw = i === 0;
      const tt = n > 1 ? Math.max(shot.a, Math.min(shot.b - 1e-4, t + ((i + 0.5) / n - 0.5) * shutter)) : t;
      this.render(shot, tt, 1 / n);
    }
    // the look: a warm, saturated cartoon grade (ACES flattens flat colours, so saturation and exposure go up)
    const g: Grade = { ...DEFAULT_GRADE, exposure: 1.18, sat: 1.28, contrast: 1.04, lift: 0.03, ...(shot.grade ? shot.grade(t) : {}) };
    this.core.finish(g);
  }

  dispose() {
    this.core.dispose();
  }
}
