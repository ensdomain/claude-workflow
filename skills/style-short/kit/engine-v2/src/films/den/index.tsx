// "Two on a couch" scene test: young Pavel (16, plaid overshirt) and his brother Nikolai (19, striped tee) on the
// couch in their room at night. A slow two-shot push, then a close on each. Subtle motion only.
import * as THREE from 'three';
import { ToonFilm, Shot, move } from '../_kit/toonfilm';
import { frame, assertFraming, Subject, Size, FrameOpts } from '../_kit/framing';
import { Callout, FilmDef } from '../../types';
import { Rig, STAND, Pose, ARM, armAt, PX as RPX } from '../../art/rig';
import * as Tn from '../../art/toon';
import { PAVEL_TEEN, NIKOLAI } from '../../art/cast';
import { layer, alignDepth } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { DenSet, DenCouch, CoffeeTable, wallBoxes } from '../../v2/sets/den';
import { assertLayout, Box } from '../../v2/lib/layout';

const UNIT = 1 / A.PX_PER_M;
const ROOM = 0.8; // the wall card's scale (the room is pushed back by WALL_Z, so it is drawn a little bigger)
const WALL_Z = -1.1;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];
const SEAT = 0.47, ZP = 0.55, ZC = 0.4; // seat-top height, where they sit (z), the couch card just behind them
const PX = -0.42, NX = 0.42; // Pavel left, Nikolai right
const SET = DenSet('night');

function fit(r: Rig, h: number) {
  r.pose(STAND); r.root.updateMatrixWorld(true);
  r.scale *= h / new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
  r.root.scale.setScalar(r.scale);
}
/** sitting, never still: breathing, a slow sway, hands resting on the thighs */
function sitting(t: number, s: number): Partial<Pose> {
  const sw = 0.01 * Math.sin(t * 0.8 + s);
  const k = ARM.knees;
  return { bob: 0.004 * Math.sin(t * 2.2 + s), lean: 0.008 * Math.sin(t * 0.55 + s), armL: [k[0] + sw, k[1], k[2]], armR: [k[0] - sw, k[1], k[2]], foreL: 0.55, foreR: 0.55 };
}

class Film extends ToonFilm {
  declare pav: Rig; declare nik: Rig;
  // filled by shots(), which the base constructor runs (so no field initializer: it would wipe this after super())
  declare framing: { a: number; b: number; subs: Subject[]; size: Size; at: (t: number) => { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number } }[];

  static async create(c: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    const f = new Film(c, o);
    const u = UNIT * ROOM;
    const bottom = -(A.H - A.FLOOR_Y) * u;
    f.scene.add(alignDepth(await layer(SET.far, VB, 0, bottom, 0, 1, u), -4, 0, 1.2, 4));
    f.scene.add(await layer(SET.main, VB, 0, bottom, WALL_Z, 1.5, u)); // the wall a metre behind the couch: it reads smaller behind them, like a real room
    const prop = async (el: React.ReactElement, w: number, h: number, x: number, z: number, res = 3) => {
      const m = await layer(el, [-w / 2, -h, w, h], x, 0, z, res, UNIT);
      f.scene.add(m);
      return m;
    };
    await prop(<DenCouch dips={[PX / UNIT, NX / UNIT]} />, 640, 260, 0, ZC);
    await prop(<CoffeeTable />, 420, 220, 0.05, 1.45);
    f.core.collect(f.scene);
    assertLayout('den wall', wallBoxes());
    f.checkShots();
    return f;
  }

  /** fail loud if a callout covers a face at any moment of any shot (start, middle, end) */
  checkShots() {
    const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 200);
    const errs: string[] = [];
    for (const sh of this.shotList) for (const t of [sh.a + 0.25, (sh.a + sh.b) / 2, sh.b - 0.05]) {
      sh.act?.(t, this);
      const c = sh.cam(t);
      cam.fov = c.fov; cam.position.copy(c.pos); cam.lookAt(c.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const boxes: Box[] = [];
      for (const [name, rg] of [['pavel', this.pav], ['nikolai', this.nik]] as const) {
        const k = RPX * rg.scale, ctr = rg.root.position.clone().add(new THREE.Vector3(0, 1240 * k, 0));
        const a = ctr.clone().add(new THREE.Vector3(-230 * k, 300 * k, 0)).project(cam), b = ctr.clone().add(new THREE.Vector3(230 * k, -240 * k, 0)).project(cam);
        boxes.push({ name: `${name}'s face`, x: (a.x + 1) / 2, y: (1 - a.y) / 2, w: (b.x - a.x) / 2, h: (a.y - b.y) / 2 });
      }
      for (const co of callouts.filter((q) => t >= q.a && t <= q.b)) {
        const big = co.kind === 'place' ? 48 : 46, w = (Math.max(co.text.length * big * 0.64, (co.sub ?? '').length * 24 * 0.72) + 70) / 1920;
        const h = (big * 1.15 + (co.sub ? 34 : 0) + 28) / 1080;
        boxes.push({ name: `label '${co.text}'`, x: co.kind === 'place' ? co.x : co.x - w / 2, y: co.y - h / 2, w, h });
      }
      const o = boxes.length > 2 ? boxes : [];
      try { assertLayout(`shot ${sh.id} @${t.toFixed(2)}s`, o, 0.004); } catch (e) { errs.push((e as Error).message + ' | ' + o.map((q) => `${q.name} x${q.x.toFixed(2)}-${(q.x + q.w).toFixed(2)} y${q.y.toFixed(2)}-${(q.y + q.h).toFixed(2)}`).join(', ')); }
    }
    for (const fr of this.framing) for (const t of [fr.a, (fr.a + fr.b) / 2, fr.b]) {
      try { assertFraming(`${fr.size} @${t.toFixed(2)}s`, fr.at(t), fr.subs, fr.size); } catch (e) { errs.push((e as Error).message); }
    }
    if (errs.length) throw new Error(errs.join('\n'));
  }

