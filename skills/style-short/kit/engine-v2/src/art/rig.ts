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

export type HandKind = 'open' | 'fist' | 'grip' | 'pray';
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
  /** 0-1: the forearm pointing at the camera (it foreshortens): hands resting on a seated lap, reaching toward us */
  foreL?: number;
  foreR?: number;
  bob?: number; // metres, the whole body up/down
  lean?: number; // radians, the torso tilting
}

export const STAND: Pose = { expr: 'neutral', armL: [0.07, -0.08, 0], armR: [0.07, -0.08, 0], legL: [0.03, 0], legR: [0.03, 0] };

export type Arm = [number, number, number];
/** Natural arm poses: [shoulder, elbow, wrist], angles from hanging straight down, positive = outward/up. A raised
 *  arm always keeps a bend (elbow 0.4-1.4) and a wrist tilt: a straight arm swung from the shoulder reads as a puppet. */
export const ARM: Record<string, Arm> = {
  rest: [0.07, -0.08, 0],
  lap: [0.16, -1.25, 0], // seated, forearm across the lap
  pray: [0.18, -2.45, 0], // solved: elbows out and low, forearms angled up to the chest, wrists turned so the palms meet fingers-up (handL/handR 'pray')
  knees: [0.1, -0.55, 0.25], // seated, with fore 0.55: the forearm comes toward us and the hand rests on the thigh
  hip: [0.55, -1.9, -0.3], // hand on the hip, elbow out
  explain: [0.3, -1.5, 0.25], // forearm up in front of the chest, palm out: talking with the hand
  open: [0.55, -0.9, 0.35], // an open hand offered to the side
  point: [1.35, 0.25, 0.1], // pointing out to the side, elbow soft
  pointUp: [2.45, 0.35, 0.15], // pointing up at something, elbow still soft
  wave: [2.0, 0.95, 0.25], // forearm up beside the head
  cheer: [2.55, 0.45, 0.2],
  windup: [2.15, 1.55, 0.5], // a throw cocked behind the head: elbow high, hand back
  release: [1.75, 0.05, -0.2], // the throw's snap: the arm nearly straight, the wrist flicking
  follow: [1.05, -0.35, -0.3], // follow-through, the arm dropping across
};
const ease = (k: number) => k * k * (3 - 2 * k);
/** Animate an arm through keyframes [[t, pose], ...] (t ascending). The elbow trails the shoulder by `lag` s and the
 *  wrist by twice that (overlapping action), so a move whips through the limb instead of turning it as one stick. */
export function armAt(keys: [number, Arm][], t: number, lag = 0.07): Arm {
  const at = (tt: number, j: number) => {
    if (tt <= keys[0][0]) return keys[0][1][j];
    for (let i = 1; i < keys.length; i++) {
      const [t1, a1] = keys[i], [t0, a0] = keys[i - 1];
      if (tt <= t1) return a0[j] + (a1[j] - a0[j]) * ease((tt - t0) / (t1 - t0));
    }
    return keys[keys.length - 1][1][j];
  };
  return [at(t, 0), at(t - lag, 1), at(t - lag * 2, 2)];
}

/** Walking toward the camera, phase in cycles. */
export function walk(phase: number, expr: T.Expr = 'neutral'): Pose {
  const s = Math.sin(phase * Math.PI * 2);
  return {
    expr, armL: [0.1 + 0.08 * s, 0.25 + 0.15 * Math.max(0, s), 0], armR: [0.1 - 0.08 * s, 0.25 + 0.15 * Math.max(0, -s), 0],
    legL: [0.03, 0], legR: [0.03, 0], liftL: Math.max(0, s), liftR: Math.max(0, -s), bob: 0.03 * Math.abs(Math.cos(phase * Math.PI * 2)),
  };
}

// ---------------------------------------------------------------------------------------------- limb drawings
function limbTex(len: number, w0: number, w1: number, col: string, cuff?: string, pr?: T.Print, openEnd = false) {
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
    T.part(c, p, col, { band: Math.min(w0, w1) * 0.32, rim: 6, ink: openEnd ? 0 : 6, top: 0, bottom: H, hi: 0.15 });
    T.printOn(c, p, pr);
    if (openEnd) {
      // a sleeve that carries on into the forearm: ink the top cap and both sides, leave the far end open (no elbow ring)
      const ed = new Path2D();
      ed.moveTo(cx - w1 / 2, y0 + len);
      ed.lineTo(cx - w0 / 2, y0);
      ed.arc(cx, y0, w0 / 2, Math.PI, 0, false);
      ed.lineTo(cx + w1 / 2, y0 + len);
      c.strokeStyle = T.INK; c.lineWidth = 6; c.stroke(ed);
    }
    if (cuff) {
      const k = new Path2D();
      k.rect(cx - w1 / 2 - 2, y0 + len - 46, w1 + 4, 40);
      T.part(c, k, cuff, { band: 10, ink: 4 });
    }
  });
  return { tex, W, H, y0 };
}

