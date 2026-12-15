// The cold open of "What If You Were Born as Jensen Huang?" in the detailed toon style (src/art/toon.ts), copied
// from films/coldopen (which stays as it was): the sets and props are still coldopen/art.ts; every character is a toon
// bust, and every shot has depth of field focused on its subject (Shot.fz). 2.5D. Every set is a diorama of flat drawn cards
// (art.ts) at different depths, each diorama far from the others (DX apart); the camera moves through them, so near
// cards slide past far ones (the parallax that makes flat art read as depth). All times come from the words.
import * as THREE from 'three';
import { Core, DEFAULT_GRADE, Grade } from '../../engine/core';
import { easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, lerp, noise1, remap, smoothstep } from '../../engine/util';
import { Callout, Word } from '../../types';
import words from './words.json';
import * as A from '../coldopen/art';
import * as T from '../../art/toon';
import { Rig, walk } from '../../art/rig';
import * as E from '../../art/eras';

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
  doors: at("You're") - 0.6,
  oath: at('oath'),
  united: at('United'),
  explode: at('explode'),
  face: at('face'),
  and: at('And'),
  wants: at('wants'),
  ecuJ: at('know', 1) + 0.08,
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
  we: at('we'),
  jacket: at('Before', 0),
  billions: at('Before', 1),
  name: at('Before', 2),
  right: at('Right'),
  sperm: at('sperm'),
  notEven: at('even', 1) - 0.26,
  ceo: at('CEO'),
  baby: at('baby'),
  go: at('sperm'), // the lights go out on "sperm"
  track: at('sperm') + 0.75,
  raceW: at('race'),
  end: endOf('life') + 2.0,
};
export const DURATION = W.end;

// the callouts: clean HUD text over the render (src/Hud.tsx), never bloomed, blurred or out of frame
export const CALLOUTS: Callout[] = [
  { a: 0.84, b: W.doors, kind: 'title', text: 'DECEMBER 2026', x: 0.5, y: 0.2 },
  { a: W.resigned + 0.2, b: W.and11, kind: 'box', text: 'NOV 11, 2026', sub: 'RESIGNS', x: 0.24, y: 0.16 },
  { a: W.gave + 0.4, b: W.and11, kind: 'stat', text: '−$189,000,000', sub: 'IN STOCK, FORFEITED', x: 0.72, y: 0.2, color: '#ff6a6a' },
  { a: W.so + 1.6, b: W.holding, kind: 'place', text: 'ONEIDA, KENTUCKY', sub: 'Boarding school · 1973', x: 0.06, y: 0.13 },
  { a: W.so + 2.3, b: W.holding, kind: 'box', text: 'AGE 9', x: 0.86, y: 0.14 },
  // the rewind lands in three places (bottom left: the tape's REWIND sits top left)
  { a: W.jacket + 0.12, b: W.billions, kind: 'place', text: 'SAN JOSE · 1993', sub: "A Denny's booth: Nvidia is born", x: 0.06, y: 0.84 },
  { a: W.billions + 0.12, b: W.name, kind: 'place', text: 'PORTLAND · 1978', sub: "Busboy at Denny's, age 15", x: 0.06, y: 0.84 },
  { a: W.name + 0.12, b: W.right - 0.05, kind: 'place', text: 'TAINAN, TAIWAN', sub: 'February 17, 1963', x: 0.06, y: 0.84 },
  // the race, as a live broadcast
  { a: W.right + 0.35, b: W.go + 0.6, kind: 'box', text: '● LIVE', sub: 'THE RACE OF YOUR LIFE', x: 0.13, y: 0.1, color: '#ff3040' },
  { a: W.right + 1.0, b: W.notEven, kind: 'stat', text: '250,000,000', sub: 'SWIMMERS ON THE LINE', x: 0.76, y: 0.2, color: '#ffd24a' },
  { a: W.notEven + 0.25, b: W.go - 0.45, kind: 'box', text: 'LANE 9 · YOU', sub: 'ODDS: 1 IN 250 MILLION', x: 0.74, y: 0.2, color: '#e8283a' },
  { a: W.track + 0.1, b: W.raceW + 0.5, kind: 'stat', text: '#', sub: 'YOUR POSITION', count: [148301227, 2], x: 0.78, y: 0.17, color: '#F6F1E8' },
  { a: W.raceW + 0.55, b: W.end - 0.45, kind: 'stat', text: '1ST', sub: 'YOUR POSITION', x: 0.78, y: 0.17, color: '#ffd24a' },
];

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
  fz?: number | ((t: number) => number | undefined); // the subject's z: depth of field focuses there (none: no DOF)
  ap?: number; // aperture (default 3)
  fd?: (t: number, cam: Cam) => number; // or the focus distance itself (cameras that look along x)
  blur?: number; // motion-blur subframes at quality 1
}

