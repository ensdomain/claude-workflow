// Location test: the Imperial throne room, Spain, 1523. A slow establishing drift down the hall to the dais, Charles V
// seated on the throne chest-up, then a wider shot with the hall around him.
// Depth: the sierra through the windows (far), the stone hall, columns with halberds, the throne and its dais, and dark
// stone piers at the edges (wide shot only) that the depth of field softens. Seated = rig.sit, never a standing rig.
import * as THREE from 'three';
import { ToonFilm, Shot, move } from '../_kit/toonfilm';
import { frame, assertFraming, Subject } from '../_kit/framing';
import { FilmDef } from '../../types';
import { Rig, STAND, Pose, ARM } from '../../art/rig';
import { CHARLES_V } from '../../art/cast';
import { layer, alignDepth } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { SpainSky, ThroneWall, StepRiser, StepTread, MarbleFloor, Throne, ColumnHalberd, Candelabrum, Runner, DAIS, THRONE, RUNNER } from '../../v2/sets/throneroom';

const UNIT = 1 / A.PX_PER_M, ROOM = 2.2, WALL_Z = -3.6;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];
const DAIS_H = DAIS.h * UNIT; // 0.56 m
// The throne stands at the back of the hall, against the cloth of estate, on a stage that runs back to the wall.
const ZC = WALL_Z + 0.35, ZP = ZC + 0.15; // the throne card, and the sitter just in front of it
const STEP_D = 0.32, ZT = ZP + 0.4; // each step's depth; the top platform's front edge (room for his feet)
const stepFront = (i: number) => ZT + (DAIS.steps.length - 1 - i) * STEP_D; // step 0 = the bottom one
const Z0 = stepFront(0); // the dais's foot, where the runner and candelabra start
const SEAT = DAIS_H + THRONE.seat * UNIT;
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
  declare cv: Rig; declare piers: THREE.Mesh[];
  static async create(c: HTMLCanvasElement, op: { width: number; height: number; scale: number }) {
    const f = new Film(c, op);
    const u = UNIT * ROOM, bottom = -(A.H - A.FLOOR_Y) * u;
    f.scene.add(alignDepth(await layer(<SpainSky />, VB, 0, bottom, 0, 1, u), WALL_Z - 3, 0, 1.2, 5));
    // the wall stands ON the floor: its base line (HORIZON_Y) at y 0; its own painted floor drops below the real floor
    f.scene.add(await layer(<ThroneWall />, VB, 0, -(A.H - A.HORIZON_Y) * u, WALL_Z, 1.5, u));
    const prop = async (el: React.ReactElement, vb: [number, number, number, number], x: number, y: number, z: number, res = 3) => {
      const m = await layer(el, vb, x, y, z, res, UNIT);
      f.scene.add(m);
      return m;
    };
    /** a card laid flat: its drawing's top edge goes to the far end, its front edge at zFront */
    const flat = async (el: React.ReactElement, w: number, d: number, y: number, zFront: number, res = 2) => {
      const m = await prop(el, [-w / 2 - 6, -d, w + 12, d + 2], 0, 0, 0, res);
      m.rotation.x = -Math.PI / 2; m.position.set(0, y + 0.002, zFront - (d * UNIT) / 2);
      return m;
    };
    // the real floor: from the back wall to behind the camera, laid flat at y 0
    const FW = 3800, FD = Math.round((6 - WALL_Z) * A.PX_PER_M);
    await flat(<MarbleFloor w={FW} d={FD} />, FW, FD, -0.002, 6, 1);
    for (const s of [-1, 1] as const) await prop(<ColumnHalberd side={s < 0 ? 'l' : 'r'} />, [-260, -1240, 520, 1240], s * 2.35, 0, Z0 - 0.25, 2); // flanking the dais
    for (const s of [-1, 1]) await prop(<Candelabrum />, [-120, -560, 240, 560], s * 1.55, 0, Z0 + 0.2, 3); // on the floor at the dais's corners
    // the dais in 3D: each step a riser and a tread; the top platform runs back to the wall, carpeted under the throne
    for (let i = 0; i < DAIS.steps.length; i++) {
      const w = DAIS.steps[i], y = i * DAIS.step * UNIT, top = (i + 1) * DAIS.step * UNIT;
      await prop(<StepRiser w={w} seed={i} />, [-w / 2 - 6, -DAIS.step - 6, w + 12, DAIS.step + 8], 0, y, stepFront(i), 2);
      const last = i === DAIS.steps.length - 1, back = last ? WALL_Z : stepFront(i + 1);
      const d = Math.round((stepFront(i) - back) * A.PX_PER_M);
      await flat(<StepTread w={w} d={d} rug={last} />, w, d, top, stepFront(i));
    }
    await prop(<Throne />, [-THRONE.w / 2 - 50, -THRONE.back - 80, THRONE.w + 100, THRONE.back + 80], 0, DAIS_H, ZC);
    // the runner, on the floor from the dais's foot toward us
    await flat(<Runner />, RUNNER.w, RUNNER.l, 0, Z0 + RUNNER.l * UNIT);
    // near red-marble columns at the frame's edges (wide shot only), soft in the depth of field: the hall's depth
    f.piers = await Promise.all(([-1, 1] as const).map((s) => prop(<ColumnHalberd side={s < 0 ? 'l' : 'r'} halberd={false} H={1500} />, [-130, -1640, 260, 1640], s * 2.05, 0, 1.6, 1.5)));
    f.core.collect(f.scene);
    const S: Subject = { rig: f.cv, x: 0, z: ZP, hip: SEAT + 0.02 };
    for (const t of [4.6, 6.6, 8.6]) assertFraming(`throneroom charles @${t}`, f.shotList[1].cam(t), [S], 'mcu');
    return f;
  }
  build() {
    this.cv = this.rig(CHARLES_V, 0.5);
    fit(this.cv, 1.72);
  }
  shots(): Shot<this>[] {
    const S: Subject = { rig: this.cv, x: 0, z: ZP, hip: SEAT + 0.02 };
    const m0 = frame([S], 'mcu', { wider: 1.1, place: 'center' }), m1 = frame([S], 'mcu', { place: 'center' });
    const grade = () => ({ warm: 0.08, sat: 0.95, exposure: 0.85, contrast: 1.1 });
    const sit = (f: this, t: number, wide = false) => {
      f.piers.forEach((m) => (m.visible = wide));
      f.cv.sit(0, SEAT, ZP, DAIS_H);
      f.cv.pose({ ...STAND, ...sitting(t), expr: f.blink(t, 2.7) ? 'blink' : 'stern' });
    };
    return [
      { // the hall: a slow drift toward the dais
        id: 'wide', a: 0, b: 4.4, bg: '#140e0a', hand: 0.3, fz: ZP, ap: 1.4, grade,
        cam: (t) => ({ pos: move(t, 0, 4.4, V(-0.5, 2.0, 4.4), V(0.35, 1.95, 4.0)), tgt: move(t, 0, 4.4, V(-0.25, 2.1, -3), V(0.15, 2.0, -3)), fov: 46 }),
        act: (t, f) => sit(f, t, true),
      },
      { // the Emperor on his throne, chest-up
        id: 'charles', a: 4.4, b: 8.8, bg: '#140e0a', hand: 0.35, fz: ZP, ap: 2.4, grade,
        cam: (t) => ({ pos: move(t, 4.4, 8.8, m0.pos, m1.pos), tgt: move(t, 4.4, 8.8, m0.tgt, m1.tgt), fov: m1.fov }),
        act: (t, f) => sit(f, t),
      },
      { // easing back from a slight side angle: the stage against the wall, the steps, the hall round him
        id: 'hall', a: 8.8, b: 12, bg: '#140e0a', hand: 0.3, fz: ZP, ap: 2.0, grade,
        cam: (t) => ({ pos: move(t, 8.8, 12, V(0.9, 1.75, ZP + 3.2), V(1.3, 1.9, ZP + 4.4)), tgt: move(t, 8.8, 12, V(0, 1.35, ZP), V(0, 1.45, ZP)), fov: 40 }), // a slight side angle: stage, steps and hall around him
        act: (t, f) => sit(f, t),
      },
    ];
  }
}
export const throneroom: FilmDef = {
  id: 'ThroneTest', duration: 12, words: [], width: 1920, height: 1080, noCaptions: true, vignette: 0.7,
  callouts: [{ a: 0.5, b: 4.2, kind: 'place', text: 'THE IMPERIAL COURT', sub: 'SPAIN · 1523', x: 0.06, y: 0.1 }],
  create: (c, op) => Film.create(c, op),
};
