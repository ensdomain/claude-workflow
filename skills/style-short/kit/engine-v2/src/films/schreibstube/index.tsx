// Location test: the Goldene Schreibstube, Augsburg, at night. A slow establishing drift across the archive wall,
// Jakob Fugger (the merchant, ~60) behind his counting table chest-up, then a push in on the table.
// Depth: night sky through the window (far), the oak wall and archive, Fugger, the counting table, and a near layer
// (candlestick, inkwell, drapes) that the depth of field softens. Subtle motion only.
import * as THREE from 'three';
import { ToonFilm, Shot, move } from '../_kit/toonfilm';
import { frame, assertFraming, Subject } from '../_kit/framing';
import { FilmDef } from '../../types';
import { Rig, STAND, ARM } from '../../art/rig';
import { FUGGER } from '../../art/cast';
import { layer, alignDepth } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { NightSky, SchreibWall, CountingTable, Candlestick, Inkwell, Drape, TABLE } from '../../v2/sets/schreibstube';

const UNIT = 1 / A.PX_PER_M, ROOM = 1.06, WALL_Z = -1.7;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];
const FZ = -0.25, TZ = 0.35; // Fugger stands behind the table's front edge
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

class Film extends ToonFilm {
  declare jf: Rig; declare drapes: THREE.Mesh[]; declare near: THREE.Mesh[];
  static async create(c: HTMLCanvasElement, op: { width: number; height: number; scale: number }) {
    const f = new Film(c, op);
    const u = UNIT * ROOM, bottom = -(A.H - A.FLOOR_Y) * u;
    f.scene.add(alignDepth(await layer(<NightSky />, VB, 0, bottom, 0, 1, u), WALL_Z - 3, 0, 1.2, 5));
    f.scene.add(await layer(<SchreibWall />, VB, 0, bottom, WALL_Z, 1.5, u));
    const prop = async (el: React.ReactElement, vb: [number, number, number, number], x: number, y: number, z: number, res = 3, k = 1) => {
      const m = await layer(el, vb, x, y, z, res, UNIT * k); // k: real-size scale for props drawn larger than life
      f.scene.add(m);
      return m;
    };
    await prop(<CountingTable />, [-TABLE.w / 2 - 20, -TABLE.h - 150, TABLE.w + 40, TABLE.h + 150], 0, 0, TZ);
    f.near = [
      // on the counting table's front edge: a real-size candlestick (~0.45 m) and inkwell with quill (~0.3 m)
      await prop(<Candlestick h={110} />, [-50, -360, 100, 360], -1.18, TABLE.h * UNIT, TZ + 0.06, 4, 0.34),
      await prop(<Inkwell />, [-40, -220, 140, 220], 0.62, TABLE.h * UNIT, TZ + 0.06, 4, 0.4),
    ];
    f.drapes = [await prop(<Drape side="l" />, [0, 0, 240, 1080], -1.3, -0.2, 2.2, 1.5), await prop(<Drape side="r" />, [-240, 0, 240, 1080], 1.3, -0.2, 2.2, 1.5)];
    f.core.collect(f.scene);
    const S: Subject = { rig: f.jf, x: 0, z: FZ, hip: f.jf.legHeight };
    for (const t of [4.6, 6.5, 8.4]) assertFraming(`schreibstube fugger @${t}`, f.shotList[1].cam(t), [S], 'mcu');
    return f;
  }
  build() {
    this.jf = this.rig(FUGGER, 0.5);
    this.jf.pose(STAND); this.jf.root.updateMatrixWorld(true);
    this.jf.scale *= 1.72 / new THREE.Box3().setFromObject(this.jf.root).getSize(new THREE.Vector3()).y;
    this.jf.root.scale.setScalar(this.jf.scale);
  }
  shots(): Shot<this>[] {
    const S: Subject = { rig: this.jf, x: 0, z: FZ, hip: this.jf.legHeight };
    const m0 = frame([S], 'mcu', { wider: 1.1, place: 'left', side: 0.12 }), m1 = frame([S], 'mcu', { place: 'left', side: 0.08 });
    const grade = () => ({ warm: 0.1, sat: 0.95, exposure: 0.8, contrast: 1.1 });
    const stand = (f: this, t: number, wide = false) => {
      f.drapes.forEach((m) => (m.visible = wide));
      f.jf.place(0, 0, FZ);
      f.jf.pose({ ...STAND, expr: f.blink(t, 3.1) ? 'blink' : 'stern', bob: 0.003 * Math.sin(t * 1.8), lean: 0.006 * Math.sin(t * 0.45), armL: ARM.knees, armR: ARM.knees, foreL: 0.55, foreR: 0.55 }); // hands resting on the table
    };
    return [
      { // the room: a slow drift from the window across the archive
        id: 'wide', a: 0, b: 4.4, bg: '#140c08', hand: 0.3, fz: TZ, ap: 1.6, grade,
        cam: (t) => ({ pos: move(t, 0, 4.4, V(-0.6, 1.4, 4.4), V(0.4, 1.4, 4.3)), tgt: move(t, 0, 4.4, V(-0.5, 1.25, 0), V(0.4, 1.25, 0)), fov: 34 }),
        act: (t, f) => stand(f, t, true),
      },
      { // Fugger behind his table, chest-up, the candle soft in the foreground
        id: 'fugger', a: 4.4, b: 8.8, bg: '#140c08', hand: 0.35, fz: FZ, ap: 2.4, grade,
        cam: (t) => ({ pos: move(t, 4.4, 8.8, m0.pos, m1.pos), tgt: move(t, 4.4, 8.8, m0.tgt, m1.tgt), fov: m1.fov }),
        act: (t, f) => stand(f, t),
      },
      { // the business: a slow push over the strongbox, ledgers and coin stacks
        id: 'table', a: 8.8, b: 12, bg: '#140c08', hand: 0.3, fz: TZ, ap: 2.8, grade,
        cam: (t) => ({ pos: move(t, 8.8, 12, V(-0.65, 1.38, 2.6), V(-0.55, 1.32, 2.3)), tgt: move(t, 8.8, 12, V(-0.65, 1.12, TZ), V(-0.55, 1.1, TZ)), fov: 34 }), // the table sharp, Fugger whole and soft behind
        act: (t, f) => stand(f, t),
      },
    ];
  }
}
export const schreibstube: FilmDef = {
  id: 'SchreibTest', duration: 12, words: [], width: 1920, height: 1080, noCaptions: true, vignette: 0.7,
  callouts: [{ a: 0.5, b: 4.2, kind: 'place', text: 'DIE GOLDENE SCHREIBSTUBE', sub: 'AUGSBURG · 1510', x: 0.06, y: 0.1 }],
  create: (c, op) => Film.create(c, op),
};
