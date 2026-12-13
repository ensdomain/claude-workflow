// Short #1, "Born as Jensen Huang in 50 seconds" (1080x1920). The v2 look: our toon rigs (faces and 2.5D bodies from
// the long video) inside dense 2D vector sets built as depth layers. 23 shots, a new one about every 2.3 s.
import React from 'react';
import * as THREE from 'three';
import { ToonFilm, Shot, V, move, X } from '../_kit/toonfilm';
import { Word, Callout } from '../../types';
import { Rig, STAND, Pose } from '../../art/rig';
import * as Tn from '../../art/toon';
import { J9, J15, J30, J42, CO1, CO2, EXEC_A, EXEC_B, EXEC_C, BULLY_A, BULLY_B } from '../../art/cast';
import { layer, svgTex, U } from '../../v2/layers';
import { Kitchen } from '../../v2/Proto';
import { BoothWall, BoothBack, BoothSeat, BoothTable } from '../../v2/sets/booth';
import * as S from '../../v2/sets/short1';
import words_ from './words.json';

export const WORDS = words_ as Word[];
export const DURATION = 53.2;
const SEAT = 0.46;

// set index -> x offset (X(i) = i * 100 m apart, so sets never see each other)
const STAGE = X(0), BATH = X(1), GATE = X(2), SCHOOL = X(3), KITCH = X(4), BOOTH = X(5), OFFICE = X(6), BOARD = X(7), SERV = X(8), END = X(9);

export const CALLOUTS: Callout[] = [
  { a: 3.2, b: 6.0, kind: 'title', text: 'AGE 9', x: 0.5, y: 0.14 },
  { a: 15.9, b: 18.6, kind: 'title', text: 'AGE 15', x: 0.5, y: 0.14 },
  { a: 21.3, b: 24.2, kind: 'title', text: 'AGE 30', x: 0.5, y: 0.14 },
  { a: 28.6, b: 31.0, kind: 'title', text: '1996', x: 0.5, y: 0.14 },
  { a: 48.7, b: 53.2, kind: 'title', text: 'NOBODY IS BORN RICH', x: 0.5, y: 0.2 },
];

function fit(r: Rig, h: number) {
  r.pose(STAND);
  r.root.scale.setScalar(r.scale);
  r.root.updateMatrixWorld(true);
  const got = new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
  r.scale *= h / got;
  r.root.scale.setScalar(r.scale);
}
const arms = (l: [number, number, number], r: [number, number, number]): Partial<Pose> => ({ armL: l, armR: r });

export class Short1 extends ToonFilm {
  declare kid: Rig; declare teen: Rig; declare j30: Rig; declare j42: Rig; declare jNow: Rig;
  declare co1: Rig; declare co2: Rig; declare exA: Rig; declare exB: Rig; declare exC: Rig; declare bA: Rig; declare bB: Rig;
  stampAlone!: THREE.Mesh; stampWrong!: THREE.Mesh; stampYes!: THREE.Mesh;

  static async create(c: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    const f = new Short1(c, o);
    await f.load();
    f.core.collect(f.scene);
    return f;
  }

  build() {
    const r = (who: Tn.Toon, h: number) => { const x = this.rig(who, 0.5); fit(x, h); return x; };
    this.kid = r(J9, 1.32); this.teen = r(J15, 1.72); this.j30 = r(J30, 1.78); this.j42 = r(J42, 1.78); this.jNow = r(Tn.JENSEN, 1.78);
    this.co1 = r(CO1, 1.8); this.co2 = r(CO2, 1.76); this.exA = r(EXEC_A, 1.74); this.exB = r(EXEC_B, 1.78); this.exC = r(EXEC_C, 1.72);
    this.bA = r(BULLY_A, 1.72); this.bB = r(BULLY_B, 1.68);
  }

