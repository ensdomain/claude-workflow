// Location test: Venice, 1473 — the monastery cloister opening onto the Rialto quay. A slow push through a dark stone
// arch down the quay to the canal at sunset; Jakob at his banco chest-up with the Rialto behind him; then a side
// angle across the stalls to the cloister arcade. (Adult Fugger stands in until 14-year-old Jakob is built.)
// Depth: the far bank card at 30 m standing on a real flat water surface, the quay floor 0.35 m above the water,
// the arcade and the cloister's inner wall turned to run along the quay (real perspective), billboard columns,
// stalls and props, and the near arch (wide shot only).
import * as THREE from 'three';
import { ToonFilm, Shot, move } from '../_kit/toonfilm';
import { frame, assertFraming, Subject } from '../_kit/framing';
import { FilmDef } from '../../types';
import { Rig, STAND, ARM } from '../../art/rig';
import { FUGGER } from '../../art/cast';
import { layer } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { VeniceView, CanalWater, QuayFloor, Arcade, ARC, Column, CloisterWall, Lantern, MarketStall, Barrel, Sack, ScrollCrate, Banco, BANCO, MooringPole, Gondola, NearArch, BG_U, WATER_DROP } from '../../v2/sets/venice';

const M = A.PX_PER_M, UNIT = 1 / M, WU = 1 / 90;
const EDGE_Z = -3, WL = -WATER_DROP, FAR_Z = -30; // the quay's edge on the canal, the water level, the far bank
const ARC_X = -3, WALL_X = -4.6; // the arcade's line and the cloister's inner wall (the walk between them)
const DX = 0.9, DZ = 0.5, JZ = 0.15; // Jakob's banco, and where he stands behind it
const SILK = { x: -1.6, z: -1.7 }, SPICE = { x: 3.8, z: -1.1 };
const FLOOR_X = 1.5, FLOOR_W = 16, FLOOR_NEAR = 6;
const colZ = (X: number) => 3 - X / M; // a px position along the arcade card -> world z (the card runs z +3 .. -3)
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