function move(t: number, a: number, b: number, p0: THREE.Vector3, p1: THREE.Vector3, ease = easeInOutSine) {
  return p0.clone().lerp(p1, ease(remap(t, a, b)));
}
/** A whip pan into the shot: the aim starts far to one side and snaps on (blur it with subframes). */
function whip(c: Cam, t: number, t0: number, dir: number, d = 0.22) {
  const k = 1 - easeOutCubic(remap(t, t0, t0 + d));
  c.tgt = c.tgt.clone().add(V(dir * 4 * k, 0, 0));
  return c;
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
const D = { back: 0, front: 1, stage: 2, desk: 3, hq: 4, ky: 5, globe: 6, race: 7, diner: 8, nursery: 9 } as const;
const X = (d: number) => d * DX;

const SEAT_Y = 0.25; // a seated character's feet (legs hidden behind the table, the torso just above its top at 1.0 m)
const HEAD_SEATED = SEAT_Y + A.CH_H * (1 - 270 / 820); // the eye line of a seated character
const STAND = A.CH_H * (1 - 270 / 820); // the eye line of a standing one (the old cards' head height, so the cameras still frame)
// a toon bust card (canvas 1000 x 1700) at 1167 px a metre x 1.25: TW x TH, the eye line EYE above its bottom
const TW = 1.07;
const TH = 1.82;
const EYE = 1.393;
const SEAT_B = HEAD_SEATED - EYE;
const SENATORS = [T.SEN_C, T.SEN_B, T.SEN_A, T.SEN_D, T.SEN_E];
// 1993: thirty, black hair, a blazer, no leather yet; two co-founders (generic toons, not likenesses)
const J93: T.Toon = { ...T.JENSEN, hairColor: '#17151a', grey: 0, top: 'suit', topColor: '#55688a', shirt: '#f0ece2', age: 0.2, stubble: 0.05, seed: 20 };
const CO1: T.Toon = { skin: '#f0c4a2', hair: 'short', hairColor: '#5a3a24', grey: 0, top: 'suit', topColor: '#7a5a3a', shirt: '#e8e2d4', age: 0.3, stubble: 0.5, jaw: 1.04, heavy: 0.3, seed: 21 };
const CO2: T.Toon = { skin: '#eec6a6', hair: 'side', hairColor: '#2a2018', grey: 0, top: 'suit', topColor: '#3c5a46', shirt: '#f2efe8', age: 0.3, stubble: 0, jaw: 0.95, seed: 22 };
// 1978: fifteen, a busboy in white
const BUSBOY: T.Toon = { ...T.TEEN, topColor: '#f2f0ea', shirt: '#f2f0ea', pants: '#2a2a30', seed: 13 };
/** Swap a card's picture (colour and depth pass together). */
function setMap(m: THREE.Mesh, map: THREE.Texture) {
  const mat = m.material as THREE.MeshBasicMaterial;
  if (mat.map !== map) {
    mat.map = map;
    mat.needsUpdate = true;
  }
  const u = (m.userData.normalMaterial as THREE.ShaderMaterial).uniforms;
  u.map.value = map;
  u.cut.value = 0.5;
}

function buildShots(): Shot[] {
  const xf = X(D.front);
  const xb = X(D.back);
  const xd = X(D.diner);
  const xn = X(D.nursery);
  const xs = X(D.race);
  const shots: Shot[] = [
    {
      // 0: "It's December 2026": an extreme close-up of the chairman's gavel; it slams, the frame jolts, the date slams in
      id: 'gavel slam',
      fz: -6.15,
      ap: 5,
      a: W.open, b: W.doors, bg: '#1a1410',
      blur: 4,
      cam: (t) => shake({ pos: move(t, 0, W.doors, V(xb + 0.95, 2.02, -5.45), V(xb + 0.9, 2.0, -5.6)), tgt: V(xb + 0.78, 1.95, -6.15), fov: 36 }, t, 0.42, 0.05, 7),
      act: (t, f) => {
        f.senators.forEach((m, i) => f.setToon(m, SENATORS[i], 'stern'));
        f.show(f.gavel, f.block, f.title);
        const up = t < 0.3 ? easeOutCubic(remap(t, 0, 0.3)) : 1 - easeInOutCubic(remap(t, 0.3, 0.42));
        f.gavel.rotation.z = -1.0 * up;
      },
      grade: (t) => ({ flash: 0.35 * Math.exp(-Math.max(0, t - 0.42) * 12) * (t > 0.42 ? 1 : 0) }),
    },
    {
      // 1: "You're sitting under oath": the doors burst open and the camera rushes the room
      id: 'doors burst open',
      fz: -0.45,
      a: W.doors, b: W.oath, bg: '#1a1410',
      blur: 5,
      cam: (t) => shake({ pos: move(t, W.doors, W.oath, V(xb, 1.6, 5.4), V(xb + 0.1, 1.55, 0.9), (u) => u * u), tgt: V(xb, 1.7, -6), fov: 42 }, t, W.doors + 0.12, 0.05, 6),
      act: (t, f) => {
        const k = easeOutCubic(remap(t, W.doors, W.doors + 0.35));
        f.doors[0].rotation.y = k * 1.75;
        f.doors[1].rotation.y = -k * 1.75;
        // he walks down the aisle to the table, head to shoes, from behind
        f.jensenBack.visible = false;
        f.jWalk.root.visible = true;
        f.jWalk.place(xb, 0, lerp(0.7, -0.25, remap(t, W.doors, W.oath)));
        f.jWalk.pose(walk(t * 1.6, 'back'));
        f.senators.forEach((m, i) => f.setToon(m, SENATORS[i], 'stern'));
      },
    },
    {
      // 2: "...oath": his right hand, raised, fills the frame; his face soft behind it
      id: 'the oath: raised hand',
      fz: -1.2,
      ap: 6,
      a: W.oath, b: W.united, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.oath, W.united, V(xf - 0.2, HEAD_SEATED + 0.02, -0.42), V(xf - 0.22, HEAD_SEATED, -0.58)), tgt: V(xf - 0.2, HEAD_SEATED - 0.04, -1.25), fov: 36 }),
      act: (t, f) => {
        f.setToon(f.jensenFront, T.JENSEN, 'stern', 1, SEAT_B);
        f.show(f.oathHand);
        f.oathHand.position.set(xf - 0.3, HEAD_SEATED - 0.36 + 0.02 * easeOutCubic(remap(t, W.oath, W.oath + 0.3)), -1.2);
      },
    },
    {
      // 3: "the United States Senate": low angle up at the dais, five senators towering
      id: 'the dais, from below',
      fz: -6.6,
      a: W.united, b: W.flash, bg: '#1a1410',
      cam: (t) => ({ pos: move(t, W.united, W.flash, V(xb, 0.75, -2.4), V(xb, 0.85, -3.3)), tgt: V(xb, 2.55, -6.6), fov: 50 }),
      act: (t, f) => {
        f.setToon(f.jensenBack, T.JENSEN, 'back');
        f.senators.forEach((m, i) => f.setToon(m, SENATORS[i], 'stern'));
      },
    },
    {
      // 4: "Flashbulbs": into a press camera's lens; it fires
      id: 'press camera fires',
      fz: 0.5,
      a: W.flash, b: W.explode, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.flash, W.explode, V(xf + 1.2, 1.45, 1.45), V(xf + 1.2, 1.45, 1.15)), tgt: V(xf + 1.2, 1.43, 0.5), fov: 40 }),
      act: (t, f) => {
        f.show(f.pressCam, f.camFlash);
        f.camFlash.visible = t > W.flash + 0.22;
        f.camFlash.scale.setScalar(1 + (t - W.flash) * 2);
      },
      grade: (t) => ({ flash: t > W.flash + 0.22 ? 0.9 * Math.exp(-(t - W.flash - 0.22) * 9) : 0 }),
    },
    {
      // 5: "explode": a whip pan onto him, flashes popping everywhere, the frame jolting with each
      id: 'flashbulbs: front, the witness table',
      fz: -1.4,
      a: W.explode, b: W.face, bg: '#20140e',
      blur: 5,
      cam: (t) => {
        let c: Cam = whip({ pos: move(t, W.explode, W.face, V(xf + 0.3, 1.5, 1.6), V(xf + 0.15, 1.48, 1.0)), tgt: V(xf, 1.35, -1.4), fov: 38 }, t, W.explode, 1);
        for (const dt of [0.15, 0.45, 0.75]) c = shake(c, t, W.explode + dt, 0.03, 10);
        return c;
      },
      act: (t, f) => {
        f.setToon(f.jensenFront, T.JENSEN, 'stern', 1, SEAT_B);
        f.flashes(t, W.explode - 0.1, 9);
      },
      grade: (t) => ({ flash: f_flashGrade(t, W.explode - 0.15) }),
    },
    {
      // 6: "in your face": an extreme close-up, he squints into the white-out
      id: 'squint into the flash',
      fz: -1.4,
      a: W.face, b: W.and, bg: '#20140e',
      cam: (t) => shake({ pos: move(t, W.face, W.and, V(xf, HEAD_SEATED + 0.03, -0.78), V(xf, HEAD_SEATED + 0.03, -0.86)), tgt: V(xf, HEAD_SEATED, -1.4), fov: 30 }, t, W.face + 0.1, 0.02, 8),
      act: (t, f) => f.setToon(f.jensenFront, T.JENSEN, t > W.face + 0.1 && t < W.face + 0.45 ? 'blink' : 'worried', 1, SEAT_B, 2),
      grade: (t) => ({ flash: t > W.face + 0.08 ? 1.1 * Math.exp(-(t - W.face - 0.08) * 6) : 0 }),
    },
    {
      // 7: "And every senator in the room": a fast track past five hard faces
      id: 'track along the senators',
      fz: -6.6,
      a: W.and, b: W.wants, bg: '#1a1410',
      blur: 4,
      cam: (t) => {
        const x = lerp(xb - 4.6, xb + 2.4, easeInOutSine(remap(t, W.and, W.wants)));
        return { pos: V(x, 2.3, -4.7), tgt: V(x + 0.3, 2.15, -6.6), fov: 38 };
      },
      act: (t, f) => f.senators.forEach((m, i) => f.setToon(m, SENATORS[i], 'stern')),
    },
    {
      // 8: "wants to know one thing:": push in on the chairman; his finger jabs at you
      id: 'the chairman points',
      fz: -6.4,
      a: W.wants, b: W.what, bg: '#1a1410',
      cam: (t) => ({ pos: move(t, W.wants, W.what, V(xb - 0.25, 2.25, -4.6), V(xb - 0.1, 2.22, -5.15)), tgt: V(xb - 0.05, 2.1, -6.6), fov: 40 }),
      act: (t, f) => {
        const talking = Math.floor(t * 8) % 2 === 0;
        f.senators.forEach((m, i) => f.setToon(m, SENATORS[i], i === 2 ? (talking ? 'glare' : 'stern') : 'stern'));
        f.show(f.pointHand);
        let jab = 0;
        for (const tt of [at('know'), at('thing')]) jab = Math.max(jab, Math.exp(-Math.max(0, t - tt) * 7) * (t > tt ? 1 : 0));
        f.pointHand.position.set(xb + 0.3 - 0.06 * jab, 2.0 + 0.03 * jab, -6.05 + 0.35 * jab);
      },
    },
    {
      // 9: "What did you know?": a crash zoom into his mouth, the frame shaking
      id: 'crash zoom: what did you know',
      fz: -6.6,
      a: W.what, b: W.ecuJ, bg: '#1a1410',
      cam: (t) => shake({ pos: V(xb, 2.2, -5.4), tgt: V(xb, 2.12, -6.6), fov: lerp(34, 13, easeOutCubic(remap(t, W.what, W.what + 0.14))) }, t, W.what + 0.12, 0.012, 5),
      act: (t, f) => f.senators.forEach((m, i) => f.setToon(m, SENATORS[i], i === 2 ? 'glare' : 'stern', 1, undefined, i === 2 ? 2 : 1)),
    },
    {
      // 10: smash cut to his eyes: worry, a bead of sweat rolling down, then a flash into "Six weeks ago"
      id: 'his eyes, the sweat',
      fz: -1.4,
      a: W.ecuJ, b: W.six, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.ecuJ, W.six, V(xf, HEAD_SEATED + 0.02, -0.86), V(xf, HEAD_SEATED + 0.02, -0.96)), tgt: V(xf, HEAD_SEATED, -1.4), fov: 24 }),
      act: (t, f) => {
        f.setToon(f.jensenFront, T.JENSEN, 'worried', 1, SEAT_B, 2);
        f.show(f.sweat);
        const k = easeInOutSine(remap(t, W.ecuJ + 0.1, W.six));
        f.sweat.position.set(xf + 0.135, HEAD_SEATED - 0.01 - 0.09 * k, -1.37);
      },
      grade: (t) => ({ flash: 1.2 * smoothstep(W.six - 0.15, W.six, t) }),
    },
    {
      // 4: six weeks ago: the keynote stage, arms up, the screen counting to five trillion
      id: 'keynote: the king of AI',
      fz: -2.6,
      a: W.six, b: W.then, bg: '#05070c',
      hand: 0.6,
      cam: (t) => ({ pos: move(t, W.six, W.then, V(X(D.stage), 0.9, 6.0), V(X(D.stage), 2.8, 0.4), easeInOutCubic), tgt: V(X(D.stage), 3.45, -4), fov: 46 }), // ends in front of the crowd: the whole screen, him from the waist up
      act: (t, f) => {
        // the full rig, arms up (the bust card had no arms)
        f.stageJensen.visible = false;
        const up = easeOutCubic(remap(t, W.six + 0.2, W.six + 1.0));
        f.stageRig.root.visible = true;
        f.stageRig.place(X(D.stage), 0.9, -2.6);
        f.stageRig.pose({ expr: f.blink(t) ? 'blink' : 'smile', armL: [2.5 * up + 0.07, 0.25 * up, 0], armR: [2.5 * up + 0.07, 0.25 * up, 0], legL: [0.06, 0], legR: [0.06, 0], handL: 'open', handR: 'open', bob: 0.015 * Math.abs(Math.sin(t * 6)) });
        const v = lerp(1, 5, easeOutCubic(remap(t, W.six + 2.4, W.six + 5.2)));
        f.drawScreen(v, t);
      },
    },
    {
      // 5: the story breaks: newspapers slam onto a desk, one per beat
      id: 'headlines slam down',
      fz: -2.95,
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
      fz: (t) => f_walk(t).z,
      a: W.resigned, b: W.and11, bg: '#6a8ab8',
      cam: (t) => {
        const p = f_walk(t);
        return { pos: V(p.x + 0.25, 1.25, p.z + 1.7), tgt: V(p.x, 1.1, p.z - 2), fov: 40 }; // toon: closer, waist up
      },
      act: (t, f) => {
        const p = f_walk(t);
        f.setToon(f.walker, T.JENSEN, 'sad');
        const bob = Math.abs(Math.sin(t * 6.5)) * 0.03;
        f.walker.position.set(p.x, STAND - EYE + bob, p.z);
        f.box.position.set(p.x + 0.02, 0.5 + bob, p.z + 0.15);
        f.walker.rotation.z = 0.03 * Math.sin(t * 6.5);
      },
      grade: () => ({ sat: 0.75 }),
    },
    {
      // 7: eleven days later: back at the table, a single dollar floats down in front of him
      id: 'the $1 floats down',
      fz: -1.4,
      a: W.and11, b: W.so, bg: '#20140e',
      cam: (t) => ({ pos: move(t, W.and11, W.so, V(xf - 0.25, 1.42, 2.4), V(xf - 0.25, 1.8, 1.55)), tgt: move(t, W.and11, W.so, V(xf, 1.25, -1.4), V(xf - 0.2, 1.08, -1.2)), fov: 38 }),
      act: (t, f) => {
        const landed = t > W.dollar + 0.5;
        f.setToon(f.jensenFront, T.JENSEN, landed ? 'smug' : f.blink(t) ? 'blink' : 'neutral', 1, SEAT_B);
        const k = remap(t, W.dollar - 1.6, W.dollar + 0.5);
        const b = f.bill;
        b.visible = true;
        // it flutters down on the open table, left of him, well clear of the mics (right side)
        b.position.set(lerp(xf - 0.2, xf - 0.78, k) + 0.18 * Math.sin(k * 7) * (1 - k), lerp(2.6, 0.95, easeInOutSine(k)), -0.6);
        b.rotation.set(lerp(-0.2, -1.2, smoothstep(0.75, 1, k)), 0, 0.1 + 0.4 * Math.sin(k * 7) * (1 - k));
        f.billShadow.visible = k > 0.6;
        const sm = f.billShadow.material as THREE.MeshBasicMaterial;
        sm.opacity = smoothstep(0.6, 1, k);
      },
    },
    {
      // 8: the kid in Kentucky, scrubbing toilets
      id: 'Kentucky: the toilet brush',
      fz: -2.5,
      a: W.so, b: W.holding, bg: '#d8efe6',
      // full body, head to shoes: the kid beside the toilet, scrubbing with the brush in his hand
      cam: (t) => ({ pos: move(t, W.so, W.holding, V(X(D.ky) - 0.05, 0.78, 0.35), V(X(D.ky) - 0.1, 0.74, -0.15)), tgt: V(X(D.ky) - 0.12, 0.62, -2.5), fov: 40 }),
      act: (t, f) => {
        const s = Math.sin(t * 10);
        // his right hand (screen left) reaches down into the bowl and scrubs; the other steadies on his knee
        f.kidRig.pose({ expr: 'worried', armL: [0.28 + 0.05 * s, 0.12 + 0.15 * s, 0.1], armR: [0.1, -0.12, 0], legL: [0.16, -0.06], legR: [0.04, 0], handL: 'grip', handR: 'open', lean: 0.45 + 0.02 * s, bob: -0.05 });
        const h = f.kidRig.handWorld(0);
        f.brush.position.set(h.x, h.y - 0.02, -2.39); // the handle's top in his fist, in front of the bowl
        f.brush.rotation.z = -0.5 + 0.12 * s; // the bristles down into the bowl
      },
    },
    {
      // 9: the grown man holding the AI economy: a glowing globe of circuits, which cracks
      id: 'the globe in his hands',
      fz: -2.6,
      a: W.holding, b: W.we, bg: '#03050a',
      cam: (t) => shake({ pos: move(t, W.holding, W.rewind, V(X(D.globe), 1.15, -0.1), V(X(D.globe), 1.1, -0.85)), tgt: V(X(D.globe), 0.95, -2.4), fov: 40 }, t, W.almost + 0.3, 0.07, 3),
      act: (t, f) => {
        const cracked = t > W.almost + 0.3;
        f.setToon(f.globeJensen, T.JENSEN, cracked ? 'shock' : 'smug');
        f.globe.rotation.y = t * 0.6;
        (f.globe.material as THREE.MeshBasicMaterial).map = cracked ? f.globeTex[1] : f.globeTex[0];
        (f.globeGlow.material as THREE.MeshBasicMaterial).color.set(cracked ? '#ff3040' : '#46ff8a');
      },
      grade: (t) => ({ flash: 0.5 * (1 - smoothstep(W.almost + 0.3, W.almost + 0.6, t)) * (t > W.almost + 0.3 ? 1 : 0) }),
    },
    {
      // 10: the tape runs back through everything we just saw: each shot plays backwards for a beat
      id: 'rewind: the tape runs back',
      a: W.we, b: W.jacket, bg: '#000000',
      blur: 4,
      fz: (t) => {
        const c = clipAt(t);
        return c.s.fz === undefined ? undefined : typeof c.s.fz === 'number' ? c.s.fz : c.s.fz(c.st);
      },
      cam: (t) => {
        const c = clipAt(t);
        return c.s.cam(c.st);
      },
      act: (t, f) => {
        const c = clipAt(t);
        c.s.act?.(c.st, f);
        f.overlay(Math.round(lerp(2026, 1994, remap(t, W.we, W.jacket))), t);
      },
      grade: (t) => {
        const c = clipAt(t);
        const g = c.s.grade ? c.s.grade(c.st) : {};
        return { ...g, sat: (g.sat ?? 1.12) * 0.7, contrast: 1.15, flash: Math.max(g.flash ?? 0, 0.4 * Math.exp(-c.dt * 20)) };
      },
    },
    {
      // 11: 1993, before the jacket: three engineers in a diner booth, the idea sketched on a napkin
      id: '1993: the diner booth',
      fz: -1.45,
      a: W.jacket, b: W.billions, bg: '#20140e',
      blur: 4,
      cam: (t) => whip({ pos: move(t, W.jacket, W.billions, V(xd + 0.3, 1.42, 1.0), V(xd + 0.12, 1.32, 0.45)), tgt: V(xd, 1.08, -1.4), fov: 42 }, t, W.jacket, -1, 0.2),
      act: (t, f) => {
        f.diner(true, t);
        f.overlay(Math.round(lerp(1994, 1993, remap(t, W.jacket, W.jacket + 0.2))), t);
      },
      grade: () => ({ sat: 0.95, warm: 0.1 }),
    },
    {
      // 12: 1978, before the billions: the same diner, fifteen years earlier; a teenage busboy carries the dishes
      id: '1978: the busboy',
      fz: (t) => -lerp(3.3, 2.2, remap(t, W.billions, W.name)),
      a: W.billions, b: W.name, bg: '#20140e',
      blur: 4,
      cam: (t) => whip({ pos: move(t, W.billions, W.name, V(xd + 1.45, 1.05, 0.9), V(xd + 1.5, 0.98, 0.5)), tgt: V(xd + 1.7, 0.78, -3), fov: 40 }, t, W.billions, -1, 0.2),
      act: (t, f) => {
        f.diner(false, t);
        f.overlay(Math.round(lerp(1993, 1978, remap(t, W.billions, W.billions + 0.25))), t);
      },
      grade: () => ({ sat: 0.62, warm: 0.12, contrast: 1.06, exposure: 0.98 }),
    },
    {
      // 13: 1963, before you even had a name: Tainan, a nursery; the card on his bassinet has a blank where the name goes
      id: '1963: no name yet',
      fz: -1.25,
      a: W.name, b: W.right, bg: '#88a898',
      blur: 4,
      cam: (t) => whip({ pos: move(t, W.name, W.right, V(xn + 0.05, 1.3, 0.45), V(xn, 0.78, -0.4)), tgt: move(t, W.name + 0.5, W.right - 0.25, V(xn, 1.15, -1.25), V(xn, 0.62, -1.2)), fov: 40 }, t, W.name, -1, 0.2),
      act: (t, f) => {
        f.setToon(f.baby, T.BABY, f.blink(t) ? 'blink' : 'smile', 0.62, 1.2 - EYE * 0.62);
        f.overlay(Math.round(lerp(1978, 1963, remap(t, W.name, W.name + 0.3))), t);
      },
      grade: (t) => ({ sat: 0.62, warm: 0.05, exposure: 0.92, flash: smoothstep(W.right - 0.25, W.right, t) * 1.3 }),
    },
    {
      // 14: the race, from above: a white flash, then down onto the start line, every lane full
      id: 'race: the start line from above',
      a: W.right, b: W.notEven, bg: '#14061e',
      blur: 3,
      cam: (t) => ({ pos: move(t, W.right, W.notEven, V(xs + 7, 7.5, 7.5), V(xs + 2.6, 1.25, 3.0), easeInOutCubic), tgt: move(t, W.right, W.notEven, V(xs - 1.5, 0, 0), V(xs - 0.6, 0.15, 0.3)), fov: 44 }),
      act: (t, f) => f.race(t),
      grade: (t) => ({ sat: 1.2, flash: 1.0 * (1 - smoothstep(W.right, W.right + 0.4, t)) }),
    },
    {
      // 15: you, in lane 9: the headband, the stare; the start lights reflect red on your face
      id: 'race: you, lane 9',
      fd: (t, c) => c.pos.distanceTo(heroHead(t)), ap: 6,
      a: W.notEven, b: W.go - 0.4, bg: '#14061e',
      cam: (t) => ({ pos: move(t, W.notEven, W.go - 0.4, V(xs + 0.68, 0.2, 0.7), V(xs + 0.52, 0.17, 0.58)), tgt: V(xs - 0.14, 0.1, 0.3), fov: 38 }),
      act: (t, f) => f.race(t),
      grade: () => ({ sat: 1.2 }),
    },
    {
      // 16: the fifth light, then lights out on "sperm": the whole field explodes toward the lens
      id: 'race: lights out',
      fd: (t, c) => c.pos.distanceTo(heroHead(t)),
      a: W.go - 0.4, b: W.track, bg: '#14061e',
      blur: 4,
      cam: (t) => shake({ pos: move(t, W.go - 0.4, W.track, V(xs + 2.3, 0.5, 2.5), V(xs + 3.1, 0.6, 2.9)), tgt: V(xs + 0.3, 0.4, 0.2), fov: 46 }, t, W.go, 0.09, 5),
      act: (t, f) => f.race(t),
      grade: (t) => ({ sat: 1.2, flash: t > W.go ? 0.6 * Math.exp(-(t - W.go) * 9) : 0 }),
    },
    {
      // 17: tracking beside you: you weave through the pack and climb, a hundred million places in two seconds
      id: 'race: through the pack',
      fd: (t, c) => c.pos.distanceTo(heroHead(t)), ap: 4,
      a: W.track, b: W.raceW, bg: '#14061e',
      blur: 4,
      cam: (t) => {
        const h = heroX(t);
        return { pos: V(h + 0.1, 0.36, heroZ(t) + 1.4), tgt: V(h - 0.25, 0.1, heroZ(t)), fov: 42, roll: 0.02 * Math.sin(t * 3) };
      },
      act: (t, f) => f.race(t),
      grade: () => ({ sat: 1.2 }),
    },
    {
      // 18: the chase: behind you, nobody left ahead, the egg filling the frame, then white
      id: 'race: the egg',
      fd: (t, c) => c.pos.distanceTo(heroHead(t)), ap: 1.5,
      a: W.raceW, b: W.end, bg: '#14061e',
      blur: 4,
      cam: (t) => {
        const h = heroX(t);
        return { pos: V(h - 1.0, 0.4, heroZ(t) + 0.35), tgt: V(h + 4, 0.42, heroZ(t)), fov: lerp(50, 38, remap(t, W.raceW, W.end)) };
      },
      act: (t, f) => f.race(t),
      grade: (t) => ({ sat: 1.2, flash: smoothstep(W.end - 0.55, W.end - 0.1, t) * 1.2 }),
    },
  ];
  // the montage's clips: these shots, newest first, each played backwards over its last 1.8 s
  const CLIPS = ['the globe in his hands', 'Kentucky: the toilet brush', 'the $1 floats down', 'HQ: walking out', 'headlines slam down', 'keynote: the king of AI', 'the chairman points', 'gavel slam'];
  function clipAt(t: number) {
    const k = remap(t, W.we, W.jacket) * CLIPS.length;
    const i = Math.min(CLIPS.length - 1, Math.floor(k));
    const u = Math.min(1, k - i);
    const s = shots.find((x) => x.id === CLIPS[i])!;
    const b = s.b - 0.05, a = Math.max(s.a + 0.05, b - 1.8);
    return { s, st: lerp(b, a, u), dt: (u * (W.jacket - W.we)) / CLIPS.length };
  }
  return shots;
}