  private ground(x: number, color: string, z0 = -4, z1 = 4) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14, z1 - z0), new THREE.MeshBasicMaterial({ color }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0, (z0 + z1) / 2);
    this.scene.add(m);
  }

  async load() {
    const add = (...m: THREE.Object3D[]) => this.scene.add(...m);
    // stage
    add(await layer(<S.StageWall />, [0, 0, 1500, 1700], STAGE, 0, -3), await layer(<S.StageCrowd />, [0, 0, 1500, 360], STAGE, -0.35, 1.2));
    this.ground(STAGE, '#2a3456');
    // bathroom
    add(await layer(<S.BathWall />, [0, 0, 1300, 1500], BATH, 0, -1.8), await layer(<S.Toilet />, [0, 0, 420, 520], BATH + 0.4, 0, -0.75),
      await layer(<S.Bucket />, [0, 0, 300, 260], BATH - 0.55, 0, 0.2));
    this.ground(BATH, '#9fb8a8');
    // airport gate
    add(await layer(<S.GateWall />, [0, 0, 1400, 1500], GATE, 0, -2.4), await layer(<S.GateSeats />, [0, 0, 1400, 330], GATE, 0, -1.3),
      await layer(<S.Suitcase />, [0, 0, 300, 300], GATE + 0.45, 0, -0.35));
    this.ground(GATE, '#b9ad98');
    this.stampAlone = this.extra(await layer(<S.Stamp x={300} y={100} text="ALONE" />, [0, 0, 600, 200], GATE, 0.35, 0.1));
    add(this.stampAlone);
    // school
    add(await layer(<S.SchoolWall />, [0, 0, 1500, 1500], SCHOOL, 0, -4.5), await layer(<S.Fence />, [0, 0, 1500, 300], SCHOOL, 0, -1.7));
    this.ground(SCHOOL, '#c9b48a');
    // kitchen (the approved prototype's layers)
    add(await layer(<Kitchen layers={['wall']} />, [0, 0, 1080, 1560], KITCH, 0, -1.6),
      await layer(<Kitchen layers={['sink']} />, [600, 760, 480, 520], KITCH + 1.0, (1560 - 1280) * U, -1.1),
      await layer(<Kitchen layers={['front']} />, [0, 1230, 1080, 610], KITCH + 0.45, -0.02, 0.7));
    const ft = await svgTex(<Kitchen layers={['floor']} />, [0, 1560, 1080, 360], 1);
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    ft.repeat.set(3, 6);
    const kf = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: ft }));
    kf.rotation.x = -Math.PI / 2;
    kf.position.set(KITCH, 0, 2);
    add(kf);
    // booth
    add(await layer(<BoothWall />, [0, 0, 1200, 1500], BOOTH, 0, -1.3), await layer(<BoothBack />, [0, 0, 1200, 560], BOOTH, 0, -0.6),
      await layer(<BoothSeat />, [0, 0, 1200, 160], BOOTH, 0, -0.05), await layer(<BoothTable />, [0, 0, 1200, 420], BOOTH, 0, 0.3));
    this.ground(BOOTH, '#6a3a26');
    // office
    add(await layer(<S.OfficeWall />, [0, 0, 1400, 1500], OFFICE, 0, -1.8), await layer(<S.OfficeDesk />, [0, 0, 1400, 520], OFFICE + 0.5, 0, 0.25));
    this.ground(OFFICE, '#3a3f52');
    // boardroom
    add(await layer(<S.BoardWall />, [0, 0, 1500, 1500], BOARD, 0, -2.2), await layer(<S.BoardTable />, [0, 0, 1500, 420], BOARD, 0, -0.45));
    this.ground(BOARD, '#7a5a44');
    this.stampWrong = this.extra(await layer(<S.Stamp x={300} y={100} text="WRONG CHIP" size={46} />, [0, 0, 600, 200], BOARD + 0.25, 0.75, 1.1));
    add(this.stampWrong);
    this.stampYes = this.extra(await layer(<S.Stamp x={300} y={100} text="$5M: YES" size={56} rot={8} />, [0, 0, 600, 200], BOARD, 0.2, -0.2));
    add(this.stampYes);
    // servers
    add(await layer(<S.ServerWall />, [0, 0, 1500, 1500], SERV, 0, -2));
    this.ground(SERV, '#2a3a44');
    // end card
    add(await layer(<S.EndWall />, [0, 0, 1300, 1500], END, 0, -1.6));
    this.ground(END, '#0e2014');
  }

  /** stand a rig and pose it (rigs are hidden before every shot; place() shows them) */
  put(r: Rig, x: number, z: number, expr: Tn.Expr, t: number, extra: Partial<Pose> = {}, y = 0) {
    r.place(x, y, z);
    r.pose({ ...STAND, ...extra, expr: this.blink(t, r.scale * 7) ? 'blink' : expr });
  }
  sit(r: Rig, x: number, z: number, expr: Tn.Expr, t: number) {
    this.put(r, x, z, expr, t, arms([0.35, 0.9, 0], [0.35, 0.9, 0]), SEAT - r.legHeight);
  }

  shots(): Shot<this>[] {
    const sh = (id: string, a: number, b: number, bg: string, cam: Shot<this>['cam'], act: Shot<this>['act']): Shot<this> => ({ id, a, b, bg, cam, act, hand: 0.6 });
    const scrub = (t: number) => arms([0.1, -0.1, 0], [0.55, 1.0 + 0.3 * Math.sin(t * 10), 0.2]);
    return [
      // 0-3.1: the hook, the $5 trillion stage
      sh('stageWide', 0, 1.6, '#1c2a4e', (t) => ({ pos: move(t, 0, 1.6, V(STAGE, 1.5, 6.2), V(STAGE, 1.6, 5.0)), tgt: V(STAGE, 2.1, -3), fov: 46 }),
        (t, f) => f.put(f.jNow, STAGE, -1.2, 'smug', t, arms([0.2, 0.3, 0], [1.1, 0.5, 0]))),
      sh('stageClose', 1.6, 3.1, '#1c2a4e', (t) => ({ pos: move(t, 1.6, 3.1, V(STAGE + 0.15, 1.62, 0.6), V(STAGE + 0.1, 1.6, 0.3)), tgt: V(STAGE, 1.5, -1.2), fov: 38 }),
        (t, f) => f.put(f.jNow, STAGE, -1.2, 'smug', t, arms([0.2, 0.3, 0], [1.1, 0.5, 0]))),
      // 3.1-6.0: but first, toilets
      sh('bathWide', 3.1, 4.4, '#cfe0cf', (t) => ({ pos: move(t, 3.1, 4.4, V(BATH + 0.1, 1.05, 3.0), V(BATH + 0.05, 1.0, 2.6)), tgt: V(BATH + 0.05, 0.9, -1.8), fov: 44 }),
        (t, f) => f.put(f.kid, BATH - 0.05, -0.6, 'grimace', t, scrub(t))),
      sh('bathClose', 4.4, 6.0, '#cfe0cf', (t) => ({ pos: move(t, 4.4, 6.0, V(BATH - 0.05, 1.1, 0.75), V(BATH - 0.05, 1.08, 0.55)), tgt: V(BATH - 0.05, 1.05, -0.6), fov: 40 }),
        (t, f) => f.put(f.kid, BATH - 0.05, -0.6, 'pout', t, scrub(t))),
      // 6.0-11.0: nine, sent to America alone
      sh('gateClose', 6.0, 7.1, '#e6dccb', (t) => ({ pos: move(t, 6.0, 7.1, V(GATE, 1.08, 0.75), V(GATE, 1.08, 0.6)), tgt: V(GATE, 1.05, -0.4), fov: 40 }),
        (t, f) => f.put(f.kid, GATE, -0.4, 'worried', t)),
      sh('gateWide', 7.1, 10.1, '#e6dccb', (t) => ({ pos: move(t, 7.1, 10.1, V(GATE - 0.4, 1.2, 4.6), V(GATE - 0.1, 1.15, 3.6)), tgt: V(GATE, 1.3, -2.4), fov: 44 }),
        (t, f) => f.put(f.kid, GATE, -0.4, 'worried', t, arms([0.07, -0.08, 0], [0.25, 0.1, 0]))),
      sh('gateAlone', 10.1, 11.0, '#e6dccb', (t) => ({ pos: move(t, 10.1, 11.0, V(GATE, 1.1, 1.9), V(GATE, 1.1, 1.6)), tgt: V(GATE, 0.95, -0.4), fov: 42 }),
        (t, f) => { f.put(f.kid, GATE, -0.4, 'sad', t); f.pop(f.stampAlone, t, 10.18, 1); }),
      // 11.0-15.9: the reform school, the smallest kid
      sh('schoolWide', 11.0, 13.9, '#a8d4ee', (t) => ({ pos: move(t, 11.0, 13.9, V(SCHOOL + 0.3, 1.3, 5.2), V(SCHOOL + 0.1, 1.25, 4.3)), tgt: V(SCHOOL, 1.6, -4.5), fov: 46 }),
        (t, f) => f.put(f.kid, SCHOOL - 0.2, -0.6, 'worried', t)),
      sh('schoolBullies', 13.9, 15.9, '#a8d4ee', (t) => ({ pos: move(t, 13.9, 15.9, V(SCHOOL, 0.95, 2.6), V(SCHOOL, 0.92, 2.2)), tgt: V(SCHOOL, 1.15, -0.8), fov: 46 }),
        (t, f) => { f.put(f.kid, SCHOOL, -0.5, 'shock', t); f.put(f.bA, SCHOOL - 0.62, -0.9, 'sneer', t); f.put(f.bB, SCHOOL + 0.62, -0.9, 'glare', t); }),
      // 15.9-21.3: fifteen, the diner kitchen
      sh('kitchenWide', 15.9, 18.8, '#dfeae5', (t) => ({ pos: move(t, 15.9, 18.8, V(KITCH - 0.6, 1.25, 3.0), V(KITCH - 0.25, 1.25, 2.6)), tgt: V(KITCH - 0.3, 1.15, -1.6), fov: 44 }),
        (t, f) => f.put(f.teen, KITCH - 0.35, -0.2, 'grimace', t, scrub(t))),
      sh('kitchenClose', 18.8, 21.3, '#dfeae5', (t) => ({ pos: move(t, 18.8, 21.3, V(KITCH - 0.35, 1.55, 0.85), V(KITCH - 0.35, 1.55, 0.65)), tgt: V(KITCH - 0.35, 1.5, -0.2), fov: 40 }),
        (t, f) => f.put(f.teen, KITCH - 0.35, -0.2, 'deadpan', t)),
      // 21.3-28.6: thirty, the booth, Nvidia
      sh('boothWide', 21.3, 24.5, '#e9c46a', (t) => ({ pos: move(t, 21.3, 24.5, V(BOOTH + 0.2, 1.12, 4.3), V(BOOTH + 0.05, 1.12, 3.4)), tgt: V(BOOTH, 1.2, -1.3), fov: 36 }),
        (t, f) => { f.sit(f.co1, BOOTH - 0.78, -0.3, 'raised', t); f.sit(f.j30, BOOTH, -0.3, 'smile', t); f.sit(f.co2, BOOTH + 0.78, -0.3, 'sideeye', t); }),
      sh('boothTable', 24.5, 27.5, '#e9c46a', (t) => ({ pos: move(t, 24.5, 27.5, V(BOOTH - 0.15, 1.0, 1.7), V(BOOTH - 0.05, 0.98, 1.4)), tgt: V(BOOTH, 0.95, -0.3), fov: 40 }),
        (t, f) => { f.sit(f.j30, BOOTH, -0.3, 'smile', t); f.sit(f.co1, BOOTH - 0.78, -0.3, 'raised', t); f.sit(f.co2, BOOTH + 0.78, -0.3, 'sideeye', t); }),
      sh('boothJensen', 27.5, 28.6, '#e9c46a', (t) => ({ pos: move(t, 27.5, 28.6, V(BOOTH, 1.25, 2.6), V(BOOTH, 1.25, 2.3)), tgt: V(BOOTH, 1.3, -1.3), fov: 34 }),
        (t, f) => { f.sit(f.j30, BOOTH, -0.3, 'grin', t); f.sit(f.co1, BOOTH - 0.78, -0.3, 'smile', t); f.sit(f.co2, BOOTH + 0.78, -0.3, 'smile', t); }),
      // 28.6-32.4: thirty days from death
      sh('officeWide', 28.6, 30.3, '#3f5a8a', (t) => ({ pos: move(t, 28.6, 30.3, V(OFFICE - 0.3, 1.35, 3.4), V(OFFICE - 0.1, 1.35, 3.0)), tgt: V(OFFICE + 0.1, 1.5, -1.8), fov: 46 }),
        (t, f) => f.put(f.j30, OFFICE - 0.3, 0.75, 'worried', t)),
      sh('officeCal', 30.3, 32.4, '#3f5a8a', (t) => ({ pos: move(t, 30.3, 32.4, V(OFFICE + 0.5, 2.6, 1.0), V(OFFICE + 0.5, 2.6, 0.4)), tgt: V(OFFICE + 0.45, 2.6, -1.8), fov: 40 }),
        (t, f) => f.put(f.j30, OFFICE - 0.55, -0.6, 'worried', t)),
      // 32.4-38.9: Japan: the wrong chip, and they say yes
      sh('boardJensen', 32.4, 35.5, '#e9e2d2', (t) => ({ pos: move(t, 32.4, 35.5, V(BOARD + 0.3, 1.55, 3.0), V(BOARD + 0.25, 1.55, 2.5)), tgt: V(BOARD + 0.25, 1.5, 0.6), fov: 40 }),
        (t, f) => { f.put(f.j30, BOARD + 0.25, 0.6, 'stern', t, arms([0.2, 0.3, 0], [1.0, 0.7, 0])); f.sit(f.exA, BOARD - 0.8, -0.9, 'deadpan', t); f.sit(f.exB, BOARD, -0.9, 'deadpan', t); f.sit(f.exC, BOARD + 0.8, -0.9, 'deadpan', t); f.pop(f.stampWrong, t, 33.8, 1); }),
      sh('boardExecs', 35.5, 37.5, '#e9e2d2', (t) => ({ pos: move(t, 35.5, 37.5, V(BOARD, 1.25, 2.0), V(BOARD, 1.25, 1.7)), tgt: V(BOARD, 1.2, -2.2), fov: 38 }),
        (t, f) => { f.sit(f.exA, BOARD - 0.8, -0.9, 'glare', t); f.sit(f.exB, BOARD, -0.9, 'raised', t); f.sit(f.exC, BOARD + 0.8, -0.9, 'glare', t); }),
      sh('boardYes', 37.5, 38.9, '#e9e2d2', (t) => ({ pos: move(t, 37.5, 38.9, V(BOARD, 1.25, 1.7), V(BOARD, 1.25, 1.5)), tgt: V(BOARD, 1.15, -2.2), fov: 38 }),
        (t, f) => { f.sit(f.exA, BOARD - 0.8, -0.9, 'smile', t); f.sit(f.exB, BOARD, -0.9, 'grin', t); f.sit(f.exC, BOARD + 0.8, -0.9, 'smile', t); f.pop(f.stampYes, t, 37.94, 1); }),
      // 38.9-44.0: the AI bet
      sh('serverWide', 38.9, 42.7, '#1d3a3a', (t) => ({ pos: move(t, 38.9, 42.7, V(SERV - 0.6, 1.3, 4.2), V(SERV - 0.2, 1.3, 3.2)), tgt: V(SERV, 1.5, -2), fov: 46 }),
        (t, f) => f.put(f.j42, SERV, -0.6, 'stern', t)),
      sh('serverClose', 42.7, 44.0, '#1d3a3a', (t) => ({ pos: move(t, 42.7, 44.0, V(SERV + 0.05, 1.62, 0.55), V(SERV + 0.05, 1.62, 0.4)), tgt: V(SERV, 1.6, -0.6), fov: 38 }),
        (t, f) => f.put(f.j42, SERV, -0.6, 'smug', t)),
      // 44.0-48.7: today
      sh('stageToday', 44.0, 48.7, '#1c2a4e', (t) => ({ pos: move(t, 44.0, 48.7, V(STAGE, 1.6, 5.4), V(STAGE + 0.05, 1.62, 1.4)), tgt: V(STAGE, 1.7, -2), fov: 44 }),
        (t, f) => f.put(f.jNow, STAGE, -1.2, 'grin', t, arms([0.2, 0.3, 0], [0.9, 0.9, 0]))),
      // 48.7-53.2: the end card
      sh('end', 48.7, DURATION + 1, '#132a1a', (t) => ({ pos: move(t, 48.7, 53.2, V(END, 1.25, 3.0), V(END, 1.3, 2.4)), tgt: V(END, 1.3, -1.6), fov: 42 }),
        (t, f) => f.put(f.jNow, END, -0.4, 'smug', t, arms([0.2, 0.3, 0], [0.2, 0.3, 0]))),
    ];
  }
}
