// 10-shot test: the messaging-app founder across his story, 10 locations, 6 times of day, wide / medium / close /
// over-the-shoulder / low angle, full body and upper body, subtle motion only (breathing, sway, one gesture).
import React from 'react';
import * as THREE from 'three';
import { ToonFilm, Shot, V, move, X } from '../_kit/toonfilm';
import { Callout, FilmDef } from '../../types';
import { Rig, STAND, Pose, walk, ARM, armAt } from '../../art/rig';
import * as Tn from '../../art/toon';
import { PAVEL, PAVEL_SUIT, PAVEL_BARE, STUDENT_A, ROOMMATE, BOARD_X, BOARD_Y, COP_A, COP_B } from '../../art/cast';
import { layer, alignDepth } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import * as D from '../../v2/sets/durov';
import { Plant } from '../../v2/lib/room';

const UNIT = 1 / A.PX_PER_M;
const CAM_Z = 9.4;
const CY = (A.FLOOR_Y - A.H / 2) * UNIT;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];
const SEAT = 0.46;
const LEN = 3; // seconds a shot
const S = (i: number) => X(i); // set i sits at x = i * 100 m
const px = (i: number, x: number) => S(i) + (x - A.W / 2) * UNIT;
const ss = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

// order = story order; each set with its time of day
const SETS: [D.SetCards, string][] = [
  [D.LectureSet('morning'), '#e6f2f6'], [D.DormSet('night'), '#0e1430'], [D.OfficeSet('noon'), '#cfe8f6'], [D.WindowSet('golden'), '#ffe2a8'],
  [D.BoardSet('dusk'), '#3a3a78'], [D.AirportSet('night'), '#0e1430'], [D.DubaiSet('morning'), '#b9dcf2'], [D.IceSet('dawn'), '#e9a3a0'],
  [D.TarmacSet('golden'), '#f0a860'], [D.ServerSet(), '#10141c'],
];

function fit(r: Rig, h: number) {
  r.pose(STAND); r.root.updateMatrixWorld(true);
  r.scale *= h / new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
  r.root.scale.setScalar(r.scale);
}
/** alive, never still: breathing bob, a slow sway, arms drifting a hair (amplitudes kept tiny on purpose) */
function alive(t: number, s: number): Partial<Pose> {
  const sw = 0.018 * Math.sin(t * 0.9 + s);
  return { bob: 0.005 * Math.sin(t * 2.3 + s), lean: 0.012 * Math.sin(t * 0.6 + s), armL: [0.07 + sw, -0.08, 0], armR: [0.07 - sw, -0.08, 0] };
}

class Film extends ToonFilm {
  declare pav: Rig; declare pavSuit: Rig; declare pavBare: Rig; declare stA: Rig; declare stB: Rig;
  declare bX: Rig; declare bY: Rig; declare copA: Rig; declare copB: Rig;
  declare planes: THREE.Mesh[]; declare held: THREE.Mesh;

  static async create(c: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    const f = new Film(c, o);
    const bottom = -(A.H - A.FLOOR_Y) * UNIT;
    for (const [i, [set]] of SETS.entries()) {
      f.scene.add(alignDepth(await layer(set.far, VB, S(i), bottom, 0, 1, UNIT), set.farZ ?? -6, S(i), CY, CAM_Z));
      f.scene.add(await layer(set.main, VB, S(i), bottom, 0, 1.5, UNIT));
    }
    // world props at true depths: bottom-centre at (x, y, z)
    const prop = async (el: React.ReactElement, w: number, h: number, x: number, z: number, y = 0, res = 2) => {
      const m = await layer(el, [-w / 2, -h, w, h], x, y, z, res, UNIT);
      f.scene.add(m);
      return m;
    };
    await prop(<g transform="scale(0.72)"><D.Lectern /></g>, 360, 340, S(0), 0.75);
    await prop(<g transform="scale(0.62)"><D.ChairBackProp /></g>, 260, 340, S(1), 1.3);
    await prop(<Plant s={2.2} seed={17} pot="#e8e4dc" />, 600, 700, px(2, 1500), 3.2);
    f.planes = [];
    for (let k = 0; k < 4; k++) f.planes.push(await prop(<D.MoneyPlane />, 160, 60, S(3), 1.5));
    f.held = await prop(<D.MoneyPlane />, 160, 60, S(3), 0);
    await prop(<D.BoardTable />, 1560, 260, S(4), 0.45);
    await prop(<D.Suitcase />, 180, 320, px(5, 1080), 0.15);
    await prop(<D.StandingDesk />, 540, 440, S(6), 1.1);
    await prop(<g transform="scale(0.8)"><D.IceTub /></g>, 720, 360, S(7), 0.45);
    f.core.collect(f.scene);
    return f;
  }

