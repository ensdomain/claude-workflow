// The full-body rig: a toon (toon.ts) as a jointed puppet, seen from the front. The torso card (head, neck, chest,
// trousers to the hips, no arms) carries shoulders and hips; each limb is its own painted card on a pivot: upper arm,
// forearm, hand; thigh, shin, shoe. Poses set the joint angles (radians, about the view axis: positive turns a
// limb's far end to screen-left for both sides... see Pose), so a character can stand, walk, scrub, raise both arms
// or hold something, head to toe. 1 canvas px = PX metres before the rig's own scale.
import * as THREE from 'three';
import * as T from './toon';

export const PX = 1.07 / 1000;
const HIP_Y = 1640; // canvas y of the hip line in the torso texture (1000 x 1700)
const SHOULDER = { x: 292, y: 790 };
const HIP_X = 120;
const LEN = { upper: 450, fore: 420, thigh: 620, shin: 600 }; // cartoon proportions: a big head, sturdy short legs

export type HandKind = 'open' | 'fist' | 'grip';
export interface Pose {
  expr: T.Expr;
  /** each arm: [shoulder, elbow, wrist]; 0 = hanging straight down; positive swings the hand outward (away from the body) */
  armL: [number, number, number];
  armR: [number, number, number];
  /** each leg: [hip, knee]; positive swings the foot outward */
  legL: [number, number];
  legR: [number, number];
  /** 0-1: a leg lifted toward the camera (the shin foreshortens), for walking at us */
  liftL?: number;
  liftR?: number;
  handL?: HandKind;
  handR?: HandKind;
  bob?: number; // metres, the whole body up/down
  lean?: number; // radians, the torso tilting
}

export const STAND: Pose = { expr: 'neutral', armL: [0.07, -0.08, 0], armR: [0.07, -0.08, 0], legL: [0.03, 0], legR: [0.03, 0] };

/** Walking toward the camera, phase in cycles. */
export function walk(phase: number, expr: T.Expr = 'neutral'): Pose {
  const s = Math.sin(phase * Math.PI * 2);
  return {
    expr, armL: [0.1 + 0.08 * s, 0.25 + 0.15 * Math.max(0, s), 0], armR: [0.1 - 0.08 * s, 0.25 + 0.15 * Math.max(0, -s), 0],
    legL: [0.03, 0], legR: [0.03, 0], liftL: Math.max(0, s), liftR: Math.max(0, -s), bob: 0.03 * Math.abs(Math.cos(phase * Math.PI * 2)),
  };
}

// ---------------------------------------------------------------------------------------------- limb drawings
function limbTex(len: number, w0: number, w1: number, col: string, cuff?: string) {
  const W = Math.max(w0, w1) + 40;
  const H = len + w0 / 2 + w1 / 2 + 20;
  const y0 = 10 + w0 / 2;
  const tex = T.canvasTex(W, H, (c) => {
    const cx = W / 2;
    const p = new Path2D();
    p.moveTo(cx - w0 / 2, y0);
    p.lineTo(cx - w1 / 2, y0 + len);
    p.arc(cx, y0 + len, w1 / 2, Math.PI, 0, true);
    p.lineTo(cx + w0 / 2, y0);
    p.arc(cx, y0, w0 / 2, 0, Math.PI, true);
    p.closePath();
    T.part(c, p, col, { band: Math.min(w0, w1) * 0.32, rim: 6, ink: 6, top: 0, bottom: H, hi: 0.15 });
    if (cuff) {
      const k = new Path2D();
      k.rect(cx - w1 / 2 - 2, y0 + len - 46, w1 + 4, 40);
      T.part(c, k, cuff, { band: 10, ink: 4 });
    }
  });
  return { tex, W, H, y0 };
}

