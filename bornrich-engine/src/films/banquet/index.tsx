// Location test: Archduke Sigismund's banquet hall, Innsbruck. A slow push down the wrecked feast toward the fire;
// Sigismund at the head of the table chest-up with the fireplace beside him; then a diagonal across the table to the
// snowy windows. Seated = rig.sit, legs hidden by the table.
// Depth: back wall with the fireplace and a flickering fire card, the window wall and the left wall turned to run
// down the hall, a real floor and a face-down timber ceiling, cross beams on braces, chandeliers, the table in 3D
// (top laid flat, sides turned, near end standing), billboard chairs, chests and table things, near pillars (wide).
import * as THREE from 'three';
import { ToonFilm, Shot, move } from '../_kit/toonfilm';
import { frame, assertFraming, Subject } from '../_kit/framing';
import { FilmDef } from '../../types';
import { Rig, STAND, Pose, ARM } from '../../art/rig';
import { SIGISMUND } from '../../art/cast';
import { layer } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { HALL, TABLE, BackWall, WindowWall, LeftWall, HallFloor, Ceiling, CrossBeam, Chandelier, TableTop, TableSide, TableEnd, TableItem, SideChair, HeadChair, Chest, FallenChair, Fire, NearPillar } from '../../v2/sets/banquet';

const M = A.PX_PER_M, UNIT = 1 / M;
const HAZE = 0; // smoke haze (FogExp2 density); 0 = off. A test, waiting on the user's before/after verdict
const CX = (HALL.left + HALL.right) / 2, W = (HALL.right - HALL.left) * M, L = (HALL.near - HALL.back) * M, ZMID = (HALL.near + HALL.back) / 2;
const SX = TABLE.x, SZ = -4.5, CHAIR_Z = -4.68, SEAT = 0.58; // the Archduke at the head of the table
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function fit(r: Rig, h: number) {
  r.pose(STAND); r.root.updateMatrixWorld(true);
  r.scale *= h / new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
  r.root.scale.setScalar(r.scale);
}
/** seated, never still: breathing, a slow sway, hands resting on the thighs */
function sitting(t: number): Partial<Pose> {
  const sw = 0.01 * Math.sin(t * 0.8), k = ARM.knees;
  return { bob: 0.004 * Math.sin(t * 2.2), lean: 0.006 * Math.sin(t * 0.5), armL: [k[0] + sw, k[1], k[2]], armR: [k[0] - sw, k[1], k[2]], foreL: 0.55, foreR: 0.55 };
}