  build() {
    const r = (who: Tn.Toon, h: number) => { const x = this.rig(who, 0.5); fit(x, h); return x; };
    this.pav = r(PAVEL, 1.82); this.pavSuit = r(PAVEL_SUIT, 1.82); this.pavBare = r(PAVEL_BARE, 1.82);
    this.stA = r(STUDENT_A, 1.76); this.stB = r(ROOMMATE, 1.8);
    this.bX = r(BOARD_X, 1.76); this.bY = r(BOARD_Y, 1.78); this.copA = r(COP_A, 1.84); this.copB = r(COP_B, 1.8);
  }

  put(rg: Rig, x: number, z: number, expr: Tn.Expr, t: number, extra: Partial<Pose> = {}, y = 0) {
    rg.place(x, y, z);
    rg.pose({ ...STAND, ...alive(t, rg.scale * 13 + x), ...extra, expr: expr !== 'back' && this.blink(t, x * 3 + z) ? 'blink' : expr });
  }

  shots(): Shot<this>[] {
    const sh = (i: number, s: Omit<Shot<this>, 'a' | 'b' | 'bg'>): Shot<this> => ({ a: i * LEN, b: (i + 1) * LEN, bg: SETS[i][1], hand: 0.35, ...s });
    const T0 = (i: number) => i * LEN;
    const lerpCam = (i: number, p0: THREE.Vector3, p1: THREE.Vector3, g0: THREE.Vector3, g1: THREE.Vector3, fov: number) =>
      (t: number) => ({ pos: move(t, T0(i), T0(i) + LEN, p0, p1), tgt: move(t, T0(i), T0(i) + LEN, g0, g1), fov });
    return [
      // 1. lecture hall, morning: MEDIUM, behind the lectern, explaining (one hand comes up), students blurred in front
      sh(0, {
        id: 'lecture', fz: 0.45, ap: 3.2,
        cam: lerpCam(0, V(S(0) - 0.15, 1.6, 4.9), V(S(0), 1.58, 4.5), V(S(0), 1.45, 0.45), V(S(0), 1.45, 0.45), 26),
        act: (t, f) => {
          const u = t - T0(0);
          f.put(f.pav, S(0), 0.45, 'smug', t, { armR: armAt([[0.7, ARM.rest], [1.2, ARM.explain], [1.7, [0.38, -1.35, 0.4]], [2.2, ARM.explain], [2.7, ARM.rest]], u) });
          f.put(f.stA, S(0) - 0.78, 2.4, 'back', t); f.put(f.stB, S(0) + 0.82, 2.45, 'back', t);
        },
      }),
      // 2. dorm, night: OVER THE SHOULDER, seated with his back to us, coding (shoulders twitch with the typing)
      sh(1, {
        id: 'dorm', fz: 1.05, ap: 2.6, grade: () => ({ exposure: 0.95, warm: -0.04 }),
        cam: lerpCam(1, V(S(1) + 0.95, 1.78, 3.9), V(S(1) + 0.75, 1.72, 3.5), V(S(1) + 0.05, 1.12, 0), V(S(1), 1.12, 0), 30),
        act: (t, f) => {
          const k = 0.03 * Math.sin(t * 17) * Math.sin(t * 3.1);
          f.put(f.pav, S(1), 1.05, 'back', t, { armL: [0.1 + k, 0.25, 0], armR: [0.1 - k, 0.25, 0] }, SEAT - f.pav.legHeight);
        },
      }),
      // 3. the office, noon: WIDE, full body, a few steps across the floor, the camera tracking with him
      sh(2, {
        id: 'office', fz: 0.3, ap: 2.6,
        cam: lerpCam(2, V(px(2, 640), CY, 8.2), V(px(2, 1060), CY, 7.8), V(px(2, 640), CY, 0), V(px(2, 1060), CY, 0), 24),
        act: (t, f) => {
          const k = (t - T0(2)) / LEN;
          f.put(f.pav, px(2, 520 + 560 * k), 0.3, 'smile', t, walk(k * 3.2, 'smile'));
        },
      }),
      // 4. the window, golden hour: MEDIUM from the street, arm up with a paper plane, others drifting past the lens
      sh(3, {
        id: 'window', fz: -0.35, ap: 2.4, grade: () => ({ warm: 0.04 }),
        cam: lerpCam(3, V(S(3) + 0.3, 1.45, 5.0), V(S(3) + 0.05, 1.45, 4.5), V(S(3), 1.35, -0.35), V(S(3), 1.35, -0.35), 30),
        act: (t, f) => {
          const u = t - T0(3);
          // a real throw: cock it behind the head, hold, snap through (the release), follow through and drop
          const arm = armAt([[0.2, ARM.rest], [0.9, ARM.windup], [1.6, [2.2, 1.45, 0.55]], [1.85, ARM.release], [2.15, ARM.follow], [2.9, [0.5, -0.4, -0.1]]], u);
          f.put(f.pav, S(3) - 0.12, -0.35, u > 1.9 ? 'grin' : 'smug', t, { armR: arm, handR: u < 1.8 ? 'grip' : 'open' });
          f.pav.root.updateMatrixWorld(true);
          const h = f.pav.handWorld(1);
          const fly = ss(1.82, 2.9, u);
          f.held.position.set(h.x + 0.05 + fly * 1.6, h.y + 0.05 + fly * 0.4, h.z + 0.05 + fly * 0.5);
          f.held.rotation.z = 0.1 + fly * 0.2;
          f.planes.forEach((p, k) => {
            const w = (u * 0.5 + k * 0.27) % 1;
            p.position.set(S(3) - 2.2 + w * 4.4, 1.6 + k * 0.28 + Math.sin(u * 2 + k) * 0.06, 0.25 + k * 0.2);
            p.rotation.z = Math.sin(u * 1.5 + k) * 0.15;
          });
        },
      }),
      // 5. boardroom, dusk: CLOSE-UP, a stern face, the board blurred behind, a slow push in
      sh(4, {
        id: 'board', fz: 1.7, ap: 4.5, grade: () => ({ exposure: 0.97, warm: -0.02 }),
        cam: lerpCam(4, V(S(4) + 0.1, 1.62, 3.5), V(S(4), 1.6, 2.95), V(S(4), 1.56, 1.7), V(S(4), 1.56, 1.7), 26),
        act: (t, f) => {
          f.put(f.pavSuit, S(4) - 0.05, 1.7, t - T0(4) > 1.5 ? 'glare' : 'stern', t);
          f.put(f.bX, S(4) - 0.95, 0.18, 'smug', t); f.put(f.bY, S(4) + 0.9, 0.16, 'sideeye', t);
        },
      }),
      // 6. departures, night: LOW ANGLE, full body beside his suitcase, the board behind
      sh(5, {
        id: 'airport', fz: 0.15, ap: 2.6, grade: () => ({ exposure: 0.96 }),
        cam: lerpCam(5, V(px(5, 900), 0.42, 6.6), V(px(5, 960), 0.42, 6.1), V(px(5, 960), 1.3, 0), V(px(5, 980), 1.3, 0), 30),
        act: (t, f) => f.put(f.pav, px(5, 930), 0.15, t - T0(5) > 1.4 ? 'sideeye' : 'deadpan', t, { armR: [0.16, -0.05, 0] }),
      }),
      // 7. Dubai, morning: MEDIUM at the standing desk, a calm smile, an open hand while he talks
      sh(6, {
        id: 'dubai', fz: 0.75, ap: 2.2,
        cam: lerpCam(6, V(S(6) + 0.4, 1.45, 3.9), V(S(6) + 0.15, 1.45, 3.45), V(S(6), 1.36, 0.75), V(S(6), 1.36, 0.75), 26),
        act: (t, f) => {
          f.put(f.pav, S(6), 0.75, 'smile', t, { armR: armAt([[0.9, ARM.rest], [1.5, ARM.explain], [2.3, [0.42, -1.3, 0.45]]], t - T0(6)) });
        },
      }),
      // 8. ice bath, dawn: CLOSE, up to the shoulders in ice: a grimace that settles into calm
      sh(7, {
        id: 'ice', fz: 0.2, ap: 1.8, grade: () => ({ warm: 0.04 }),
        cam: lerpCam(7, V(S(7), 1.38, 2.6), V(S(7), 1.36, 2.25), V(S(7), 1.2, 0.2), V(S(7), 1.18, 0.2), 28),
        act: (t, f) => f.put(f.pavBare, S(7), 0.2, t - T0(7) < 1.6 ? 'grimace' : 'deadpan', t, { bob: 0.008 * Math.sin(t * 9) * (1 - ss(1.4, 2.2, t - T0(7))) }, -0.3),
      }),
      // 9. Paris airfield, sunset: WIDE, at the foot of the jet's stairs, two officers either side
      sh(8, {
        id: 'tarmac', fz: 0.3, ap: 2.8, grade: () => ({ warm: 0.07 }),
        cam: lerpCam(8, V(px(8, 760), CY, 8.6), V(px(8, 700), CY, 8.0), V(px(8, 700), CY, 0), V(px(8, 680), CY, 0), 26),
        act: (t, f) => {
          f.put(f.pavSuit, px(8, 600), 0.3, t - T0(8) > 1.3 ? 'shock' : 'sideeye', t);
          f.put(f.copA, px(8, 420), 0.25, 'stern', t); f.put(f.copB, px(8, 790), 0.25, 'stern', t);
        },
      }),
      // 10. the server hall, cold light: LOW ANGLE, full body, one arm up at the racks
      sh(9, {
        id: 'servers', fz: 0.2, ap: 2.6, grade: () => ({ exposure: 0.97, warm: -0.06 }),
        cam: lerpCam(9, V(S(9) + 0.45, 0.5, 6.6), V(S(9) + 0.2, 0.5, 5.9), V(S(9), 1.4, 0), V(S(9), 1.42, 0), 32),
        act: (t, f) => {
          const u = t - T0(9);
          f.put(f.pav, S(9), 0.2, u > 0.95 ? 'raised' : 'neutral', t, { armR: armAt([[0.5, ARM.rest], [1.0, [1.6, 1.2, 0.3]], [1.4, ARM.pointUp], [2.6, [2.4, 0.42, 0.2]]], u), handR: u > 1.1 ? 'fist' : 'open' });
        },
      }),
    ];
  }
}

const C = (i: number, title: string, place: string): Callout[] => [
  { a: i * LEN + 0.15, b: (i + 1) * LEN, kind: 'title', text: title, x: 0.075 + title.length * 0.0085, y: 0.1 },
  { a: i * LEN + 0.15, b: (i + 1) * LEN, kind: 'place', text: place, x: 0.95 - (place.length * 0.0165 + 0.04), y: 0.08 },
];
export const durov: FilmDef = {
  id: 'DurovTest', duration: 10 * LEN, words: [], width: 1920, height: 1080, noCaptions: true,
  callouts: [
    ...C(0, 'AGE 20', 'ST. PETERSBURG · 2005'), ...C(1, 'AGE 21', 'DORM · 2:50 AM'), ...C(2, '2010', 'THE NETWORK HQ'),
    ...C(3, '2012', 'ST. PETERSBURG'), ...C(4, '2014', 'THE BOARDROOM'), ...C(5, 'AGE 29', 'LEAVING RUSSIA'),
    ...C(6, '2017', 'DUBAI'), ...C(7, '6:00 AM', '1°C'), ...C(8, 'AUG 2024', 'PARIS'), ...C(9, '2025', '1,000,000,000 USERS'),
  ],
  create: (c, o) => Film.create(c, o),
};
