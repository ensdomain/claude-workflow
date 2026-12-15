// The shared engine for every toon segment after the cold open: cards (with the alpha-cut depth pass), toon busts,
// rigs, word cues, camera helpers, and a shot list rendered with depth of field and motion blur. A chapter subclasses
// ToonFilm: build() makes its dioramas (DX metres apart), shots() lists its shots, timed from its own words.json.
// (The cold open keeps its own copy of these pieces in films/coldopen_toon/film.ts; it is finished, so it stays as is.)
import * as THREE from 'three';
import { Core, DEFAULT_GRADE, Grade } from '../../engine/core';
import { easeInOutSine, easeOutBack, easeOutCubic, lerp, noise1, remap } from '../../engine/util';
import { Word } from '../../types';
import * as T from '../../art/toon';
import { Rig } from '../../art/rig';

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// a toon bust card (canvas 1000 x 1700): TW x TH metres, the eye line EYE above its bottom
export const TW = 1.07;
export const TH = 1.82;
export const EYE = 1.393;
export const DX = 100;
export const X = (d: number) => d * DX;

/** Word cues from a segment's words.json: at('word', n) is the start of its n-th occurrence. */
export function cues(words: Word[], name: string) {
  return {
    at(w: string, n = 0) {
      const hit = words.filter((x) => x.w === w)[n];
      if (!hit) throw new Error(`${name}: "${w}" (#${n}) is not in words.json`);
      return hit.s;
    },
    endOf(w: string, n = 0) {
      const hit = words.filter((x) => x.w === w)[n];
      if (!hit) throw new Error(`${name}: "${w}" (#${n}) is not in words.json`);
      return hit.e;
    },
  };
}

export interface Cam { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; roll?: number }
export interface Shot<F> {
  id: string;
  a: number;
  b: number;
  bg: string;
  cam: (t: number) => Cam;
  act?: (t: number, f: F) => void;
  grade?: (t: number) => Partial<Grade>;
  hand?: number; // handheld wobble (1 = default)
  fz?: number | ((t: number) => number | undefined); // the subject's z (cameras looking along -z)
  fd?: (t: number, cam: Cam) => number; // or the focus distance (any camera)
  ap?: number; // aperture (default 3)
  blur?: number; // motion-blur subframes at quality 1
}

export function move(t: number, a: number, b: number, p0: THREE.Vector3, p1: THREE.Vector3, ease = easeInOutSine) {
  return p0.clone().lerp(p1, ease(remap(t, a, b)));
}
/** A whip pan into the shot: the aim starts to one side and snaps on. */
export function whip(c: Cam, t: number, t0: number, dir: number, d = 0.22) {
  const k = 1 - easeOutCubic(remap(t, t0, t0 + d));
  c.tgt = c.tgt.clone().add(V(dir * 4 * k, 0, 0));
  return c;
}
export function shake(c: Cam, t: number, t0: number, amp: number, decay = 6) {
  if (t < t0) return c;
  const k = amp * Math.exp(-(t - t0) * decay);
  c.pos = c.pos.clone().add(V(noise1(t * 31, 41) * k, noise1(t * 29, 42) * k, 0));
  c.roll = (c.roll ?? 0) + noise1(t * 23, 43) * k * 0.4;
  return c;
}
function handheld(c: Cam, t: number, k = 1) {
  const d = c.pos.distanceTo(c.tgt);
  const a = 0.004 * k;
  c.tgt = c.tgt.clone().add(V(noise1(t * 1.3, 21) * a * d, noise1(t * 1.1, 23) * a * d * 0.8, 0));
  c.roll = (c.roll ?? 0) + noise1(t * 0.9, 25) * 0.003 * k;
  return c;
}
/** Swap a card's picture, colour and depth pass together. */
export function setMap(m: THREE.Mesh, map: THREE.Texture) {
  const mat = m.material as THREE.MeshBasicMaterial;
  if (mat.map !== map) {
    mat.map = map;
    mat.needsUpdate = true;
  }
  const u = (m.userData.normalMaterial as THREE.ShaderMaterial).uniforms;
  u.map.value = map;
  u.cut.value = 0.5;
}