function handTex(kind: HandKind, skin: string) {
  return T.canvasTex(170, 230, (c) => {
    const pieces: Path2D[] = [];
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      pieces.push(p);
    };
    rr(40, 14, 90, 100, 34); // palm, the wrist at the top
    if (kind === 'open') {
      rr(42, 90, 22, 100, 11);
      rr(66, 96, 22, 110, 11);
      rr(90, 94, 22, 104, 11);
      rr(112, 88, 18, 86, 9);
      rr(14, 50, 30, 80, 15);
    } else {
      rr(36, 92, 98, 56, 26); // curled fingers
      rr(18, 50, 34, 70, 17);
    }
    c.strokeStyle = T.INK;
    c.lineWidth = 12;
    for (const p of pieces) c.stroke(p);
    for (const p of pieces) {
      c.fillStyle = skin;
      c.fill(p);
      T.band(c, p, -10, 0, T.mix(skin, '#6a2028', 0.4), 1.5, 0.7);
    }
    if (kind !== 'open') for (const x of [62, 86, 110]) T.line(c, `M${x},104 L${x},140`, 3, T.mix(skin, '#3a1010', 0.6), 0.8);
  });
}

function shoeTex(col: string) {
  return T.canvasTex(260, 150, (c) => {
    const p = T.P('M60,10 L200,10 C230,40 250,80 250,110 C250,136 230,142 130,142 C30,142 10,136 10,110 C10,80 30,40 60,10 Z');
    T.part(c, p, col, { band: 40, rim: 6, ink: 6, top: 0, bottom: 150, hi: 0.3 });
    T.line(c, 'M14,118 C60,128 200,128 246,118', 4, '#000000', 0.5);
    T.soft(c, 90, 60, 40, 14, '#ffffff', 0.25, 6);
  });
}

// ---------------------------------------------------------------------------------------------- the rig
function cardMesh(map: THREE.Texture, w: number, h: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, fog: false }));
  // the depth pass (DOF) sees the drawing's silhouette, not the card's rectangle
  m.userData.normalMaterial = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, cut: { value: 0.5 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; uniform float cut; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < cut) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }',
  });
  return m;
}

interface Chain { a: THREE.Group; b: THREE.Group; c: THREE.Group; mb: THREE.Mesh; mc?: THREE.Mesh; end?: THREE.Mesh }

export class Rig {
  root = new THREE.Group(); // at the hips, on the floor line set by place()
  body = new THREE.Group();
  torso: THREE.Mesh;
  arms: Chain[] = [];
  legs: Chain[] = [];
  private hands: Record<HandKind, THREE.Texture>;