class Film extends ToonFilm {
  declare sg: Rig; declare fire: THREE.Mesh; declare near: THREE.Mesh[];
  static async create(c: HTMLCanvasElement, op: { width: number; height: number; scale: number }) {
    const f = new Film(c, op);
    if (HAZE) f.scene.fog = new THREE.FogExp2(0x6a5a52, HAZE);
    const add = (m: THREE.Mesh, order?: number) => {
      if (order !== undefined) m.renderOrder = order; // the room draws first, things in front of him last
      f.scene.add(m);
      return m;
    };
    const prop = async (el: React.ReactElement, vb: [number, number, number, number], x: number, y: number, z: number, res = 3, unit = UNIT, order?: number) => add(await layer(el, vb, x, y, z, res, unit), order);
    /** a card laid flat (up = true: face up, its top edge far) or face-down for a ceiling (its top edge near) */
    const flat = async (el: React.ReactElement, w: number, d: number, x: number, y: number, zMid: number, res: number, order: number, up = true) => {
      const m = await layer(el, [-w / 2 - 6, -d, w + 12, d + 2], 0, 0, 0, res, UNIT);
      m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; m.position.set(x, y, zMid);
      return add(m, order);
    };
    /** a card turned to run down the hall on the plane x: dir -1 faces -x (left edge far), +1 faces +x (left edge near) */
    const side = async (el: React.ReactElement, vb: [number, number, number, number], x: number, z: number, dir: 1 | -1, order?: number, res = 1.5) => {
      const m = await prop(el, vb, x, 0, z, res, UNIT, order);
      m.rotation.y = (dir * Math.PI) / 2;
      return m;
    };
    // the room
    await flat(<HallFloor w={W} d={L} x0={CX} />, W, L, CX, 0, ZMID, 1, -3);
    await flat(<Ceiling w={W} d={L} />, W, L, CX, HALL.h, ZMID, 1, -3, false);
    await prop(<BackWall />, [-W / 2, -HALL.h * M, W, HALL.h * M + 2], CX, 0, HALL.back, 1.5, UNIT, -2);
    await side(<WindowWall />, [0, -HALL.h * M, L, HALL.h * M + 2], HALL.right, ZMID, -1, -2);
    await side(<LeftWall />, [0, -HALL.h * M, L, HALL.h * M + 2], HALL.left, ZMID, 1, -2);
    f.fire = await prop(<Fire />, [-240, -262, 480, 264], -1.1, 0.02, HALL.back + 0.12, 2, UNIT, -1);
    for (const z of HALL.beams.slice(1)) await prop(<CrossBeam />, [-W / 2, -HALL.h * M, W, HALL.h * M + 2], CX, 0, z, 1.5);
    for (const z of [-1.2, -3.4]) await prop(<Chandelier />, [-200, -500, 400, 502], TABLE.x, HALL.h - 500 / M, z, 2.5);
    // the table: top laid flat, long sides turned (seen from either side), the near end standing
    const TL = (TABLE.front - TABLE.far) * M, TW = TABLE.w * M, TZ = (TABLE.front + TABLE.far) / 2;
    await flat(<TableTop w={TW} d={TL} />, TW, TL, TABLE.x, TABLE.top, TZ, 2, 0);
    for (const s of [-1, 1] as const) {
      const m = await side(<TableSide len={TL} />, [0, -TABLE.top * M - 2, TL, TABLE.top * M + 4], TABLE.x + s * (TABLE.w / 2 - 0.02), TZ, s, undefined, 2);
      (m.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
    }
    await prop(<TableEnd />, [-(TW / 2) - 10, -TABLE.top * M - 4, TW + 20, TABLE.top * M + 6], TABLE.x, 0, TABLE.front + 0.01, 3);
    const items: [Parameters<typeof TableItem>[0]['kind'], number, number, [number, number, number, number]][] = [
      ['roast', 0.2, -1.7, [-180, -150, 360, 152]], ['jug', 0.55, -0.75, [-100, -190, 200, 192]], ['candles', -0.15, -1.15, [-110, -300, 220, 302]],
      ['goblet', -0.15, -0.6, [-50, -125, 100, 127]], ['goblet', 0.5, -2.5, [-50, -125, 100, 127]], ['goblet', -0.1, -3.5, [-50, -125, 100, 127]],
      ['bread', -0.15, -2.2, [-120, -60, 240, 62]], ['fruit', -0.1, -2.85, [-110, -135, 220, 137]], ['candles', 0.55, -3.1, [-110, -300, 220, 302]], ['pie', 0.5, -3.65, [-120, -72, 240, 74]],
    ];
    for (const [kind, x, z, vb] of items) await prop(<TableItem kind={kind} />, vb, TABLE.x - 0.2 + x, TABLE.top, z, 3, UNIT / 2);
    for (const z of [-0.6, -1.8, -3.0]) {
      await prop(<SideChair side="l" />, [-140, -340, 280, 342], TABLE.x - TABLE.w / 2 - 0.25, 0, z, 2.5);
      await prop(<SideChair side="r" />, [-140, -340, 280, 342], TABLE.x + TABLE.w / 2 + 0.25, 0, z, 2.5);
    }
    await prop(<HeadChair />, [-150, -570, 300, 572], SX, 0, CHAIR_Z, 3);
    await prop(<FallenChair />, [-130, -270, 500, 272], -1.6, 0, 0.6, 2.5);
    for (const [x, z] of [[-2.2, 1.0], [2.4, -1.3], [-2.1, -4.9]]) await prop(<Chest />, [-130, -272, 260, 274], x, 0, z, 2.5);
    const off = 165 / M; // a card is centred on its viewBox; the pillar's box runs on past it toward its arch
    f.near = [
      await prop(<NearPillar side="l" />, [-170, -HALL.h * M, 670, HALL.h * M + 2], -2.1 + off, 0, 2.4, 1.2, UNIT, 7),
      await prop(<NearPillar side="r" />, [-500, -HALL.h * M, 670, HALL.h * M + 2], 1.35 - off, 0, 2.4, 1.2, UNIT, 7),
    ];
    f.core.collect(f.scene);
    const S: Subject = { rig: f.sg, x: SX, z: SZ, hip: SEAT + 0.02 };
    for (const t of [4.6, 6.6, 8.6]) assertFraming(`banquet sigismund @${t}`, f.shotList[1].cam(t), [S], 'mcu');
    return f;
  }
  build() {
    this.sg = this.rig(SIGISMUND, 0.5);
    fit(this.sg, 1.72);
  }
  shots(): Shot<this>[] {
    const S: Subject = { rig: this.sg, x: SX, z: SZ, hip: SEAT + 0.02 };
    const m0 = frame([S], 'mcu', { wider: 1.1, place: 'right' }), m1 = frame([S], 'mcu', { place: 'right' });
    const grade = () => ({ warm: 0.06, sat: 1, exposure: 0.9, contrast: 1.1 });
    const sit = (f: this, t: number, wide = false) => {
      f.near.forEach((m) => (m.visible = wide));
      const k = 1 + 0.07 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 13.7 + 1); // the fire flickers
      f.fire.scale.y = k; f.fire.position.y = 0.02 + (264 * UNIT * k) / 2;
      f.sg.sit(SX, SEAT, SZ, 0);
      f.sg.pose({ ...STAND, ...sitting(t), expr: f.blink(t, 2.9) ? 'blink' : 'stern' });
    };
    return [
      { // down the wrecked feast toward the fire
        id: 'wide', a: 0, b: 4.4, bg: '#140e0a', hand: 0.3, fz: SZ, ap: 1.2, grade,
        cam: (t) => ({ pos: move(t, 0, 4.4, V(-0.7, 2.3, 4.8), V(-0.4, 2.15, 4.0)), tgt: move(t, 0, 4.4, V(0.1, 1.2, -5), V(0.15, 1.25, -5)), fov: 52 }),
        act: (t, f) => sit(f, t, true),
      },
      { // the Archduke at the head of his table, the fire beside him
        id: 'sigismund', a: 4.4, b: 8.8, bg: '#140e0a', hand: 0.35, fz: SZ, ap: 2.4, grade,
        cam: (t) => ({ pos: move(t, 4.4, 8.8, m0.pos, m1.pos), tgt: move(t, 4.4, 8.8, m0.tgt, m1.tgt), fov: m1.fov }),
        act: (t, f) => sit(f, t),
      },
      { // across the table to the snowy windows
        id: 'windows', a: 8.8, b: 12, bg: '#140e0a', hand: 0.3, fz: SZ, ap: 1.8, grade,
        cam: (t) => ({ pos: move(t, 8.8, 12, V(-1.6, 1.75, -0.2), V(-1.9, 1.85, 0.6)), tgt: V(1.6, 1.3, -3.6), fov: 46 }),
        act: (t, f) => sit(f, t),
      },
    ];
  }
}
export const banquet: FilmDef = {
  id: 'BanquetTest', duration: 12, words: [], width: 1920, height: 1080, noCaptions: true, vignette: 0.65,
  callouts: [{ a: 0.5, b: 4.2, kind: 'place', text: 'INNSBRUCK', sub: 'THE ARCHDUKE’S HALL · TYROL', x: 0.06, y: 0.1 }],
  create: (c, op) => Film.create(c, op),
};