class Film extends ToonFilm {
  declare jf: Rig; declare near: THREE.Mesh;
  static async create(c: HTMLCanvasElement, op: { width: number; height: number; scale: number }) {
    const f = new Film(c, op);
    const add = (m: THREE.Mesh, order?: number) => {
      if (order !== undefined) m.renderOrder = order; // the backgrounds draw first, things in front of Jakob last
      f.scene.add(m);
      return m;
    };
    const prop = async (el: React.ReactElement, vb: [number, number, number, number], x: number, y: number, z: number, res = 3, unit = UNIT, order?: number) => add(await layer(el, vb, x, y, z, res, unit), order);
    /** a card laid flat: its drawing's top edge goes to the far end, its front edge at zFront */
    const flat = async (el: React.ReactElement, w: number, d: number, x: number, y: number, zFront: number, res: number, unit: number, order: number) => {
      const m = await layer(el, [-w / 2 - 6, -d, w + 12, d + 2], 0, 0, 0, res, unit);
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, zFront - (d * unit) / 2);
      return add(m, order);
    };
    /** a card turned to run along the quay (its drawing's left edge nearest us), on the plane x */
    const side = async (el: React.ReactElement, vb: [number, number, number, number], x: number, order?: number) => {
      const m = await prop(el, vb, x, 0, 0, 1.5, UNIT, order);
      m.rotation.y = Math.PI / 2;
      return m;
    };
    // far bank: its waterline (HORIZON_Y) stands on the water level
    await prop(<VeniceView />, [-A.W / 2, 0, A.W * 2, A.H], 0, WL - (A.H - A.HORIZON_Y) * BG_U, FAR_Z, 1.5, BG_U, -4);
    const WW = 2700, WD = Math.round((EDGE_Z - FAR_Z) / WU);
    await flat(<CanalWater w={WW} d={WD} />, WW, WD, 0, WL, EDGE_Z, 1, WU, -3);
    const FD = Math.round((FLOOR_NEAR - EDGE_Z) * M);
    const shadows = [{ x: SILK.x, z: SILK.z, w: 2.4, len: 1.6 }, { x: SPICE.x, z: SPICE.z, w: 2.4, len: 1.6 }, { x: DX, z: DZ, w: 1.3, len: 1.0 }, { x: -0.55, z: -1.5, w: 0.6, len: 0.8 }];
    await flat(<QuayFloor w={FLOOR_W * M} d={FD} x0={FLOOR_X} shadows={shadows} />, FLOOR_W * M, FD, FLOOR_X, 0, FLOOR_NEAR, 1, UNIT, -2);
    // the cloister: inner wall, arcade, columns, lanterns hanging in the arches
    await side(<CloisterWall />, [0, -1134, ARC.len, 1134], WALL_X, -1);
    await side(<Arcade />, [0, -ARC.roof, ARC.len, ARC.roof], ARC_X);
    for (const X of ARC.cols) await prop(<Column />, [-70, -640, 140, 640], ARC_X, 0, colZ(X), 3);
    for (const X of [418.5, 823.5, 1228.5]) await prop(<Lantern chain={40} />, [-40, -190, 80, 192], ARC_X, ARC.spring / M + 167.5 / M - 190 / M, colZ(X), 3);
    // on the water: mooring poles and a gondola
    for (const [x, z, col] of [[-1.9, -4.4, '#2a4a8a'], [-2.35, -4.6, '#2a4a8a'], [4.8, -6, '#8a2026']] as const) await prop(<MooringPole c={col} />, [-40, -930, 80, 932], x, WL, z, 2);
    await prop(<Gondola />, [-420, -140, 840, 142], -0.6, WL, -12, 2, WU);
    // the market
    await prop(<MarketStall kind="silk" />, [-360, -712, 720, 714], SILK.x, 0, SILK.z, 2);
    await prop(<MarketStall kind="spice" />, [-360, -712, 720, 714], SPICE.x, 0, SPICE.z, 2);
    await prop(<Barrel />, [-90, -250, 180, 252], -0.55, 0, -1.5, 3);
    await prop(<Barrel />, [-90, -250, 180, 252], SPICE.x + 1.25, 0, SPICE.z - 0.2, 3);
    for (const [x, fill] of [[SPICE.x - 0.55, '#3a2e28'], [SPICE.x, '#d8641c'], [SPICE.x + 0.55, '#c89a50']] as const) await prop(<Sack fill={fill} />, [-80, -180, 160, 182], x, 0, SPICE.z + 0.45, 3);
    // Jakob's banco and a crate of contracts beside it: in front of him, so drawn after his rig
    await prop(<Banco />, [-200, -BANCO.h - 140, 400, BANCO.h + 142], DX, 0, DZ, 3, UNIT, 6);
    await prop(<ScrollCrate />, [-100, -200, 200, 202], DX + 0.85, 0, DZ + 0.15, 3, UNIT, 6);
    f.near = await prop(<NearArch />, [-810, -972, 1620, 974], -0.1, 0, 2.3, 1.5, UNIT, 7);
    f.core.collect(f.scene);
    const S: Subject = { rig: f.jf, x: DX, z: JZ, hip: f.jf.legHeight };
    for (const t of [4.6, 6.6, 8.6]) assertFraming(`venice jakob @${t}`, f.shotList[1].cam(t), [S], 'mcu');
    return f;
  }
  build() {
    this.jf = this.rig(FUGGER, 0.5);
    this.jf.pose(STAND); this.jf.root.updateMatrixWorld(true);
    this.jf.scale *= 1.72 / new THREE.Box3().setFromObject(this.jf.root).getSize(new THREE.Vector3()).y;
    this.jf.root.scale.setScalar(this.jf.scale);
  }
  shots(): Shot<this>[] {
    const S: Subject = { rig: this.jf, x: DX, z: JZ, hip: this.jf.legHeight };
    const m0 = frame([S], 'mcu', { wider: 1.1, place: 'left' }), m1 = frame([S], 'mcu', { place: 'left' });
    const grade = () => ({ warm: 0.12, sat: 1, exposure: 0.9, contrast: 1.08 });
    const stand = (f: this, t: number, wide = false) => {
      f.near.visible = wide;
      f.jf.place(DX, 0, JZ);
      f.jf.pose({ ...STAND, expr: f.blink(t, 2.3) ? 'blink' : 'stern', bob: 0.003 * Math.sin(t * 1.8), lean: 0.006 * Math.sin(t * 0.45), armL: ARM.knees, armR: ARM.knees, foreL: 0.55, foreR: 0.55 }); // hands on the banco
    };
    return [
      { // through the dark arch, down the quay to the canal and the Rialto at sunset
        id: 'wide', a: 0, b: 4.4, bg: '#1a1420', hand: 0.3, fz: JZ, ap: 1.2, grade,
        cam: (t) => ({ pos: move(t, 0, 4.4, V(-0.3, 1.75, 4.9), V(0.15, 1.65, 4.2)), tgt: move(t, 0, 4.4, V(0.9, 1.45, -8), V(1.0, 1.4, -8)), fov: 50 }),
        act: (t, f) => stand(f, t, true),
      },
      { // Jakob at his banco, the canal and the bridge over his shoulder
        id: 'jakob', a: 4.4, b: 8.8, bg: '#1a1420', hand: 0.35, fz: JZ, ap: 2.4, grade,
        cam: (t) => ({ pos: move(t, 4.4, 8.8, m0.pos, m1.pos), tgt: move(t, 4.4, 8.8, m0.tgt, m1.tgt), fov: m1.fov }),
        act: (t, f) => stand(f, t),
      },
      { // a side angle across the stalls to the cloister arcade
        id: 'market', a: 8.8, b: 12, bg: '#1a1420', hand: 0.3, fz: JZ, ap: 1.8, grade,
        cam: (t) => ({ pos: move(t, 8.8, 12, V(DX + 2.0, 1.6, JZ + 3.3), V(DX + 2.5, 1.75, JZ + 4.2)), tgt: V(DX - 0.9, 1.3, JZ - 1.2), fov: 42 }),
        act: (t, f) => stand(f, t),
      },
    ];
  }
}
export const venice: FilmDef = {
  id: 'VeniceTest', duration: 12, words: [], width: 1920, height: 1080, noCaptions: true, vignette: 0.6,
  callouts: [{ a: 0.5, b: 4.2, kind: 'place', text: 'VENICE', sub: 'THE RIALTO · 1473', x: 0.06, y: 0.1 }],
  create: (c, op) => Film.create(c, op),
};