  constructor(public who: T.Toon, public scale = 0.38) {
    const sleeve = who.topColor;
    const skin = who.skin;
    const kid = 1 - (who.young ?? 0) * 0.3;
    this.root.scale.setScalar(scale);
    this.root.add(this.body);
    this.torso = cardMesh(T.bust(who, 'neutral', 1, true), 1000 * PX, 1700 * PX);
    this.torso.position.y = (850 - HIP_Y) * -PX; // hips at the group's origin
    this.body.add(this.torso);
    this.hands = { open: handTex('open', skin), fist: handTex('fist', skin), grip: handTex('grip', skin) };
    const up = limbTex(LEN.upper * kid, 178, 150, sleeve);
    const fo = limbTex(LEN.fore * kid, 148, 124, sleeve, who.top === 'suit' ? who.shirt : undefined);
    const th = limbTex(LEN.thigh * kid, 262, 214, who.pants ?? '#2a2a32');
    const sh = limbTex(LEN.shin * kid, 208, 176, who.pants ?? '#2a2a32');
    const shoe = shoeTex(who.shoes ?? '#1a1414');
    const seg = (L: ReturnType<typeof limbTex>) => {
      const m = cardMesh(L.tex, L.W * PX, L.H * PX);
      m.geometry.translate(0, -(L.H / 2 - L.y0) * PX, 0); // pivot at the top joint
      return m;
    };
    for (const side of [-1, 1]) {
      // arms: shoulder group at the torso's shoulder, elbow and wrist groups down the chain
      const a = new THREE.Group();
      a.position.set(side * SHOULDER.x * PX * kid, (HIP_Y - SHOULDER.y) * PX, 0.004);
      const ma = seg(up);
      a.add(ma);
      const b = new THREE.Group();
      b.position.y = -LEN.upper * kid * PX;
      b.position.z = -0.001; // behind the upper arm: its rounded end covers the elbow
      const mb = seg(fo);
      b.add(mb);
      a.add(b);
      const c = new THREE.Group();
      c.position.y = -LEN.fore * kid * PX;
      c.position.z = -0.001;
      const hand = cardMesh(this.hands.open, 170 * PX, 230 * PX);
      hand.geometry.translate(0, -(115 - 20) * PX, 0);
      if (side < 0) hand.scale.x = -1;
      c.add(hand);
      b.add(c);
      this.body.add(a);
      this.arms.push({ a, b, c, mb, end: hand });
      // legs: hip group, knee, ankle with the shoe
      const h = new THREE.Group();
      h.position.set(side * HIP_X * PX, 0.02, -0.004);
      h.add(seg(th));
      const k = new THREE.Group();
      k.position.y = -LEN.thigh * kid * PX;
      k.position.z = -0.001; // behind the thigh: its rounded end covers the knee
      const ms = seg(sh);
      k.add(ms);
      h.add(k);
      const an = new THREE.Group();
      an.position.y = -LEN.shin * kid * PX;
      an.position.z = 0.002;
      const sm = cardMesh(shoe, 260 * PX, 150 * PX);
      sm.geometry.translate(0, -60 * PX, 0);
      an.add(sm);
      k.add(an);
      this.root.add(h);
      this.legs.push({ a: h, b: k, c: an, mb: ms, end: sm });
    }
  }

  /** Floor-to-hip height in metres (at this rig's scale), to stand it on a floor at y. */
  get legHeight() {
    const kid = 1 - (this.who.young ?? 0) * 0.3;
    return ((LEN.thigh + LEN.shin) * kid + 80) * PX * this.scale;
  }
  /** Stand on the floor at (x, y, z). */
  place(x: number, y: number, z: number) {
    this.root.position.set(x, y + this.legHeight, z);
    this.root.visible = true;
  }
  /** Where a hand is in the world (to put a held prop there). */
  handWorld(side: 0 | 1, v = new THREE.Vector3()) {
    this.arms[side].c.updateWorldMatrix(true, false);
    return this.arms[side].c.getWorldPosition(v);
  }

  pose(p: Pose, res = 1) {
    const set = (m: THREE.Mesh, map: THREE.Texture) => {
      (m.material as THREE.MeshBasicMaterial).map = map;
      (m.userData.normalMaterial as THREE.ShaderMaterial).uniforms.map.value = map;
    };
    set(this.torso, T.bust(this.who, p.expr, res, true));
    const arms = [p.armL, p.armR];
    // left of the screen is side 0 (-1): positive angles swing outward, so side 0 rotates negative about z
    this.arms.forEach((ch, i) => {
      const s = i === 0 ? -1 : 1;
      ch.a.rotation.z = s * arms[i][0];
      ch.b.rotation.z = s * arms[i][1];
      ch.c.rotation.z = s * arms[i][2];
      set(ch.end!, this.hands[(i === 0 ? p.handL : p.handR) ?? 'open']);
    });
    const legs = [p.legL, p.legR];
    const lift = [p.liftL ?? 0, p.liftR ?? 0];
    this.legs.forEach((ch, i) => {
      const s = i === 0 ? -1 : 1;
      ch.a.rotation.z = s * legs[i][0];
      ch.b.rotation.z = s * legs[i][1];
      ch.a.scale.y = 1 - 0.18 * lift[i]; // a leg coming toward us looks shorter
      ch.b.scale.y = 1 - 0.3 * lift[i];
    });
    this.body.position.y = (p.bob ?? 0) / this.scale;
    this.body.rotation.z = p.lean ?? 0;
  }
}