/** Toon.sleeve 'soft': a full cloth sleeve instead of a tube. The sides swell between the joints, drapery folds
 *  zig-zag across it (dark crease + lit ridge, so they read on black velvet too), and a fur cuff closes the wrist.
 *  Same joint geometry as limbTex (y0 = top joint, len to the next), so the chain and the poses are unchanged. */
function sleeveTex(len: number, w0: number, w1: number, col: string, o: { swell: number; folds: number; seed: number; openEnd?: boolean; fur?: string }) {
  const sw = o.swell;
  const W = Math.max(w0, w1) + sw * 2 + 70;
  const H = len + w0 / 2 + w1 / 2 + 50;
  const y0 = 10 + w0 / 2;
  const r = T.rand(o.seed);
  const tex = T.canvasTex(W, H, (c) => {
    const cx = W / 2, wm = (w0 + w1) / 2, yb = y0 + len;
    const side = (s: number) => [cx + s * (wm / 2 + sw), y0 + len * 0.48] as const; // the swell's control point
    const p = new Path2D();
    p.moveTo(cx - w0 / 2, y0);
    p.quadraticCurveTo(...side(-1), cx - w1 / 2, yb);
    p.arc(cx, yb, w1 / 2, Math.PI, 0, true);
    p.quadraticCurveTo(...side(1), cx + w0 / 2, y0);
    p.arc(cx, y0, w0 / 2, 0, Math.PI, true);
    p.closePath();
    T.part(c, p, col, { band: wm * 0.3, rim: 0, ink: o.openEnd ? 0 : 6, top: 0, bottom: H, hi: 0.15 }); // no rim: one texture serves both arms, so a rim lands on the inner edge of one and reads as a seam
    c.save(); c.clip(p);
    // velvet sheen: a soft lit stripe down the outer third, so the sleeve reads round, not flat
    const lit = T.mix(col, '#f0e2c8', 0.22);
    const g = c.createLinearGradient(cx - wm / 2 - sw, 0, cx + wm / 2 + sw, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.22, lit); g.addColorStop(0.42, 'rgba(0,0,0,0)');
    c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(0, y0, W, len);
    // folds: alternate sides, each a lit ridge over a dark crease, sagging toward the far joint (bunched near it)
    c.lineCap = 'round';
    for (let i = 0; i < o.folds; i++) {
      const s = i % 2 ? 1 : -1;
      const y = y0 + len * (0.36 + (0.52 * i) / Math.max(1, o.folds - 1)) + (r() - 0.5) * 40; // uneven, like real drapery
      const x0 = cx + s * (wm / 2 + sw), x1 = cx + s * wm * (0.18 - r() * 0.22); // from the edge, dying out near the middle
      const d = new Path2D();
      d.moveTo(x0, y - 22);
      d.quadraticCurveTo((x0 + x1) / 2, y + 22 + r() * 12, x1, y + 30);
      c.filter = 'blur(3px)';
      c.strokeStyle = lit; c.globalAlpha = 0.85; c.lineWidth = 16; c.translate(0, -10); c.stroke(d); c.translate(0, 10);
      c.filter = 'none';
      c.strokeStyle = T.mix(col, '#000000', 0.6); c.globalAlpha = 0.95; c.lineWidth = 6; c.stroke(d);
    }
    c.restore(); c.globalAlpha = 1; c.filter = 'none';
    if (o.openEnd) {
      const ed = new Path2D();
      ed.moveTo(cx - w1 / 2, yb);
      ed.quadraticCurveTo(...side(-1), cx - w0 / 2, y0);
      ed.arc(cx, y0, w0 / 2, Math.PI, 0, false);
      ed.quadraticCurveTo(...side(1), cx + w1 / 2, yb);
      c.strokeStyle = T.INK; c.lineWidth = 6; c.stroke(ed);
    }
    if (o.fur) {
      const hw = w1 / 2 + 16;
      const cuff = T.furPath([[cx - hw, yb - 50], [cx + hw, yb - 50], [cx + hw - 6, yb + 34], [cx - hw + 6, yb + 34]], r, 10, 22);
      T.furFill(c, cuff, o.fur, r, [cx - hw - 12, yb - 64, cx + hw + 12, yb + 48]);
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
    if (kind === 'pray') {
      // palms pressed together, seen side-on: one flat hand, fingers straight and closed, the thumb along its edge;
      // its straight left edge is the palm (the other hand, mirrored, meets it there)
      pieces.length = 0;
      rr(68, 14, 54, 96, 20); // the heel of the hand
      rr(68, 90, 46, 120, 20); // the four fingers, closed
      rr(108, 40, 22, 74, 11); // the thumb lying along the outside
    } else if (kind === 'open') {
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
    if (kind === 'pray') for (const y of [130, 160, 186]) T.line(c, `M76,${y} L106,${y - 4}`, 2.5, T.mix(skin, '#3a1010', 0.6), 0.6);
    else if (kind !== 'open') for (const x of [62, 86, 110]) T.line(c, `M${x},104 L${x},140`, 3, T.mix(skin, '#3a1010', 0.6), 0.8);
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

/** Seated legs seen from the front (and a little above): thighs coming at us, knees, shins down to the floor, the
 *  shoes facing us, a soft shadow where the hips press into the seat. `drop` = hips to floor in canvas px.
 *  The hip line sits at canvas y = SEAT_TOP; widths follow the torso's hips (bx = the bust's young-body narrowing). */
const SEAT_TOP = 70;
const SPLAY = 60; // how far each knee sits out from under its hip, canvas px
function seatedTex(who: T.Toon, drop: number) {
  const W = 900, H = SEAT_TOP + drop + 40, cx = W / 2, h0 = SEAT_TOP;
  const bx = 1 - (who.young ?? 0) * 0.35;
  const pants = who.pants ?? '#2a2a32', shoes = who.shoes ?? '#1a1414';
  const kn = h0 + 220, fl = h0 + drop; // knee line, floor line
  const tex = T.canvasTex(W, H, (c) => {
    // the seat giving under the hips, and each foot's shadow on the floor
    T.soft(c, cx, h0 + 24, 330 * bx, 30, '#1a0a12', 0.35, 16);
    for (const s of [-1, 1]) T.soft(c, cx + s * 160 * bx, fl - 6, 120, 16, '#1a0a12', 0.35, 10);
    for (const s of [-1, 1]) {
      const x = (v: number) => cx + s * v * bx;
      const k = (v: number) => x(v + SPLAY); // below the knee: the relaxed sit puts the knees (and feet) apart
      // shin: from under the knee straight down to the ankle, a touch wider apart at the floor
      const shin = T.P(`M${k(72)},${kn} L${k(232)},${kn} L${k(236)},${fl - 70} L${k(80)},${fl - 70} Z`);
      T.part(c, shin, pants, { band: s > 0 ? 34 : 0, rim: s < 0 ? 0 : 5, ink: 6, top: kn, bottom: fl, hi: 0.1 });
      T.line(c, `M${k(100)},${kn + 40} C${k(140)},${kn + 30} ${k(180)},${kn + 36} ${k(200)},${kn + 50}`, 3, '#000000', 0.35);
      // shoe, toe at us: a rounded front, the sole band, a lace line
      const shoe = T.P(`M${k(58)},${fl - 86} L${k(250)},${fl - 86} C${k(268)},${fl - 70} ${k(272)},${fl - 30} ${k(266)},${fl - 10}
        L${k(46)},${fl - 10} C${k(40)},${fl - 30} ${k(42)},${fl - 70} ${k(58)},${fl - 86} Z`);
      T.part(c, shoe, shoes, { band: 20, rim: 4, ink: 6, top: fl - 90, bottom: fl, hi: 0.3 });
      T.line(c, `M${k(48)},${fl - 26} L${k(264)},${fl - 26}`, 4, '#000000', 0.5);
      T.soft(c, k(120), fl - 66, 40, 10, '#ffffff', 0.25, 5);
      // thigh, foreshortened toward us: no ink along its top, so it carries straight on from the trousers above
      // the knee is nearer the lens than the hip, so the thigh widens toward it and the knees sit a little apart
      const th = T.P(`M${x(4)},${h0 - 4} L${x(250)},${h0 - 4} C${x(268)},${h0 + 60} ${k(270)},${kn - 60} ${k(272)},${kn - 10}
        C${k(262)},${kn + 60} ${k(40)},${kn + 60} ${k(26)},${kn - 10} C${k(10)},${kn - 70} ${x(6)},${h0 + 60} ${x(4)},${h0 - 4} Z`);
      T.part(c, th, pants, { band: s > 0 ? 44 : 0, ink: 0, top: h0, bottom: kn + 60, hi: 0.1 });
      T.inside(c, th, () => {
        T.soft(c, k(150), kn - 4, 92, 34, '#ffffff', 0.16, 12); // the kneecap catching light
        T.soft(c, x(130), h0 + 6, 160, 18, '#1a0a12', 0.32, 10); // the lap fold under the belt
        T.soft(c, k(150), kn + 40, 110, 14, '#1a0a12', 0.3, 8); // the knee's underside turning away
      });
      const ed = new Path2D();
      ed.moveTo(x(250), h0 + 20);
      ed.bezierCurveTo(x(268), h0 + 60, k(270), kn - 60, k(272), kn - 10);
      ed.bezierCurveTo(k(262), kn + 60, k(40), kn + 60, k(26), kn - 10);
      ed.bezierCurveTo(k(10), kn - 70, x(6), h0 + 60, x(5), h0 + 20);
      c.strokeStyle = T.INK; c.lineWidth = 6; c.stroke(ed);
      T.line(c, `M${k(110)},${kn - 20} C${k(140)},${kn - 34} ${k(180)},${kn - 34} ${k(210)},${kn - 20}`, 3, '#000000', 0.3);
      T.line(c, `M${x(90)},${h0 + 70} C${x(140)},${h0 + 90} ${x(190)},${h0 + 86} ${x(220)},${h0 + 70}`, 3, '#000000', 0.3);
    }
  });
  return { tex, W, H };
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
  /** the seated lower body (thighs, knees, shins, shoes facing us), shown by sit() instead of the leg chains */
  seated: THREE.Mesh;
  private seatTex = new Map<number, ReturnType<typeof seatedTex>>();
  private hands: Record<HandKind, THREE.Texture>;

  constructor(public who: T.Toon, public scale = 0.38) {
    const sleeve = who.topColor;
    const skin = who.skin;
    const kid = 1 - (who.young ?? 0) * 0.3;
    this.root.scale.setScalar(scale);
    this.root.add(this.body);
    this.torso = cardMesh(T.bust(who, 'neutral', 1, true), 1000 * PX, 1700 * PX);
    this.torso.position.y = (850 - HIP_Y) * -PX; // hips at the group's origin
    this.torso.renderOrder = 2; // parts draw back to front (legs 0-1, torso 2, hand 3, forearm 4, upper arm 5): a card's soft edge must never be drawn before the card behind it, or it blocks it and the background shows through as a hairline
    this.body.add(this.torso);
    this.hands = { open: handTex('open', skin), fist: handTex('fist', skin), grip: handTex('grip', skin), pray: handTex('pray', skin) };
    const soft = who.sleeve === 'soft';
    const up = soft
      ? who.top === 'mozzetta' // the cape covers the shoulders to the elbow: red velvet with an ermine band at its hem
        ? sleeveTex(LEN.upper * kid, 178, 162, who.cloak ?? sleeve, { swell: 38, folds: 2, seed: (who.seed ?? 1) * 7 + 1, openEnd: true, fur: '#f4f0ea' })
        : sleeveTex(LEN.upper * kid, 178, 162, sleeve, { swell: 38, folds: 3, seed: (who.seed ?? 1) * 7 + 1, openEnd: true })
      : limbTex(LEN.upper * kid, 178, 150, sleeve, undefined, who.print, who.topColor !== who.skin); // clothed: one continuous sleeve
    const fo = soft
      ? sleeveTex(LEN.fore * kid, 160, 150, sleeve, { swell: 18, folds: 2, seed: (who.seed ?? 1) * 7 + 2, fur: who.top === 'furcoat' ? who.fur ?? '#6a4a30' : undefined })
      : who.top === 'habit' ? limbTex(LEN.fore * kid, 150, 210, sleeve) /* a habit's wide bell sleeve */ : limbTex(LEN.fore * kid, 148, 124, sleeve, who.top === 'suit' ? who.shirt : undefined, who.print);
    const th = limbTex(LEN.thigh * kid, 262, 214, who.pants ?? '#2a2a32');
    const sh = limbTex(LEN.shin * kid, 208, 176, who.pants ?? '#2a2a32');
    const shoe = shoeTex(who.shoes ?? '#1a1414');
    const seg = (L: ReturnType<typeof limbTex>) => {
      const m = cardMesh(L.tex, L.W * PX, L.H * PX);
      m.geometry.translate(0, -(L.H / 2 - L.y0) * PX, 0); // pivot at the top joint
      return m;
    };
    const st0 = seatedTex(who, 500);
    this.seated = cardMesh(st0.tex, st0.W * PX, st0.H * PX);
    this.seated.position.z = 0.002; // over the torso's trousers, under the arms (hands rest on the lap)
    this.seated.visible = false;
    this.seated.renderOrder = 2.5;
    this.root.add(this.seated);
    for (const side of [-1, 1]) {
      // arms: shoulder group at the torso's shoulder, elbow and wrist groups down the chain
      const a = new THREE.Group();
      a.position.set(side * SHOULDER.x * PX * kid, (HIP_Y - SHOULDER.y) * PX, 0.004);
      const ma = seg(up);
      ma.renderOrder = 5;
      a.add(ma);
      const b = new THREE.Group();
      b.position.y = -LEN.upper * kid * PX;
      b.position.z = -0.001; // behind the upper arm: its rounded end covers the elbow
      const mb = seg(fo);
      mb.renderOrder = 4;
      b.add(mb);
      a.add(b);
      const c = new THREE.Group();
      c.position.y = -LEN.fore * kid * PX;
      c.position.z = -0.001;
      const hand = cardMesh(this.hands.open, 170 * PX, 230 * PX);
      hand.geometry.translate(0, -(115 - 20) * PX, 0);
      if (side < 0) hand.scale.x = -1;
      hand.renderOrder = 3;
      c.add(hand);
      b.add(c);
      this.body.add(a);
      this.arms.push({ a, b, c, mb, end: hand });
      // legs: hip group, knee, ankle with the shoe
      const h = new THREE.Group();
      h.position.set(side * HIP_X * PX, 0.02, -0.004);
      const mt = seg(th);
      mt.renderOrder = 1;
      h.add(mt);
      const k = new THREE.Group();
      k.position.y = -LEN.thigh * kid * PX;
      k.position.z = -0.001; // behind the thigh: its rounded end covers the knee
      const ms = seg(sh);
      ms.renderOrder = 0.5;
      k.add(ms);
      h.add(k);
      const an = new THREE.Group();
      an.position.y = -LEN.shin * kid * PX;
      an.position.z = 0.002;
      const sm = cardMesh(shoe, 260 * PX, 150 * PX);
      sm.geometry.translate(0, -60 * PX, 0);
      sm.renderOrder = 1.5;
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
    this.legs.forEach((l) => (l.a.visible = true));
    this.seated.visible = false;
  }
  /** Sit on a seat whose top is at world y `seatY`, feet on the floor at `floorY`: the leg chains hide and the seated
   *  lower body shows (built for this drop, cached). Pose the arms as usual; ARM.knees rests the hands on the thighs. */
  sit(x: number, seatY: number, z: number, floorY = 0) {
    const hip = seatY + 0.02;
    this.root.position.set(x, hip, z);
    this.root.visible = true;
    this.legs.forEach((l) => (l.a.visible = false));
    const drop = Math.round((hip - floorY) / (PX * this.scale) / 10) * 10;
    let st = this.seatTex.get(drop);
    if (!st) { st = seatedTex(this.who, drop); this.seatTex.set(drop, st); }
    const m = this.seated;
    m.geometry.dispose();
    m.geometry = new THREE.PlaneGeometry(st.W * PX, st.H * PX);
    m.geometry.translate(0, -(st.H / 2 - SEAT_TOP) * PX, 0); // the hip line at the root
    (m.material as THREE.MeshBasicMaterial).map = st.tex;
    (m.userData.normalMaterial as THREE.ShaderMaterial).uniforms.map.value = st.tex;
    m.visible = true;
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
      const fk = 1 - 0.6 * ((i === 0 ? p.foreL : p.foreR) ?? 0);
      ch.b.scale.y = fk;
      ch.c.scale.y = 1 / fk; // the hand keeps its shape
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
