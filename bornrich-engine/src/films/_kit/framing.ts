// Shot framing by size, the channel's rule: most shots are UPPER BODY, close to the lens (chest-up, above the belly);
// seated people never show hips, knees or legs; full body is only for a few STANDING shots. frame() places the camera
// from the people in it, and assertFraming() fails the build if a non-full shot shows a belt line.
import * as THREE from 'three';
import { Rig, PX } from '../../art/rig';

/** cu = head and shoulders, mcu = to mid-chest, ms = to just above the belly, full = head to toe (standing only) */
export type Size = 'cu' | 'mcu' | 'ms' | 'full';
/** torso-canvas y of each size's bottom cut (the rig's hips are at 1640, the belt at 1460, shoulders 790) */
const CUT: Record<Exclude<Size, 'full'>, number> = { cu: 1000, mcu: 1170, ms: 1300 };
const HEAD_TOP = 70, HIP = 1640, BELT = 1460;

/** a person in the shot: where they are, their hip (root) height, and their rig (for its scale) */
export interface Subject { rig: Rig; x: number; z: number; hip: number }
const yAt = (s: Subject, cy: number) => s.hip + (HIP - cy) * PX * s.rig.scale;

export interface FrameOpts {
  fov?: number;
  /** the frame's width / height (default 16/9; a vertical Short is 9/16) */
  aspect?: number;
  /** >1 starts a push-in wider (1.08 = 8% wider), the end frame is 1 */
  wider?: number;
  /** where the subject sits across the frame: a single shot looks better a third in */
  place?: 'left' | 'center' | 'right';
  /** sideways camera offset (m) for a three-quarter angle; the target stays */
  side?: number;
  /** camera height above the frame's centre (m): + looks down a touch, - looks up */
  lift?: number;
}

export function frame(subs: Subject[], size: Size, o: FrameOpts = {}) {
  const fov = o.fov ?? 28, aspect = o.aspect ?? 16 / 9, tan = Math.tan((fov * Math.PI) / 360), wider = o.wider ?? 1;
  const top = Math.max(...subs.map((s) => yAt(s, HEAD_TOP)));
  const bot = size === 'full' ? Math.min(...subs.map((s) => s.hip - s.rig.legHeight)) - 0.06 : Math.min(...subs.map((s) => yAt(s, CUT[size])));
  // headroom: a close-up keeps a little; wider sizes leave a band of set above the heads (where titles and name tags go)
  const head = (top - bot) * (size === 'cu' ? 0.12 : size === 'mcu' ? 0.3 : size === 'ms' ? 0.45 : 0.1);
  const xs = subs.map((s) => s.x), k = Math.max(...subs.map((s) => PX * s.rig.scale));
  // shoulder to shoulder plus breathing room; a vertical frame sizes on the head and lets the shoulders run off the sides
  const span = Math.max(...xs) - Math.min(...xs) + 2 * (aspect < 1 ? 250 : 440) * k;
  const z = subs.reduce((a, s) => a + s.z, 0) / subs.length;
  const d = Math.max((top + head - bot) / (2 * tan), span / (2 * tan * aspect)) * wider;
  const hv = 2 * d * tan, hw = hv * aspect;
  // the bottom cut is the rule (never the belt, hips, knees), so the frame's bottom sits on it; any extra height goes
  // above the heads. Full shots centre on the whole body.
  const yc = size === 'full' ? (top + head + bot) / 2 : bot + hv / 2;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const tx = cx + (o.place === 'left' ? hw / 6 : o.place === 'right' ? -hw / 6 : 0);
  return { pos: new THREE.Vector3(tx + (o.side ?? 0), yc + (o.lift ?? 0), z + d), tgt: new THREE.Vector3(tx, yc, z), fov };
}

/** throw if, from this camera, anyone's belt line is inside the frame of a non-full shot (legs, knees, hips must stay out) */
export function assertFraming(where: string, c: { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number }, subs: Subject[], size: Size, aspect = 16 / 9) {
  if (size === 'full') return;
  const cam = new THREE.PerspectiveCamera(c.fov, aspect, 0.05, 200);
  cam.position.copy(c.pos); cam.lookAt(c.tgt); cam.updateMatrixWorld(true);
  for (const s of subs) {
    const p = new THREE.Vector3(s.x, yAt(s, BELT), s.z).project(cam);
    if (Math.abs(p.x) < 1.05 && p.y > -1.02) throw new Error(`FRAMING ${where}: a belt line is in frame (screen y ${((1 - p.y) / 2).toFixed(2)}): move in or tighten the size`);
  }
}