export abstract class ToonFilm {
  core: Core;
  scene = new THREE.Scene();
  /** props and rigs that only some shots show: hidden before every shot's act */
  extras: THREE.Object3D[] = [];
  curT = 0;
  redraw = true;
  shotList: Shot<this>[] = [];

  constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    this.core = new Core(canvas, o);
    this.build();
    this.shotList = this.shots();
    this.core.collect(this.scene);
  }
  abstract build(): void;
  abstract shots(): Shot<this>[];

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
  /** A flat card lying on the floor (or any horizontal surface) at height y. */
  floor(map: THREE.Texture | null, w: number, d: number, x: number, y: number, z: number, o: { color?: string } = {}) {
    const m = this.card(map, w, d, x, y, z, { center: true, ...o });
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  /** A toon bust card with its eye line at `eye`. */
  toonCard(x: number, eye: number, z: number, s = 1) {
    return this.extra(this.card(null, TW, TH, x, eye - EYE * s, z)); // hidden until setToon gives it a face
  }
  /** Show a toon in an expression on a card, at a scale (eye line at `eye` if given), breathing a little. */
  setToon(m: THREE.Mesh, who: T.Toon, e: T.Expr, s = 1, eye?: number, res = 1) {
    setMap(m, T.bust(who, e, res));
    m.scale.set(s, s * (1 + 0.006 * Math.sin(this.curT * 2.4 + m.id)), 1);
    if (eye !== undefined) m.position.y = eye - EYE * s;
    m.visible = true;
  }
  /** A full-body rig in the scene, hidden until a shot shows it. */
  rig(who: T.Toon, scale: number) {
    const r = new Rig(who, scale);
    this.scene.add(r.root);
    this.extras.push(r.root);
    return r;
  }
  /** A card hidden until a shot shows it. */
  extra<M extends THREE.Object3D>(m: M) {
    this.extras.push(m);
    return m;
  }
  show(...ms: THREE.Object3D[]) {
    for (const m of ms) m.visible = true;
  }
  blink(t: number, seed = 0) {
    return (t + 0.7 + seed * 1.3) % 3.3 < 0.1;
  }
  /** Talking: the mouth flaps between talk and the resting face while the narration is on this character. */
  /** Was a flapping mouth; the narration is voice-over, so flapping meant nothing. Now: hold the expression, with blinks. */
  talk(t: number, rest: T.Expr = 'neutral'): T.Expr {
    return this.blink(t) ? 'blink' : rest;
  }
  /** Pop a card in (overshoot) at t0. */
  pop(m: THREE.Object3D, t: number, t0: number, s = 1) {
    const k = remap(t, t0, t0 + 0.35);
    m.visible = t > t0;
    m.scale.setScalar(Math.max(0.001, s * easeOutBack(k)));
  }

  // ---------------------------------------------------------------- frames
  private shotAt(t: number) {
    return this.shotList.find((s) => t >= s.a && t < s.b) ?? this.shotList[this.shotList.length - 1];
  }
  private render(shot: Shot<this>, t: number, weight: number) {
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
    for (const m of this.extras) m.visible = false;
    shot.act?.(t, this);
    this.scene.updateMatrixWorld();
    const fz = shot.fz === undefined ? undefined : typeof shot.fz === 'number' ? shot.fz : shot.fz(t);
    const dof = shot.fd
      ? { focus: Math.max(0.3, shot.fd(t, cam)), aperture: shot.ap ?? 3 }
      : fz === undefined ? {} : { focus: Math.max(0.3, Math.abs(cam.pos.z - fz)), aperture: shot.ap ?? 3 };
    this.core.view(this.scene, weight, { clear: new THREE.Color(shot.bg), ink: 0, inkFar: 60, bloom: 0.12, bloomThreshold: 1.0, ...dof });
  }
  /** Draw the frame at t seconds. quality 0: one subframe (drafts); 1: motion blur. */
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
    // the look: the cold open's warm, saturated cartoon grade
    const g: Grade = { ...DEFAULT_GRADE, exposure: 1.08, sat: 1.12, contrast: 1.05, lift: 0.02, ...(shot.grade ? shot.grade(t) : {}) };
    this.core.finish(g);
  }
  dispose() {
    this.core.dispose();
  }
}

export { lerp, remap, easeOutCubic };