/** Where he walks out of HQ: from the doors towards the camera. */
function f_walk(t: number) {
  const k = remap(t, W.resigned, W.and11);
  return { x: X(D.hq) + lerp(0.2, -0.1, k), z: lerp(-5.6, -2.4, k) };
}
/** The hero's head in the race: off the line slowly (the pack swallows him), then he finds another gear. */
function heroX(t: number) {
  const u = Math.max(0, t - W.go);
  const v = -0.08 + 3.4 * (u - (1 - Math.exp(-4 * u)) / 4) + 0.75 * Math.max(0, u - 1) ** 2;
  // he eases to a stop at the egg (its face at +30.2), so the chase camera never flies through it
  const L = 30;
  return X(D.race) + (v < L - 2 ? v : L - 2 * Math.exp(-(v - L + 2) / 2));
}
function heroHead(t: number) {
  return V(heroX(t), 0.08, heroZ(t));
}
function heroZ(t: number) {
  const u = Math.max(0, t - W.go);
  return 0.3 + 0.32 * Math.sin(u * 2.2) * smoothstep(0.3, 1.2, u);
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
  gavel!: THREE.Mesh;
  block!: THREE.Mesh;
  title!: THREE.Mesh;
  oathHand!: THREE.Mesh;
  pointHand!: THREE.Mesh;
  pressCam!: THREE.Mesh;
  camFlash!: THREE.Mesh;
  sweat!: THREE.Mesh;
  extras: THREE.Mesh[] = [];
  box!: THREE.Mesh;
  brush!: THREE.Mesh;
  kidRig!: Rig;
  jWalk!: Rig;
  stageRig!: Rig;
  globeJensen!: THREE.Mesh;
  globe!: THREE.Mesh;
  globeGlow!: THREE.Mesh;
  globeTex: THREE.Texture[] = [];
  papers: THREE.Mesh[] = [];
  paperRest: { x: number; y: number; z: number; r: number }[] = [];
  bill!: THREE.Mesh;
  billShadow!: THREE.Mesh;
  flashCards: THREE.Mesh[] = [];
  lossLabel!: THREE.Mesh;
  dateLabel!: THREE.Mesh;
  kyLabel!: THREE.Mesh;
  ageLabel!: THREE.Mesh;
  swimmers: { m: THREE.Mesh; kind: E.SwimKind; z: number; x0: number; v: number; d: number; i: number }[] = [];
  hero!: THREE.Mesh;
  gantry!: THREE.Mesh;
  redGlow!: THREE.Mesh;
  founders: THREE.Mesh[] = [];
  dinerTab!: THREE.Mesh;
  busboy!: Rig;
  tub!: THREE.Mesh;
  baby!: THREE.Mesh;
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
    // the depth pass (DOF) sees the drawing's silhouette, not its rectangle; glows write no depth
    mesh.userData.normalMaterial = new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, cut: { value: o.additive ? 2 : map ? 0.5 : -1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform float cut; varying vec2 vUv; void main(){ if (cut > 1.0 || (cut > 0.0 && texture2D(map, vUv).a < cut)) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }',
    });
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
  /** A toon bust card at x, z, its eye line at eye (scaled by s). */
  toonCard(x: number, eye: number, z: number, s = 1) {
    return this.card(null, TW, TH, x, eye - EYE * s, z);
  }
  /** Show a toon in an expression on a card (colour and depth pass), at a scale, breathing a little. */
  setToon(m: THREE.Mesh, who: T.Toon, e: T.Expr, s = 1, y?: number, res = 1) {
    const map = T.bust(who, e, res);
    (m.material as THREE.MeshBasicMaterial).map = map;
    (m.material as THREE.MeshBasicMaterial).needsUpdate = true;
    const u = (m.userData.normalMaterial as THREE.ShaderMaterial).uniforms;
    u.map.value = map;
    u.cut.value = 0.5;
    m.scale.set(s, s * (1 + 0.006 * Math.sin(this.curT * 2.4 + m.id)), 1);
    if (y !== undefined) m.position.y = y;
  }
  /** Show props that only some shots use (render() hides them all before each shot's act). */
  show(...ms: THREE.Mesh[]) {
    for (const m of ms) m.visible = true;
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
      this.card(T.senateWallBG(), 16, 9, x, -0.6, -9.5);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: A.carpet(), fog: false }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0, -2);
      s.add(floor);
      for (let i = 0; i < 5; i++) this.senators.push(this.toonCard(x - 4.4 + i * 2.2, 1.0 + STAND, -6.6));
      const names = ['SEN. HALE', 'SEN. ORTIZ', 'CHAIRMAN', 'SEN. BRANDT', 'SEN. COLE'];
      this.card(T.daisFront(names, names.map((_, i) => ((i * 2.2 - 4.4 + 7) / 14) * 4096)), 14, 2.45, x, -0.55, -6.0);
      // the gavel on its block, on the dais top in front of the chairman
      this.block = this.card(T.soundBlock(), 0.2, 0.06, x + 0.7, 1.885, -6.12);
      this.gavel = this.card(T.gavel(), 0.36, 0.094, x + 0.7, 1.905, -6.1, { center: true });
      this.gavel.geometry.translate(-0.18, 0.047, 0); // pivot at the handle's end
      this.gavel.position.x = x + 0.98;
      this.title = this.card(T.titleCard('DECEMBER 2026'), 0.5, 0.094, x, 0, -6.0, { center: true });
      this.pointHand = this.card(T.hand('point', SENATORS[2].skin, SENATORS[2].topColor), 0.62, 0.48, x, 0, -6.3, { center: true });
      this.card(A.witnessTable(false), 4.2, 1.0, x, 0, -1.0);
      this.card(A.mics(), 1.6, 0.8, x, 0.87, -1.1); // the bases on the table's drawn top (0.82-0.92 m)
      this.jensenBack = this.toonCard(x, HEAD_SEATED, -0.45);
      this.jWalk = new Rig(T.JENSEN, 0.6);
      s.add(this.jWalk.root);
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
      this.card(T.galleryBG(), 12, 6.75, x, -1.2, -6.0);
      this.card(T.glowTex('#ff9a50'), 2.2, 2.2, x, HEAD_SEATED + 0.1, -1.9, { center: true, additive: true });
      this.jensenFront = this.toonCard(x, HEAD_SEATED, -1.4);
      this.oathHand = this.card(T.hand('oath', T.JENSEN.skin, T.JENSEN.topColor), 0.26, 0.43, x, 0, -1.2);
      this.sweat = this.card(T.sweatDrop(), 0.02, 0.031, x, 0, -1.37, { center: true });
      this.pressCam = this.card(T.pressCamera(), 0.5, 0.457, x + 1.2, 1.2, 0.5);
      this.camFlash = this.card(A.flashBurst(), 0.6, 0.6, x + 1.2, 1.64, 0.52, { center: true, additive: true });
      this.card(A.witnessTable(true), 4.2, 1.0, x, 0, -0.8);
      const mic = this.card(A.mics(), 1.0, 0.5, x + 0.62, 0.87, -0.84); // on the table top, just behind its front edge
      mic.rotation.y = -0.1;
      this.card(A.photographer(false), 1.1, 1.32, x - 1.35, -0.35, 0.9);
      this.card(A.photographer(true), 1.1, 1.32, x + 1.45, -0.4, 1.0);
      const fb = A.flashBurst();
      for (let i = 0; i < 9; i++) {
        const m = this.card(fb, 1.4, 1.4, x + Math.sin(i * 2.3) * 2.4, 1.2 + Math.cos(i * 1.7) * 0.6, -3 + (i % 3) * 1.6, { center: true, additive: true });
        m.visible = false;
        this.flashCards.push(m);
      }
      this.bill = this.card(T.dollarBill(), 0.46, 0.196, x, 2, -0.62, { center: true });
      { // a slight curl at both ends, like a real note
        const g = new THREE.PlaneGeometry(0.46, 0.196, 16, 1), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * (p.getX(i) / 0.23) ** 2);
        this.bill.geometry.dispose();
        this.bill.geometry = g;
      }
      this.billShadow = this.card(T.contactShadow(), 0.56, 0.26, x - 0.78, 0.921, -0.6, { center: true });
      this.billShadow.rotation.x = -Math.PI / 2;
    }
    // ---- D.stage: the keynote
    {
      const x = X(D.stage);
      this.card(A.stageBack(), 18, 10.1, x, -1.5, -8);
      this.card(this.screen.t, 6.4, 2.8, x, 4.3, -6.5, { color: '#c8c8c8' }); // above his raised hands // round 2: at 2.4 his head covered the number
      this.stageJensen = this.toonCard(x, 0.9 + 1.35 * STAND, -2.6, 1.35);
      this.stageRig = new Rig(T.JENSEN, 0.81);
      s.add(this.stageRig.root);
      this.card(A.stageLip(), 16, 2.5, x, -1.6, -2.2);
      this.card(A.crowd(), 16, 4.33, x, -2.15, 0.6);
      this.card(A.glow('#76ff8c'), 6, 6, x, 1.2, -2.8, { center: true, additive: true, color: '#606060' }); // a soft stage light, not a glow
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
      this.walker = this.toonCard(x, STAND, -5);
      this.box = this.card(T.cardboardBox(), 0.62, 0.48, x, 0.5, -4.85);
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
      this.card(T.bathroomBG(), 8, 4.5, x, -0.35, -4.0);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: '#8aa69c', fog: false }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0, -2);
      s.add(floor);
      this.card(T.toilet(), 0.5, 0.615, x - 0.5, 0, -2.42); // on the floor, beside him
      this.kidRig = new Rig(T.KID, 0.48);
      this.kidRig.place(x - 0.1, 0, -2.5);
      s.add(this.kidRig.root);
      this.brush = this.card(T.toiletBrush(), 0.1, 0.3, x, 0, -2.39);
      this.brush.geometry.translate(0, -0.3, 0); // pivot at the handle's top (his hand)
      this.kyLabel = this.card(A.label('ONEIDA, KENTUCKY', 'Boarding school, 1973'), 1.5, 0.47, x, 0, 0, { center: true });
      this.ageLabel = this.card(A.label('AGE 9'), 0.8, 0.19, x, 0, 0, { center: true });
    }
    // ---- D.globe: the AI economy in his hands
    {
      const x = X(D.globe);
      this.card(A.stars(), 20, 11.25, x, -4, -10);
      this.card(A.glow('#24408a'), 2.4, 2.4, x, 1.1, -2.75, { center: true, additive: true }); // round 1: a rim so the jacket reads on space
      this.globeJensen = this.toonCard(x, STAND, -2.6);
      this.globeTex = [A.circuitGlobe(false), A.circuitGlobe(true)];
      this.globeGlow = this.card(A.glow('#ffffff'), 1.5, 1.5, x, 0.55, -2.45, { center: true, additive: true });
      this.globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 48, 24), new THREE.MeshBasicMaterial({ map: this.globeTex[0], fog: false }));
      this.globe.position.set(x, 0.55, -2.25); // round 1: at 0.95 it hid his face
      s.add(this.globe);
    }
    // ---- D.race: the arena: lanes, the start line, the gantry, the field, the egg
    {
      const x = X(D.race);
      const floor = this.card(E.laneFloor(), 90, 10.8, x + 30, -0.25, 0, { center: true });
      floor.rotation.x = -Math.PI / 2;
      const ft = E.laneFloor();
      ft.repeat.set(45, 1);
      const line0 = this.card(E.startLine(), 0.25, 10.8, x + 0.05, -0.24, 0, { center: true });
      line0.rotation.x = -Math.PI / 2;
      const wt = E.arenaWall();
      wt.repeat.set(12, 1);
      this.card(wt, 120, 14, x + 30, -0.5, -6.5); // the far side
      const back = this.card(E.arenaWall(), 30, 14, x - 9, -0.5, 0);
      back.rotation.y = Math.PI / 2; // behind the start, facing the lens in the lights-out shot
      const end = this.card(E.arenaWall(), 30, 14, x + 45, -0.5, 0);
      end.rotation.y = -Math.PI / 2;
      this.card(T.glowTex('#ffc870'), 16, 16, x + 31.5, 0.9, 0.3, { center: true, additive: true }).rotation.y = -Math.PI / 2;
      this.card(E.egg(), 6.5, 6.5, x + 31, 0.9, 0.3, { center: true }).rotation.y = -Math.PI / 2;
      this.gantry = this.card(E.startLights(0, false), 3.6, 1.05, x + 0.5, 1.25, 0.3, { center: true });
      this.gantry.rotation.y = Math.PI / 2;
      // motes drifting in the murk: parallax for the speed
      const r = (k: number) => (Math.sin(k * 12.9898) * 43758.5453) % 1;
      for (let i = 0; i < 60; i++) {
        const g = this.card(T.glowTex(i % 2 ? '#ff9ad8' : '#9ad8ff'), 0.14, 0.14, x - 4 + Math.abs(r(i)) * 40, 0.1 + Math.abs(r(i + 100)) * 1.6, -5 + Math.abs(r(i + 200)) * 10, { center: true, additive: true });
        g.rotation.y = Math.PI / 2;
      }
      // the field: 18 lanes x 3 rows behind the line; the hero in lane 9, front row
      let n = 0;
      for (let row = 0; row < 3; row++)
        for (let lane = 0; lane < 18; lane++) {
          const z = (lane - 8.5) * 0.6;
          const hero = row === 0 && lane === 9;
          const m = this.card(null, 1.0, 0.4, x, 0, z, { center: true });
          const kinds: E.SwimKind[] = ['a', 'b', 'c'];
          const q = Math.abs(r(n + 300));
          this.swimmers.push({ m, kind: hero ? 'hero' : kinds[n % 3], z, x0: x - 0.08 - row * 1.05 - Math.abs(r(n + 400)) * 0.15, v: hero ? 0 : 3.3 + q * 1.3, d: Math.abs(r(n + 500)) * 0.2, i: n });
          if (hero) this.hero = m;
          n++;
        }
      this.redGlow = this.card(T.glowTex('#ff3030'), 1.4, 1.4, x + 0.4, 0.3, 0.3, { center: true, additive: true });
      this.redGlow.rotation.y = Math.PI / 2;
    }
    // ---- D.diner: one booth, 1993 and 1978
    {
      const x = X(D.diner);
      const fl = this.card(E.checkerFloor(), 14, 9, x, 0, -1.5, { center: true });
      fl.rotation.x = -Math.PI / 2;
      E.checkerFloor().repeat.set(14, 9);
      this.card(E.dinerBG(), 13, 7.31, x, -0.2, -5.6);
      this.card(E.boothBack(), 3.0, 1.4, x, 0.3, -1.8);
      this.card(T.glowTex('#ffcc80'), 2.4, 2.4, x, 1.9, -2.0, { center: true, additive: true });
      this.founders = [this.toonCard(x - 0.8, HEAD_SEATED, -1.5), this.toonCard(x, HEAD_SEATED, -1.42), this.toonCard(x + 0.8, HEAD_SEATED, -1.5)];
      this.founders[0].rotation.y = 0.25;
      this.founders[2].rotation.y = -0.25;
      this.dinerTab = this.card(E.dinerTable(true), 2.6, 1.3, x, 0.2, -0.85);
      this.busboy = new Rig(BUSBOY, 0.56);
      this.busboy.place(x + 1.7, 0, -3.3); // in the diner, never at the origin (the Senate room)
      s.add(this.busboy.root);
      this.tub = this.card(E.dishTub(), 0.46, 0.265, x, 0, 0, { center: true });
    }
    // ---- D.nursery: Tainan, 1963
    {
      const x = X(D.nursery);
      this.card(E.nurseryBG(), 9, 5.06, x, -1.5, -4.5); // low enough that the window, calendar and clock sit in frame
      this.baby = this.toonCard(x, 1.2, -1.28, 0.62);
      this.card(E.bassinet(), 1.3, 1.098, x, 0, -1.2);
    }
    this.extras = [this.lossLabel, this.dateLabel, this.kyLabel, this.ageLabel, this.gavel, this.block, this.title, this.oathHand, this.pointHand, this.pressCam, this.camFlash, this.sweat, this.bill, this.billShadow];
    // ---- the rewind overlay: a plane held just in front of the lens
    this.ovMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.ov.t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    this.ovMesh.renderOrder = 999;
    this.ovMesh.frustumCulled = false;
    this.ovMesh.visible = false;
    this.ovMesh.userData.normalMaterial = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }', fragmentShader: 'void main(){ discard; }' });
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
    c.font = '900 124px Inter'; // 150 ran past the screen's edges at five trillion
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
  /** The race at time t: the lights, then the field off the line; every card turned to face the lens. */
  race(t: number) {
    const cam = this.core.camera.position;
    const lit = t < W.right + 0.5 ? 0 : t < W.ceo ? 1 : t < W.notEven ? 2 : t < W.baby ? 3 : t < W.go - 0.4 ? 4 : 5;
    const go = t >= W.go;
    setMap(this.gantry, E.startLights(lit, go));
    // the red of the lights on the hero's face in the close-up, a pulse at each new lamp
    this.redGlow.visible = !go && lit > 0;
    (this.redGlow.material as THREE.MeshBasicMaterial).opacity = 0.25 + 0.1 * lit;
    for (const sw of this.swimmers) {
      let hx: number, z: number;
      if (sw.kind === 'hero') {
        hx = heroX(t);
        z = heroZ(t);
      } else {
        const u = Math.max(0, t - W.go - sw.d);
        hx = sw.x0 + sw.v * (u - (1 - Math.exp(-4 * u)) / 4);
        z = sw.z + (go ? 0.07 * Math.sin(t * 3 + sw.i) : 0);
      }
      const y = 0.06 + 0.03 * Math.sin(t * (go ? 9 : 2.5) + sw.i);
      sw.m.position.set(hx - 0.34, y, z);
      // face the lens, but keep the heading (+x) in the card: from head-on or behind, turn no further than 55 degrees
      // off it, so a swimmer never goes edge-on and always reads as swimming
      const N = cam.clone().sub(sw.m.position).normalize();
      const pp = V(0, N.y, N.z);
      if (pp.length() < 1e-3) pp.set(0, 0, 1);
      pp.normalize();
      const phi = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(N.x, -1, 1)), 0.96, Math.PI - 0.96);
      const n2 = V(Math.cos(phi), 0, 0).addScaledVector(pp, Math.sin(phi));
      const ax = V(1, 0, 0).addScaledVector(n2, -n2.x).normalize();
      sw.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, n2.clone().cross(ax), n2));
      if (go) sw.m.rotateZ(0.04 * Math.sin(t * 9 + sw.i));
      const ph = Math.floor(t * (go ? 22 : 7) + sw.i * 1.7) % 6;
      setMap(sw.m, E.swimmer(sw.kind, ph));
    }
  }
  /** The diner: 1993 (the founders and the napkin) or 1978 (an empty booth, the busboy walking at us). */
  diner(y1993: boolean, t: number) {
    for (const m of this.founders) m.visible = y1993;
    this.busboy.root.visible = !y1993;
    this.tub.visible = !y1993;
    setMap(this.dinerTab, E.dinerTable(y1993));
    const x = X(D.diner);
    if (y1993) {
      this.setToon(this.founders[0], CO1, t > W.jacket + 0.5 ? 'smile' : 'neutral');
      this.setToon(this.founders[1], J93, 'grin');
      this.setToon(this.founders[2], CO2, this.blink(t) ? 'blink' : 'smile');
      return;
    }
    const k = remap(t, W.billions, W.name);
    const p = walk(t * 1.7, 'neutral');
    p.armL = [0.1, -1.25, 0.25];
    p.armR = [0.1, -1.25, 0.25];
    p.handL = p.handR = 'grip';
    this.busboy.place(x + 1.7, 0, lerp(-3.3, -2.2, k));
    this.busboy.pose(p);
    this.busboy.root.updateMatrixWorld(true);
    const a = this.busboy.handWorld(0), b = this.busboy.handWorld(1);
    this.tub.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2 + 0.03);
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
    for (const m of this.extras) m.visible = false;
    // the full-body rigs show only in their own shots
    this.busboy.root.visible = this.tub.visible = this.jWalk.root.visible = this.stageRig.root.visible = false;
    this.jensenBack.visible = true;
    shot.act?.(t, this);
    this.scene.updateMatrixWorld();
    const fz = shot.fz === undefined ? undefined : typeof shot.fz === 'number' ? shot.fz : shot.fz(t);
    const dof = shot.fd ? { focus: Math.max(0.3, shot.fd(t, cam)), aperture: shot.ap ?? 3 } : fz === undefined ? {} : { focus: Math.max(0.3, Math.abs(cam.pos.z - fz)), aperture: shot.ap ?? 3 };
    this.core.view(this.scene, weight, { clear: new THREE.Color(shot.bg), ink: 0, inkFar: 60, bloom: 0.12, bloomThreshold: 1.0, ...dof });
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
    const g: Grade = { ...DEFAULT_GRADE, exposure: 1.08, sat: 1.12, contrast: 1.05, lift: 0.02, ...(shot.grade ? shot.grade(t) : {}) };
    this.core.finish(g);
  }

  dispose() {
    this.core.dispose();
  }
}