  build() {
    this.pav = this.rig(PAVEL_TEEN, 0.5); fit(this.pav, 1.76);
    this.nik = this.rig(NIKOLAI, 0.5); fit(this.nik, 1.8);
  }

  sit(rg: Rig, x: number, expr: Tn.Expr, t: number, extra: Partial<Pose> = {}) {
    rg.sit(x, SEAT, ZP);
    rg.pose({ ...STAND, ...sitting(t, x * 7), ...extra, expr: this.blink(t, x * 5) ? 'blink' : expr });
  }

  shots(): Shot<this>[] {
    // framing by size (films/_kit/framing): upper body only, the camera comes to them; a push = a wider start frame
    const P: Subject = { rig: this.pav, x: PX, z: ZP, hip: SEAT + 0.02 }, N: Subject = { rig: this.nik, x: NX, z: ZP, hip: SEAT + 0.02 };
    const push = (a: number, b: number, subs: Subject[], size: Size, o: FrameOpts = {}) => {
      const f0 = frame(subs, size, { ...o, wider: 1.08 }), f1 = frame(subs, size, o);
      (this.framing ??= []).push({ a, b, subs, size, at: (t) => ({ pos: move(t, a, b, f0.pos, f1.pos), tgt: move(t, a, b, f0.tgt, f1.tgt), fov: f1.fov }) });
      return this.framing[this.framing.length - 1].at;
    };
    // the brother lifts one hand while he makes his point, then lets it drop
    const nikHand = (t: number) => {
      const up = Math.min(1, Math.max(0, (t - 1.1) / 0.4)) * Math.min(1, Math.max(0, (3.9 - t) / 0.4)); // the forearm lifts off the lap
      return { armR: armAt([[1.1, ARM.knees], [1.6, ARM.explain], [2.4, [0.36, -1.35, 0.4]], [3.4, ARM.explain], [3.9, ARM.knees]], t), foreR: 0.55 * (1 - up) };
    };
    return [
      // 1. TWO-SHOT, waist-up ('ms'): both on the couch, close to the lens, the poster wall behind; a slow push
      {
        id: 'twoshot', a: 0, b: 5, bg: '#141a34', hand: 0.35, fz: ZP, ap: 3.0, grade: () => ({ warm: 0.05, sat: 0.92 }),
        cam: push(0, 5, [P, N], 'ms', { lift: 0.04 }),
        act: (t, f) => {
          f.sit(f.pav, PX, t < 2.2 ? 'deadpan' : t < 3.8 ? 'sideeye' : 'smug', t);
          f.sit(f.nik, NX, t < 1.1 ? 'neutral' : t < 3.2 ? 'raised' : 'grin', t, nikHand(t));
        },
      },
      // 2. CLOSE on Nikolai: a sideways look that breaks into a smile
      {
        id: 'nik', a: 5, b: 7, bg: '#141a34', hand: 0.35, fz: ZP, ap: 3.2, grade: () => ({ warm: 0.05, sat: 0.92 }),
        cam: push(5, 7, [N], 'cu', { side: -0.12 }),
        act: (t, f) => {
          f.sit(f.nik, NX, t < 5.9 ? 'sideeye' : 'smile', t);
          f.sit(f.pav, PX, 'smug', t);
        },
      },
      // 3. CLOSE on Pavel: one eyebrow up, then the smirk
      {
        id: 'pav', a: 7, b: 9, bg: '#141a34', hand: 0.35, fz: ZP, ap: 3.2, grade: () => ({ warm: 0.05, sat: 0.92 }),
        cam: push(7, 9, [P], 'cu', { side: 0.12 }),
        act: (t, f) => {
          f.sit(f.pav, PX, t < 7.9 ? 'raised' : 'smug', t);
          f.sit(f.nik, NX, 'smile', t);
        },
      },
    ];
  }
}

const callouts: Callout[] = [
  { a: 0.2, b: 4.9, kind: 'box', text: 'CHAPTER II', x: 0.13, y: 0.09 },
  { a: 0.6, b: 4.9, kind: 'box', text: 'NIKOLAI', sub: 'YOUR BIG BROTHER', x: 0.7, y: 0.27, color: '#5a8ad8' },
  { a: 7.1, b: 8.9, kind: 'place', text: 'AGE 16', sub: 'ST. PETERSBURG · 2000', x: 0.06, y: 0.1 },
];
export const den: FilmDef = {
  id: 'DenTest', duration: 9, words: [], width: 1920, height: 1080, noCaptions: true, callouts, vignette: 0.45,
  create: (c, o) => Film.create(c, o),
};
