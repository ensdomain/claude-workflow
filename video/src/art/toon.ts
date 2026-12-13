// The detailed cartoon look: realistic proportions, thick ink silhouettes with thinner inner lines, two-tone cel
// shading (a crisp shadow band on the side away from the key light) under soft painted gradients, a warm rim light
// from behind, stubble and age lines. Everything is drawn on canvases in code, per expression, so a character can
// blink, talk and react; three.js only moves the cards. Key light: front-left. Rim: back-right, warm orange.
import * as THREE from 'three';

export const INK = '#1a1418';
const RIM = '#ffb36b';

// ---------------------------------------------------------------------------------------------- colour + canvas
function rgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number) {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function rand(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function P(d: string) {
  return new Path2D(d);
}
/** A band inside path p: the part not covered by p moved by (dx, dy). Shadow bands and rim lights. */
export function band(c: CanvasRenderingContext2D, p: Path2D, dx: number, dy: number, style: string | CanvasGradient, blur = 0, alpha = 1) {
  c.save();
  c.clip(p);
  c.globalAlpha = alpha;
  if (blur) c.filter = `blur(${blur}px)`;
  const q = new Path2D();
  q.rect(-4000, -4000, 8000, 8000);
  q.addPath(p, new DOMMatrix().translate(dx, dy));
  c.fillStyle = style;
  c.fill(q, 'evenodd');
  c.restore();
}
/** Paint inside path p only. */
export function inside(c: CanvasRenderingContext2D, p: Path2D, f: () => void) {
  c.save();
  c.clip(p);
  f();
  c.restore();
}
export function soft(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string, a: number, blur: number) {
  c.save();
  c.globalAlpha = a;
  c.filter = `blur(${blur}px)`;
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
export function line(c: CanvasRenderingContext2D, d: string, w: number, col = INK, a = 1) {
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke(P(d));
  c.restore();
}
function outline(c: CanvasRenderingContext2D, p: Path2D, w = 7) {
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.stroke(p);
}
/** Fill a part, shade it (crisp band away from the key, soft gradient from the light), rim it, ink it. */
export function part(c: CanvasRenderingContext2D, p: Path2D, base: string, o: { shade?: number; band?: number; rim?: number; ink?: number; top?: number; bottom?: number; hi?: number }) {
  c.fillStyle = base;
  c.fill(p);
  const sh = mix(base, '#2a1020', 0.42);
  band(c, p, -(o.band ?? 30), 0, sh, 1.5, o.shade ?? 0.85);
  if (o.top !== undefined && o.bottom !== undefined) {
    inside(c, p, () => {
      const g = c.createLinearGradient(0, o.top!, 0, o.bottom!);
      g.addColorStop(0, 'rgba(255,240,220,' + (o.hi ?? 0.12) + ')');
      g.addColorStop(0.5, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(30,8,20,0.35)');
      c.fillStyle = g;
      c.fillRect(-4000, -4000, 8000, 8000);
    });
  }
  if (o.rim) band(c, p, -o.rim, 0, RIM, 2, 0.9);
  outline(c, p, o.ink ?? 7);
}

// ---------------------------------------------------------------------------------------------- the cast
export type Expr = 'neutral' | 'worried' | 'stern' | 'smile' | 'talk' | 'blink' | 'shock' | 'smug' | 'sad' | 'back'
  // the expression set (smile happy, smug confident smirk, stern angry scowl, shock gasp, sad frown, plus:)
  | 'grin' | 'glare' | 'sneer' | 'gape' | 'jawdrop' | 'pout' | 'grimace' | 'eyeroll' | 'sideeye' | 'raised' | 'wink' | 'deadpan';
export type HairKind = 'swept' | 'short' | 'balding' | 'side' | 'bowl' | 'tuft' | 'bob';
export type Top = 'leather' | 'suit';
export interface Toon {
  skin: string;
  hair: HairKind;
  hairColor: string;
  grey: number; // 0-1 silver streaks
  top: Top;
  topColor: string;
  shirt: string;
  tie?: string;
  age: number; // 0-1: wrinkles, eye bags, nasolabial lines
  stubble: number; // 0-1
  monolid?: boolean;
  jaw?: number; // jaw width, 1 = default
  heavy?: number; // 0-1 rounder face, thicker neck
  young?: number; // 0 adult .. 1 baby: bigger eyes, smaller nose and mouth, narrower body
  pants?: string; // full-body rig only
  shoes?: string;
  seed: number;
}

export const JENSEN: Toon = { skin: '#e2ae86', hair: 'swept', hairColor: '#3a3a42', grey: 0.78, top: 'leather', topColor: '#18171c', shirt: '#26252b', age: 0.7, stubble: 0.15, monolid: true, jaw: 1.02, seed: 1 };
export const SEN_A: Toon = { skin: '#efc2a0', hair: 'short', hairColor: '#d9d6d0', grey: 0, top: 'suit', topColor: '#2b3550', shirt: '#f2efe8', tie: '#8e2230', age: 0.9, stubble: 0, jaw: 1.08, heavy: 0.4, seed: 2 };
export const TEEN: Toon = { skin: '#e6b48c', hair: 'bowl', hairColor: '#17151a', grey: 0, top: 'suit', topColor: '#3a6aa8', shirt: '#f4f2ec', age: 0, stubble: 0, monolid: true, jaw: 0.96, young: 0.3, seed: 10 };
export const KID: Toon = { skin: '#eab892', hair: 'bowl', hairColor: '#17151a', grey: 0, top: 'suit', topColor: '#4a86c8', shirt: '#f4f2ec', age: 0, stubble: 0, monolid: true, jaw: 0.9, heavy: 0.5, young: 0.65, seed: 11 };
export const BABY: Toon = { skin: '#f0c4a0', hair: 'tuft', hairColor: '#17151a', grey: 0, top: 'suit', topColor: '#9ad0f0', shirt: '#ffffff', age: 0, stubble: 0, monolid: true, jaw: 0.86, heavy: 1, young: 1, seed: 12 };
export const SEN_C: Toon = { skin: '#f2c8a8', hair: 'side', hairColor: '#8a6a4a', grey: 0.2, top: 'suit', topColor: '#3a3036', shirt: '#f2efe8', tie: '#c8a030', age: 0.5, stubble: 0, jaw: 0.98, seed: 4 };
export const SEN_D: Toon = { skin: '#d8a07a', hair: 'short', hairColor: '#2a2624', grey: 0.4, top: 'suit', topColor: '#22304a', shirt: '#eae6dc', tie: '#6a2a6a', age: 0.7, stubble: 0.2, jaw: 1.06, heavy: 0.3, seed: 5 };
export const SEN_E: Toon = { skin: '#f0c8a6', hair: 'balding', hairColor: '#d8d4cc', grey: 0, top: 'suit', topColor: '#54483e', shirt: '#f2efe8', tie: '#2a6a4a', age: 1, stubble: 0, jaw: 1.04, heavy: 0.6, seed: 6 };
export const SEN_B: Toon = { skin: '#9b6a4c', hair: 'balding', hairColor: '#2a2422', grey: 0.3, top: 'suit', topColor: '#4a4a50', shirt: '#eae6dc', tie: '#2a4c8a', age: 0.6, stubble: 0.35, jaw: 1.0, seed: 3 };

// ---------------------------------------------------------------------------------------------- the bust
// Canvas 1000 x 1700 (head and torso down to the hips). The head's origin (eye line, centre) at HX, HY; face half-width ~155 px.
export const BUST_W = 1000;
export const BUST_H = 1700;
const HX = 500;
const HY = 400;

function headPath(T: Toon) {
  const j = T.jaw ?? 1;
  const h = 1 + (T.heavy ?? 0) * 0.08;
  const s = (x: number) => x * j * h;
  // wide cheekbones, a square jaw and a broad, flat chin (the realistic adult head, not a cartoon egg)
  return P(`M0,-222 C84,-224 156,-190 166,-110 C174,-60 ${s(178)},-10 ${s(174)},40 C${s(170)},96 ${s(162)},128 ${s(150)},158
    C${s(130)},200 ${s(84)},230 ${s(40)},236 L${s(-40)},236 C${s(-84)},230 ${s(-130)},200 ${s(-150)},158 C${s(-162)},128 ${s(-170)},96 ${s(-174)},40
    C${s(-178)},-10 -174,-60 -166,-110 C-156,-190 -84,-224 0,-222 Z`);
}

function hairPaths(T: Toon): { back?: Path2D; front?: Path2D } {
  switch (T.hair) {
    case 'swept': // short at the sides, a lifted front combed straight back, a bit of a wave
      return {
        front: P(`M-172,-30 C-182,-120 -168,-200 -120,-250 C-80,-316 -10,-334 56,-326 C132,-314 180,-250 184,-160 C186,-100 180,-60 174,-30
          C168,-70 164,-104 150,-128 C132,-150 110,-152 92,-150 C70,-170 40,-178 10,-176 C-30,-174 -60,-168 -80,-156
          C-110,-160 -140,-150 -156,-124 C-166,-100 -170,-64 -172,-30 Z`),
      };
    case 'short':
      return {
        front: P(`M-174,-30 C-184,-130 -150,-226 -40,-244 C60,-256 168,-220 180,-120 C184,-80 180,-56 174,-30
          C168,-80 160,-110 140,-128 C100,-150 50,-150 0,-152 C-50,-150 -110,-146 -144,-126 C-164,-104 -170,-70 -174,-30 Z`),
      };
    case 'balding':
      return {
        front: P(`M-176,-10 C-182,-80 -172,-140 -140,-176 C-134,-140 -152,-90 -154,-40 Z M176,-10 C182,-80 172,-140 140,-176 C134,-140 152,-90 154,-40 Z`),
      };
    case 'bowl': // a 1970s bowl cut: straight bangs across the forehead
      return {
        front: P(`M-180,20 C-192,-140 -130,-256 0,-262 C130,-256 192,-140 180,20 L162,20 C160,-30 154,-56 140,-72
          L104,-66 L70,-74 L36,-66 L0,-74 L-36,-66 L-70,-74 L-104,-66 L-140,-72 C-154,-56 -160,-30 -162,20 Z`),
      };
    case 'bob': // a 1960s chin-length bob, a side-swept fringe, the hair falling past the ears
      return {
        back: P('M-206,176 C-222,-50 -186,-272 0,-286 C186,-272 222,-50 206,176 C150,196 -150,196 -206,176 Z'),
        front: P(`M-196,160 C-206,-60 -172,-252 0,-270 C172,-252 206,-60 196,160 C182,170 166,162 160,132 C164,30 152,-70 126,-126
          C70,-104 -10,-130 -56,-168 C-98,-136 -138,-88 -150,0 C-156,60 -158,110 -154,140 C-166,164 -184,168 -196,160 Z`),
      };
    case 'tuft': // a baby's wisp
      return { front: P('M-26,-214 C-44,-262 -8,-292 6,-252 C18,-296 56,-272 30,-214 C10,-224 -8,-224 -26,-214 Z') };
    case 'side':
      return {
        front: P(`M-158,-30 C-172,-160 -120,-266 0,-272 C110,-276 170,-210 164,-100 L160,-30 C152,-100 140,-130 110,-150
          C40,-160 -40,-120 -90,-150 C-120,-140 -150,-100 -158,-30 Z`),
      };
  }
}

function drawHair(c: CanvasRenderingContext2D, T: Toon, p: Path2D) {
  const base = T.hairColor;
  c.fillStyle = base;
  c.fill(p);
  const r = rand(T.seed * 77);
  inside(c, p, () => {
    // painted strands: grey streaks combed back, lighter on the lit (left) side
    // locks: from the hairline up and back over the crown, fanning out; wide soft ones first, fine ones on top
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < (pass ? 90 : 40); i++) {
        const x0 = -170 + r() * 340;
        const y0 = -150 - r() * 30;
        const x1 = x0 * 1.25 + (r() - 0.5) * 20;
        const y1 = -330 + Math.abs(x0) * 0.5;
        const grey = r() < T.grey;
        c.strokeStyle = grey ? mix('#b8b6bc', base, pass ? r() * 0.3 : 0.5) : mix(base, '#000000', 0.35);
        c.globalAlpha = pass ? 0.35 + r() * 0.4 : 0.5;
        c.lineWidth = pass ? 2 + r() * 3 : 10 + r() * 10;
        c.beginPath();
        c.moveTo(x0, y0);
        c.bezierCurveTo(x0 * 1.02, y0 - 60, x0 * 1.15 + (r() - 0.5) * 16, y1 + 60, x1, y1);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    const g = c.createLinearGradient(-160, -300, 160, -100);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.35)');
    c.fillStyle = g;
    c.fillRect(-400, -400, 800, 600);
  });
  band(c, p, -26, 0, mix(base, '#000000', 0.5), 1.5, 0.8);
  band(c, p, -9, 0, RIM, 2, 0.75);
  outline(c, p, 7);
  // a few inked strand lines
  if (T.hair === 'swept') {
    for (const d of ['M-50,-170 C-58,-220 -50,-262 -16,-294', 'M40,-176 C52,-226 80,-262 120,-276', 'M-120,-156 C-140,-200 -128,-240 -96,-266', 'M110,-150 C130,-190 152,-216 166,-220', 'M-10,-176 C-8,-230 6,-270 30,-296'])
      line(c, d, 3.5, INK, 0.75);
  }
}

function ear(c: CanvasRenderingContext2D, T: Toon, side: 1 | -1) {
  c.save();
  c.scale(side, 1);
  const x = 166 * (T.jaw ?? 1);
  const p = P(`M${x},-18 C${x + 34},-42 ${x + 48},0 ${x + 36},38 C${x + 30},62 ${x + 16},78 ${x - 2},74 Z`);
  part(c, p, T.skin, { band: side > 0 ? 16 : 0, shade: 0.7, rim: side > 0 ? 7 : 0, ink: 6 });
  line(c, `M${x + 8},0 C${x + 26},-14 ${x + 32},12 ${x + 22},30 C${x + 16},42 ${x + 12},46 ${x + 6},52`, 3, mix(T.skin, '#4a1a10', 0.6), 0.8);
  c.restore();
}

interface Brow { inner: number; outer: number; knit: number }
const BROWS: Record<Expr, Brow> = {
  neutral: { inner: -44, outer: -46, knit: 0 },
  worried: { inner: -62, outer: -40, knit: 6 },
  stern: { inner: -30, outer: -50, knit: 10 },
  smile: { inner: -48, outer: -50, knit: 0 },
  talk: { inner: -48, outer: -48, knit: 0 },
  blink: { inner: -44, outer: -46, knit: 0 },
  shock: { inner: -70, outer: -66, knit: 0 },
  smug: { inner: -40, outer: -52, knit: 4 },
  sad: { inner: -62, outer: -36, knit: 6 },
  back: { inner: -44, outer: -46, knit: 0 },
  grin: { inner: -50, outer: -52, knit: 0 },
  glare: { inner: -22, outer: -48, knit: 12 },
  sneer: { inner: -30, outer: -46, knit: 8 },
  gape: { inner: -72, outer: -68, knit: 0 },
  jawdrop: { inner: -78, outer: -72, knit: 0 },
  pout: { inner: -58, outer: -38, knit: 6 },
  grimace: { inner: -28, outer: -40, knit: 12 },
  eyeroll: { inner: -58, outer: -56, knit: 0 },
  sideeye: { inner: -36, outer: -46, knit: 4 },
  raised: { inner: -44, outer: -46, knit: 0 }, // one brow goes up: see face()
  wink: { inner: -46, outer: -48, knit: 0 },
  deadpan: { inner: -42, outer: -42, knit: 0 },
};
/** eye opening per expression (1 = neutral) */
const EYE_H: Partial<Record<Expr, number>> = {
  shock: 1.5, smile: 0.7, smug: 0.72, grin: 0.6, glare: 0.55, sneer: 0.75, gape: 1.4, jawdrop: 1.6,
  grimace: 0.4, sideeye: 0.6, deadpan: 0.6, raised: 1.1,
};

function brow(c: CanvasRenderingContext2D, b: Brow, side: 1 | -1, col: string) {
  c.save();
  c.scale(side, 1);
  const ix = 26 + b.knit;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(ix, b.inner + 8);
  c.quadraticCurveTo(70, (b.inner + b.outer) / 2 - 10, 116, b.outer + 2);
  c.quadraticCurveTo(72, (b.inner + b.outer) / 2 - 22, ix, b.inner - 9);
  c.closePath();
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.stroke();
  c.restore();
}

function eye(c: CanvasRenderingContext2D, T: Toon, e: Expr, side: 1 | -1) {
  c.save();
  c.translate(68 * side, 0);
  c.scale(side, 1);
  const h = (T.monolid ? 15 : 19) * (EYE_H[e] ?? 1) * (1 + (T.young ?? 0) * 0.45);
  const ys = 1 + (T.young ?? 0) * 0.3;
  c.scale(ys, ys);
  const lid = mix(T.skin, '#5a2020', 0.35);
  // socket shadow
  soft(c, 0, -8, 46, 26, lid, 0.45, 8);
  if (e === 'blink' || (e === 'wink' && side === 1)) {
    line(c, 'M-34,2 C-14,12 14,12 34,0', 5);
  } else {
    const shape = P(`M-38,2 C-22,${-h} 20,${-h - 2} 40,-2 C22,${h * 0.7} -20,${h * 0.7} -38,2 Z`);
    c.fillStyle = '#f4ece4';
    c.fill(shape);
    inside(c, shape, () => {
      const look = e === 'sideeye' ? side * 14 : side * -2; // side-eye: both pupils slide the same way
      const py = e === 'eyeroll' ? -11 : 0; // eye-roll: pupils up under the lid
      c.translate(0, py);
      c.fillStyle = '#3a2418';
      c.beginPath();
      c.arc(2 + look, -1, 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#0c0808';
      c.beginPath();
      c.arc(2 + look, -1, 5.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(-2 + look, -5, 3, 0, Math.PI * 2);
      c.fill();
      // the upper lid's shadow on the eyeball
      c.fillStyle = 'rgba(80,30,30,0.35)';
      c.fillRect(-40, -h - 4, 80, 8);
    });
    // upper lid: the heavy line; lower lid: a thin partial one
    line(c, `M-42,5 C-24,${-h - 3} 20,${-h - 5} 46,-3`, 7);
    line(c, `M-20,${h * 0.62} C-4,${h * 0.8} 16,${h * 0.6} 30,${h * 0.15}`, 2.5, INK, 0.7);
    if (!T.monolid) line(c, `M-26,${-h - 8} C-6,${-h - 16} 18,${-h - 14} 32,${-h - 6}`, 2.5, INK, 0.6);
  }
  if (T.age > 0.3) line(c, `M-22,${h + 6} C-4,${h + 14} 16,${h + 12} 28,${h + 2}`, 2.5, mix(T.skin, '#4a1a10', 0.5), T.age * 0.8);
  if (T.age > 0.5) line(c, 'M46,-4 L58,-10 M46,4 L60,4', 2, mix(T.skin, '#4a1a10', 0.5), T.age * 0.6);
  c.restore();
}

function nose(c: CanvasRenderingContext2D, T: Toon) {
  const sh = mix(T.skin, '#6a2a20', 0.4);
  // the shadow side of the bridge and the shade under the tip
  c.save();
  c.globalAlpha = 0.6;
  c.filter = 'blur(3px)';
  c.fillStyle = sh;
  c.fill(P('M10,-6 C16,30 24,60 34,84 C22,92 10,94 4,92 C10,60 8,30 4,-6 Z'));
  c.beginPath();
  c.ellipse(0, 104, 34, 9, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  soft(c, -8, 70, 10, 26, '#fff3e6', 0.35, 4); // the lit side of the bridge
  line(c, 'M14,8 C20,40 30,62 34,82 C36,92 28,98 20,96', 3.5);
  line(c, 'M-26,86 C-36,92 -34,102 -22,102', 3.5);
  line(c, 'M26,90 C36,96 32,104 22,103', 3.5);
  line(c, 'M-14,100 C-6,104 6,104 14,100', 3, INK, 0.75);
}

function mouth(c: CanvasRenderingContext2D, T: Toon, e: Expr) {
  const y = 158;
  const lip = mix(T.skin, '#9a3a3a', 0.35);
  const sh = mix(T.skin, '#5a1a18', 0.45);
  // under-lip and chin shade
  soft(c, 6, y + 24, 30, 8, sh, 0.5, 4);
  soft(c, 0, y - 16, 34, 6, sh, 0.3, 4);
  if (T.age > 0.3) {
    line(c, `M-36,96 C-52,118 -58,140 -54,${y + 8}`, 3, mix(T.skin, '#4a1a10', 0.55), T.age * 0.8);
    line(c, `M36,96 C52,118 58,140 54,${y + 8}`, 3, mix(T.skin, '#4a1a10', 0.55), T.age * 0.8);
  }
  switch (e) {
    case 'talk':
    case 'shock': {
      const o = e === 'shock' ? 30 : 16;
      const m = P(`M-36,${y} C-20,${y - 6} 20,${y - 6} 36,${y} C26,${y + o} -26,${y + o} -36,${y} Z`);
      c.fillStyle = '#3a1418';
      c.fill(m);
      inside(c, m, () => {
        c.fillStyle = '#efe6dc';
        c.fillRect(-30, y - 8, 60, 9);
      });
      outline(c, m, 4);
      break;
    }
    case 'gape':
    case 'jawdrop': {
      const o = e === 'gape' ? 26 : 48;
      const m = P(`M-26,${y} C-14,${y - 10} 14,${y - 10} 26,${y} C24,${y + o} -24,${y + o} -26,${y} Z`);
      c.fillStyle = '#3a1418';
      c.fill(m);
      outline(c, m, 4);
      break;
    }
    case 'grin': {
      const m = P(`M-48,${y - 8} C-24,${y + 32} 24,${y + 32} 48,${y - 8} C20,${y} -20,${y} -48,${y - 8} Z`);
      c.fillStyle = '#3a1418';
      c.fill(m);
      inside(c, m, () => {
        c.fillStyle = '#efe6dc';
        c.fillRect(-44, y - 8, 88, 12);
      });
      outline(c, m, 4);
      break;
    }
    case 'grimace': {
      const m = P(`M-42,${y - 6} L42,${y - 6} L36,${y + 12} L-36,${y + 12} Z`);
      c.fillStyle = '#efe6dc';
      c.fill(m);
      line(c, `M-40,${y + 3} L40,${y + 3}`, 2.5, INK, 0.8);
      for (let i = -3; i <= 3; i++) line(c, `M${i * 11},${y - 6} L${i * 11},${y + 12}`, 2, INK, 0.6);
      outline(c, m, 4);
      break;
    }
    case 'sneer':
      line(c, `M-38,${y + 4} C-14,${y + 2} 14,${y - 2} 38,${y - 14}`, 4.5);
      line(c, `M30,${y - 26} C34,${y - 20} 36,${y - 16} 34,${y - 10}`, 3, INK, 0.7);
      break;
    case 'pout':
      line(c, `M-20,${y + 4} C-8,${y - 6} 8,${y - 6} 20,${y + 4}`, 4.5);
      line(c, `M-14,${y + 10} C-4,${y + 16} 6,${y + 16} 14,${y + 10}`, 3, INK, 0.7);
      break;
    case 'glare':
      line(c, `M-34,${y + 6} C-12,${y + 1} 12,${y + 1} 34,${y + 6}`, 5);
      break;
    case 'deadpan':
      line(c, `M-30,${y + 1} L30,${y + 1}`, 4.5);
      break;
    case 'eyeroll':
    case 'sideeye':
    case 'raised':
      line(c, `M-32,${y + 3} C-10,${y + 3} 12,${y + 1} 34,${y - 5}`, 4.5);
      break;
    case 'wink':
    case 'smile':
      line(c, `M-44,${y - 4} C-22,${y + 14} 22,${y + 14} 44,${y - 4}`, 4.5);
      line(c, `M-46,${y - 10} C-44,${y - 4} -44,${y} -40,${y + 2}`, 3, INK, 0.7);
      line(c, `M46,${y - 10} C44,${y - 4} 44,${y} 40,${y + 2}`, 3, INK, 0.7);
      break;
    case 'worried':
      line(c, `M-38,${y + 6} C-16,${y - 4} 16,${y - 4} 38,${y + 8}`, 4.5);
      break;
    case 'sad':
      line(c, `M-38,${y + 12} C-16,${y - 4} 16,${y - 4} 38,${y + 12}`, 4.5);
      break;
    case 'smug':
      line(c, `M-38,${y + 4} C-12,${y + 6} 18,${y + 2} 46,${y - 12}`, 4.5);
      line(c, `M44,${y - 18} C48,${y - 12} 48,${y - 6} 44,${y - 2}`, 3, INK, 0.7);
      break;
    default:
      line(c, `M-40,${y + 2} C-16,${y - 2} 16,${y - 2} 40,${y + 2}`, 4.5);
  }
  if (!['talk', 'shock', 'gape', 'jawdrop', 'grin', 'grimace'].includes(e)) {
    c.save();
    c.globalAlpha = 0.55;
    c.fillStyle = lip;
    c.fill(P(`M-34,${y} C-18,${y - 9} -6,${y - 5} 0,${y - 7} C6,${y - 5} 18,${y - 9} 34,${y} Z`));
    c.fill(P(`M-28,${y + 3} C-14,${y + 17} 14,${y + 17} 28,${y + 3} Z`));
    c.restore();
    soft(c, -8, y + 9, 10, 3, '#fff0e4', 0.4, 2);
    line(c, `M-10,${y + 26} C-4,${y + 28} 6,${y + 28} 12,${y + 26}`, 2.5, INK, 0.5);
  }
}

function stubble(c: CanvasRenderingContext2D, T: Toon, head: Path2D) {
  if (!T.stubble) return;
  const r = rand(T.seed * 31);
  inside(c, head, () => {
    c.fillStyle = mix(T.hairColor, T.skin, 0.25);
    for (let i = 0; i < 2600 * T.stubble; i++) {
      const x = (r() - 0.5) * 320;
      const y = 96 + r() * 160;
      if (Math.abs(x) < 40 && y < 140 && y > 110) continue;
      c.globalAlpha = 0.25 + r() * 0.35;
      c.fillRect(x, y, 1.6, 1.6);
    }
    c.globalAlpha = 0.12 * T.stubble * 3;
    c.filter = 'blur(10px)';
    c.beginPath();
    c.ellipse(0, 190, 150, 70, 0, 0, Math.PI * 2);
    c.fill();
  });
}

function drawHead(c: CanvasRenderingContext2D, T: Toon, e: Expr) {
  const head = headPath(T);
  const hb = hairPaths(T).back; // long hair falls behind the head and ears
  if (hb) {
    c.fillStyle = mix(T.hairColor, '#000000', 0.25);
    c.fill(hb);
    band(c, hb, -9, 0, RIM, 2, 0.6);
    outline(c, hb, 7);
  }
  ear(c, T, -1);
  ear(c, T, 1);
  c.fillStyle = T.skin;
  c.fill(head);
  inside(c, head, () => {
    // painted form: a warm light from front-left, cooler and darker round the jaw
    const g = c.createRadialGradient(-50, -40, 20, -20, 10, 260);
    g.addColorStop(0, mix(T.skin, '#fff4e4', 0.3));
    g.addColorStop(0.55, T.skin);
    g.addColorStop(1, mix(T.skin, '#6a2a30', 0.35));
    c.fillStyle = g;
    c.fillRect(-300, -300, 600, 600);
    soft(c, -80, 70, 40, 28, '#f08a78', 0.18, 14); // cheek warmth
    soft(c, 80, 70, 40, 28, '#f08a78', 0.12, 14);
    soft(c, 0, 230, 150, 40, mix(T.skin, '#4a1a20', 0.5), 0.35, 16); // under the jaw
  });
  band(c, head, -62, 0, mix(T.skin, '#6a2028', 0.42), 3, 0.9); // the cel band on the far side
  inside(c, head, () => {
    c.fillStyle = mix(T.skin, '#6a2028', 0.42);
    c.globalAlpha = 0.9;
    c.fill(P('M110,40 C130,70 128,120 112,150 C140,130 160,90 170,40 Z')); // under the far cheekbone
    c.globalAlpha = 1;
  });
  if (T.age > 0.4) for (let i = 0; i < 3; i++) line(c, `M${-60 + i * 6},${-92 - i * 14} C-20,${-100 - i * 14} 20,${-100 - i * 14} ${60 - i * 6},${-92 - i * 14}`, 2.5, mix(T.skin, '#4a1a10', 0.5), (e === 'worried' || e === 'shock' ? 0.75 : 0.3) * T.age);
  stubble(c, T, head);
  const b = BROWS[e];
  eye(c, T, e, -1);
  eye(c, T, e, 1);
  brow(c, b, -1, T.hair === 'balding' ? T.hairColor : mix(T.hairColor, '#000000', 0.25));
  brow(c, e === 'raised' ? { inner: -70, outer: -74, knit: 0 } : b, 1, T.hair === 'balding' ? T.hairColor : mix(T.hairColor, '#000000', 0.25));
  if (b.knit > 4) line(c, 'M-12,-40 L-8,-22 M12,-40 L8,-22', 2.5, mix(T.skin, '#4a1a10', 0.6), 0.7);
  const yg = T.young ?? 0;
  c.save();
  c.translate(0, 70);
  c.scale(1 - yg * 0.4, 1 - yg * 0.45);
  c.translate(0, -70);
  nose(c, T);
  c.restore();
  c.save();
  c.translate(0, 158 - yg * 30);
  c.scale(1 - yg * 0.3, 1 - yg * 0.3);
  c.translate(0, -158);
  mouth(c, T, e);
  c.restore();
  band(c, head, -9, 0, RIM, 2.5, 0.85); // rim light on the far edge
  outline(c, head, 7);
  const hp = hairPaths(T);
  if (hp.front) drawHair(c, T, hp.front);
}

function drawBody(c: CanvasRenderingContext2D, T: Toon, rig = false) {
  const cx = HX;
  const k = 1 + (T.heavy ?? 0) * 0.12;
  // neck, with the jaw's shadow on it
  const neck = P(`M${cx - 112 * k},${HY + 120} C${cx - 112 * k},${HY + 220} ${cx - 120 * k},${HY + 260} ${cx - 150 * k},${HY + 300} L${cx + 150 * k},${HY + 300} C${cx + 120 * k},${HY + 260} ${cx + 112 * k},${HY + 220} ${cx + 112 * k},${HY + 120} Z`);
  c.fillStyle = mix(T.skin, '#6a2a2a', 0.18);
  c.fill(neck);
  inside(c, neck, () => {
    c.fillStyle = mix(T.skin, '#4a1420', 0.45);
    c.beginPath();
    c.ellipse(cx, HY + 200, 150, 90, 0, 0, Math.PI * 2);
    c.globalAlpha = 0.85;
    c.fill();
    c.globalAlpha = 1;
  });
  band(c, neck, -8, 0, RIM, 2, 0.8);
  outline(c, neck, 6);
  // torso: shoulders sloping out of frame
  // the bust: shoulders sloping out of frame, arms implied; the rig: a torso without arms, down to the hips
  const torso = rig
    ? P(`M${cx - 150},${HY + 280} C${cx - 240},${HY + 290} ${cx - 320},${HY + 320} ${cx - 335},${HY + 400}
    C${cx - 330},${HY + 700} ${cx - 245},${HY + 900} ${cx - 235},${HY + 1060} L${cx - 250},${HY + 1300} L${cx + 250},${HY + 1300}
    L${cx + 235},${HY + 1060} C${cx + 245},${HY + 900} ${cx + 330},${HY + 700} ${cx + 335},${HY + 400} C${cx + 320},${HY + 320} ${cx + 240},${HY + 290} ${cx + 150},${HY + 280} Z`)
    : P(`M${cx - 150},${HY + 280} C${cx - 250},${HY + 290} ${cx - 360},${HY + 330} ${cx - 420},${HY + 410}
    C${cx - 456},${HY + 470} ${cx - 470},${HY + 640} ${cx - 476},${HY + 1300} L${cx + 476},${HY + 1300}
    C${cx + 470},${HY + 640} ${cx + 456},${HY + 470} ${cx + 420},${HY + 410} C${cx + 360},${HY + 330} ${cx + 250},${HY + 290} ${cx + 150},${HY + 280} Z`);
  c.save();
  if (rig) c.clip(torso); // the jacket's details stay inside the narrower torso
  // the shirt or tee showing in the opening
  const open = T.top === 'leather'
    ? P(`M${cx - 120},${HY + 290} L${cx - 150},${HY + 1300} L${cx + 150},${HY + 1300} L${cx + 120},${HY + 290} Z`)
    : P(`M${cx - 96},${HY + 290} L${cx},${HY + 560} L${cx + 96},${HY + 290} Z`);
  part(c, torso, T.topColor, { band: 70, top: HY + 290, bottom: HY + 1300, rim: 10, hi: 0.18 });
  part(c, open, T.shirt, { band: 30, top: HY + 290, bottom: HY + 1300, ink: 5 });
  if (T.top === 'leather') {
    // tee collar
    line(c, `M${cx - 120},${HY + 296} C${cx - 50},${HY + 350} ${cx + 50},${HY + 350} ${cx + 120},${HY + 296}`, 5);
    // the jacket's big collar and lapels, with leather sheen
    for (const s of [-1, 1] as const) {
      const lap = P(`M${cx + s * 110},${HY + 270} C${cx + s * 170},${HY + 290} ${cx + s * 220},${HY + 330} ${cx + s * 250},${HY + 360}
        L${cx + s * 200},${HY + 460} L${cx + s * 230},${HY + 520} L${cx + s * 150},${HY + 1300} L${cx + s * 140},${HY + 1300}
        C${cx + s * 140},${HY + 600} ${cx + s * 130},${HY + 420} ${cx + s * 112},${HY + 300} Z`);
      part(c, lap, mix(T.topColor, '#30303a', 0.4), { band: s > 0 ? 22 : 0, rim: s > 0 ? 6 : 0, ink: 6 });
      inside(c, lap, () => soft(c, cx + s * 180, HY + 380, 14, 70, '#9aa0b8', 0.45, 6));
    }
    // sheen on the shoulders and zipper teeth
    soft(c, cx - 300, HY + 400, 90, 26, '#a8aec4', 0.35, 14);
    soft(c, cx + 320, HY + 410, 70, 20, '#a8aec4', 0.22, 14);
    line(c, `M${cx - 330},${HY + 560} C${cx - 300},${HY + 640} ${cx - 300},${HY + 720} ${cx - 310},${HY + 1300}`, 3, '#000000', 0.6);
    line(c, `M${cx + 330},${HY + 560} C${cx + 300},${HY + 640} ${cx + 300},${HY + 720} ${cx + 310},${HY + 1300}`, 3, '#000000', 0.6);
    c.save();
    c.strokeStyle = '#8a8c96';
    c.lineWidth = 3;
    for (let y = HY + 540; y < HY + 1300; y += 12) {
      c.beginPath();
      c.moveTo(cx - 150, y);
      c.lineTo(cx - 142, y + 4);
      c.stroke();
    }
    c.restore();
  } else {
    // suit: collar points, tie, lapels
    for (const s of [-1, 1] as const) {
      line(c, `M${cx + s * 96},${HY + 290} L${cx + s * 40},${HY + 380} L${cx + s * 8},${HY + 330}`, 4);
      const lap = P(`M${cx + s * 100},${HY + 286} L${cx + s * 160},${HY + 300} L${cx + s * 200},${HY + 440} L${cx + s * 150},${HY + 470}
        L${cx + s * 10},${HY + 640} L${cx + s * 6},${HY + 600} Z`);
      part(c, lap, mix(T.topColor, '#000000', 0.12), { band: s > 0 ? 20 : 0, rim: s > 0 ? 5 : 0, ink: 5 });
    }
    if (T.tie) {
      const tie = P(`M${cx - 18},${HY + 340} L${cx + 18},${HY + 340} L${cx + 30},${HY + 560} L${cx},${HY + 600} L${cx - 30},${HY + 560} Z`);
      part(c, tie, T.tie, { band: 12, ink: 4 });
      const knot = P(`M${cx - 24},${HY + 312} L${cx + 24},${HY + 312} L${cx + 16},${HY + 346} L${cx - 16},${HY + 346} Z`);
      part(c, knot, mix(T.tie, '#000000', 0.15), { band: 8, ink: 4 });
    }
    line(c, `M${cx - 260},${HY + 520} C${cx - 240},${HY + 600} ${cx - 250},${HY + 700} ${cx - 270},${HY + 1300}`, 3, '#000000', 0.4);
  }
  c.restore();
  if (rig) {
    // trousers from the belt down, the belt and buckle, the fly
    const pants = new Path2D();
    pants.rect(cx - 400, HY + 1070, 800, 300);
    inside(c, torso, () => {
      c.fillStyle = T.pants ?? '#2a2a32';
      c.fill(pants);
      band(c, torso, -40, 0, 'rgba(0,0,0,0.35)', 2);
      c.fillStyle = '#18141a';
      c.fillRect(cx - 400, HY + 1060, 800, 36);
      c.fillStyle = '#c8a860';
      c.fillRect(cx - 22, HY + 1062, 44, 32);
    });
    line(c, `M${cx},${HY + 1100} L${cx},${HY + 1290}`, 4, INK, 0.6);
    outline(c, torso, 7);
    soft(c, cx, HY + 270, 120, 30, '#1a0a12', 0.35, 14);
    return;
  }
  // where the arms meet the chest: a seam and the shade under it, so the torso reads as shoulders and arms
  for (const s of [-1, 1] as const) {
    const seam = `M${cx + s * 300},${HY + 360} C${cx + s * 330},${HY + 460} ${cx + s * 340},${HY + 600} ${cx + s * 350},${HY + 1300}`;
    inside(c, torso, () => line(c, seam, 22, '#000000', 0.22));
    line(c, seam, 4, INK, 0.85);
    inside(c, torso, () => soft(c, cx + s * 230, HY + 520, 60, 160, '#000000', 0.18, 20));
  }
  // a soft occlusion where the body meets the jaw
  soft(c, cx, HY + 270, 120, 30, '#1a0a12', 0.35, 14);
}

/** Seen from behind: the jacket's back, its collar, the neck. */
function drawBodyBack(c: CanvasRenderingContext2D, T: Toon, rig = false) {
  const cx = HX;
  const neck = P(`M${cx - 112},${HY + 120} L${cx - 130},${HY + 300} L${cx + 130},${HY + 300} L${cx + 112},${HY + 120} Z`);
  part(c, neck, mix(T.skin, '#6a2a2a', 0.15), { band: 30, ink: 6, rim: 8 });
  const torso = P(`M${cx - 150},${HY + 270} C${cx - 250},${HY + 285} ${cx - 360},${HY + 330} ${cx - 420},${HY + 410}
    C${cx - 456},${HY + 470} ${cx - 470},${HY + 640} ${cx - 476},${HY + 1300} L${cx + 476},${HY + 1300}
    C${cx + 470},${HY + 640} ${cx + 456},${HY + 470} ${cx + 420},${HY + 410} C${cx + 360},${HY + 330} ${cx + 250},${HY + 285} ${cx + 150},${HY + 270} Z`);
  if (rig) {
    // the rig's back: the same narrow armless torso as drawBody's rig, jacket down to the belt, trousers below
    const t2 = P(`M${cx - 150},${HY + 280} C${cx - 240},${HY + 290} ${cx - 320},${HY + 320} ${cx - 335},${HY + 400}
    C${cx - 330},${HY + 700} ${cx - 245},${HY + 900} ${cx - 235},${HY + 1060} L${cx - 250},${HY + 1300} L${cx + 250},${HY + 1300}
    L${cx + 235},${HY + 1060} C${cx + 245},${HY + 900} ${cx + 330},${HY + 700} ${cx + 335},${HY + 400} C${cx + 320},${HY + 320} ${cx + 240},${HY + 290} ${cx + 150},${HY + 280} Z`);
    part(c, t2, T.topColor, { band: 50, top: HY + 270, bottom: HY + 1100, rim: 10, hi: 0.18 });
    inside(c, t2, () => {
      c.fillStyle = T.pants ?? '#2a2a32';
      c.fillRect(cx - 400, HY + 1070, 800, 300);
      c.fillStyle = '#18141a';
      c.fillRect(cx - 400, HY + 1060, 800, 36);
      line(c, `M${cx},${HY + 320} L${cx},${HY + 1060}`, 3, '#000000', 0.45);
      line(c, `M${cx},${HY + 1100} L${cx},${HY + 1300}`, 4, INK, 0.5);
      soft(c, cx - 200, HY + 420, 80, 26, '#a8aec4', 0.3, 14);
    });
    outline(c, t2, 7);
    const col = P(`M${cx - 160},${HY + 262} C${cx - 60},${HY + 240} ${cx + 60},${HY + 240} ${cx + 160},${HY + 262} L${cx + 170},${HY + 320} C${cx + 60},${HY + 300} ${cx - 60},${HY + 300} ${cx - 170},${HY + 320} Z`);
    part(c, col, mix(T.topColor, '#30303a', 0.4), { band: 20, ink: 6 });
    return;
  }
  part(c, torso, T.topColor, { band: 70, top: HY + 270, bottom: HY + 1300, rim: 10, hi: 0.18 });
  const collar = P(`M${cx - 160},${HY + 262} C${cx - 60},${HY + 240} ${cx + 60},${HY + 240} ${cx + 160},${HY + 262} L${cx + 170},${HY + 320} C${cx + 60},${HY + 300} ${cx - 60},${HY + 300} ${cx - 170},${HY + 320} Z`);
  part(c, collar, mix(T.topColor, '#30303a', 0.4), { band: 20, ink: 6 });
  line(c, `M${cx},${HY + 320} L${cx},${HY + 1300}`, 3, '#000000', 0.45);
  for (const s of [-1, 1] as const) {
    const seam = `M${cx + s * 300},${HY + 360} C${cx + s * 330},${HY + 460} ${cx + s * 340},${HY + 600} ${cx + s * 350},${HY + 1300}`;
    line(c, seam, 4, INK, 0.85);
  }
  soft(c, cx - 280, HY + 420, 100, 30, '#a8aec4', 0.3, 14);
}
/** The back of the head: hair over the skull, the nape and both ears. */
function drawHeadBack(c: CanvasRenderingContext2D, T: Toon) {
  ear(c, T, -1);
  ear(c, T, 1);
  const head = headPath(T);
  c.fillStyle = mix(T.skin, '#6a2a2a', 0.1);
  c.fill(head);
  const hair = new Path2D();
  hair.addPath(head);
  inside(c, head, () => {
    const cap = P('M-300,-400 L300,-400 L300,150 C150,190 -150,190 -300,150 Z');
    c.save();
    c.clip(cap);
    c.fillStyle = T.hairColor;
    c.fillRect(-300, -400, 600, 600);
    const r = rand(T.seed * 91);
    for (let i = 0; i < 120; i++) {
      const x0 = (r() - 0.5) * 340;
      c.strokeStyle = r() < T.grey ? '#b8b6bc' : mix(T.hairColor, '#000000', 0.35);
      c.globalAlpha = 0.35 + r() * 0.4;
      c.lineWidth = 2 + r() * 5;
      c.beginPath();
      c.moveTo(x0 * 0.6, -230);
      c.quadraticCurveTo(x0 * 1.1, -60, x0, 170);
      c.stroke();
    }
    c.restore();
    line(c, 'M-160,150 C-80,180 80,180 160,150', 4, INK, 0.7);
  });
  band(c, head, -50, 0, 'rgba(10,6,10,0.5)', 3);
  band(c, head, -9, 0, RIM, 2.5, 0.85);
  outline(c, head, 7);
}

const cache = new Map<string, THREE.Texture>();
/** The whole bust for an expression, cached. */
export function bust(T: Toon, e: Expr, res = 1, rig = false): THREE.Texture {
  const key = T.seed + ':' + e + ':' + res + (rig ? ':rig' : '');
  const hit = cache.get(key);
  if (hit) return hit;
  const t = canvasTex(BUST_W * res, BUST_H * res, (c) => {
    c.scale(res, res); // res 2: for extreme close-ups
    c.save();
    const bx = 1 - (T.young ?? 0) * 0.35;
    c.translate(HX, 0);
    c.scale(bx, 1);
    c.translate(-HX, 0);
    if (e === 'back') drawBodyBack(c, T, rig);
    else drawBody(c, T, rig);
    c.restore();
    c.save();
    c.translate(HX, HY);
    if (e === 'back') drawHeadBack(c, T);
    else drawHead(c, T, e);
    c.restore();
  });
  cache.set(key, t);
  return t;
}

// ---------------------------------------------------------------------------------------------- props + sets
/** The witness table's front edge with green felt, a nameplate, and the microphone (2000 x 600). */
export function tableFront(name: string, plateX = 1000) {
  return canvasTex(2000, 640, (c) => {
    const top = P('M0,150 L2000,150 L2000,210 L0,210 Z');
    part(c, top, '#2f6a4a', { band: 0, ink: 6, top: 150, bottom: 210 });
    const front = P('M0,206 L2000,206 L2000,640 L0,640 Z');
    c.fillStyle = '#6a3a22';
    c.fill(front);
    inside(c, front, () => {
      const g = c.createLinearGradient(0, 206, 0, 640);
      g.addColorStop(0, '#8a5232');
      g.addColorStop(1, '#3a1e12');
      c.fillStyle = g;
      c.fillRect(0, 206, 2000, 440);
      const r = rand(5);
      c.strokeStyle = '#2a140a';
      for (let i = 0; i < 60; i++) {
        c.globalAlpha = 0.15 + r() * 0.15;
        c.lineWidth = 1 + r() * 2;
        c.beginPath();
        const y = 230 + r() * 400;
        c.moveTo(0, y);
        c.bezierCurveTo(600, y + (r() - 0.5) * 30, 1400, y + (r() - 0.5) * 30, 2000, y + (r() - 0.5) * 20);
        c.stroke();
      }
      c.globalAlpha = 1;
      for (const x of [80, 700, 1300, 1920]) {
        c.fillStyle = 'rgba(30,12,6,0.5)';
        c.fillRect(x - 10, 230, 20, 410);
      }
    });
    line(c, 'M0,232 L2000,232', 5);
    // nameplate
    const np = P(`M${plateX - 210},70 L${plateX + 210},70 L${plateX + 226},152 L${plateX - 226},152 Z`);
    part(c, np, '#e9e2cf', { band: 16, ink: 6, top: 60, bottom: 152 });
    c.fillStyle = INK;
    c.font = '900 50px Inter, Arial Black, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(name, plateX, 114);
  });
}

export function microphone() {
  return canvasTex(300, 700, (c) => {
    const base = P('M60,660 C60,630 240,630 240,660 L240,690 L60,690 Z');
    part(c, base, '#2a2a30', { band: 20, ink: 6, rim: 6 });
    line(c, 'M150,640 C150,520 150,380 120,300 C100,240 100,190 130,150', 14, INK);
    line(c, 'M150,640 C150,520 150,380 120,300 C100,240 100,190 130,150', 7, '#5a5a64');
    const head = P('M108,40 C108,10 192,10 192,40 L184,160 C184,176 116,176 116,160 Z');
    part(c, head, '#1e1e24', { band: 24, ink: 6, rim: 7 });
    inside(c, head, () => {
      c.strokeStyle = 'rgba(160,160,180,0.35)';
      c.lineWidth = 2;
      for (let y = 30; y < 170; y += 10) {
        c.beginPath();
        c.moveTo(100, y);
        c.lineTo(200, y);
        c.stroke();
      }
      soft(c, 128, 70, 8, 40, '#d0d4e8', 0.6, 4);
    });
  });
}

/** The public gallery behind the witness: warm wood, a rail, rows of people (drawn soft; DOF blurs it more). 2048 x 1152 */
export function galleryBG() {
  return canvasTex(2048, 1152, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1152);
    g.addColorStop(0, '#3a1e16');
    g.addColorStop(0.5, '#7a4228');
    g.addColorStop(1, '#2a140e');
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1152);
    // panelled back wall with pilasters and sconces
    for (let x = 60; x < 2048; x += 300) {
      c.fillStyle = 'rgba(40,16,8,0.5)';
      c.fillRect(x, 60, 40, 560);
      c.strokeStyle = 'rgba(255,200,140,0.25)';
      c.lineWidth = 4;
      c.strokeRect(x + 70, 120, 160, 440);
      const s = c.createRadialGradient(x + 20, 200, 0, x + 20, 200, 160);
      s.addColorStop(0, 'rgba(255,220,150,0.9)');
      s.addColorStop(0.15, 'rgba(255,170,90,0.45)');
      s.addColorStop(1, 'rgba(255,140,60,0)');
      c.fillStyle = s;
      c.fillRect(x - 160, 40, 360, 330);
    }
    // a long US-style flag at one side, drawn plainly
    for (let i = 0; i < 9; i++) {
      c.fillStyle = i % 2 ? '#e8e0d0' : '#a83038';
      c.fillRect(1640, 140 + i * 36, 220, 36);
    }
    c.fillStyle = '#2a3868';
    c.fillRect(1640, 140, 100, 180);
    // rail
    c.fillStyle = '#4a2416';
    c.fillRect(0, 640, 2048, 40);
    // rows of the public: shoulders, heads with hair, lit from the front-left, thin ink (DOF softens them)
    const r = rand(9);
    for (let row = 0; row < 3; row++) {
      const y = 740 + row * 150;
      const sc = 1 + row * 0.3;
      for (let x = -40 + row * 60; x < 2100; x += (150 + r() * 50) * sc) {
        const col = ['#2a2e3e', '#5a3a2a', '#4a4a52', '#6a4a36', '#2e2a30', '#7a6650'][Math.floor(r() * 6)];
        const sk = ['#d8a882', '#b88060', '#8a5a40', '#e8c0a0'][Math.floor(r() * 4)];
        const hx = x + (r() - 0.5) * 20;
        const body = new Path2D();
        body.moveTo(hx - 80 * sc, y + 260 * sc);
        body.bezierCurveTo(hx - 78 * sc, y + 90 * sc, hx - 60 * sc, y + 62 * sc, hx, y + 58 * sc);
        body.bezierCurveTo(hx + 60 * sc, y + 62 * sc, hx + 78 * sc, y + 90 * sc, hx + 80 * sc, y + 260 * sc);
        body.closePath();
        c.fillStyle = col;
        c.fill(body);
        band(c, body, -24 * sc, 0, 'rgba(20,6,10,0.45)', 2);
        const head = new Path2D();
        head.ellipse(hx, y, 27 * sc, 35 * sc, 0, 0, Math.PI * 2);
        c.fillStyle = sk;
        c.fill(head);
        band(c, head, -12 * sc, 0, 'rgba(90,30,20,0.45)', 1);
        c.fillStyle = ['#1a1414', '#4a3020', '#c8c4be', '#2a2020', '#6a4a30'][Math.floor(r() * 5)];
        c.beginPath();
        c.ellipse(hx, y - 14 * sc, 29 * sc, 26 * sc, 0, Math.PI * 1.02, Math.PI * 1.98);
        c.fill();
        c.strokeStyle = 'rgba(26,10,12,0.8)';
        c.lineWidth = 3;
        c.stroke(body);
        c.stroke(head);
      }
    }
    const v = c.createRadialGradient(1024, 500, 200, 1024, 576, 1200);
    v.addColorStop(0, 'rgba(255,190,120,0.25)');
    v.addColorStop(1, 'rgba(20,6,4,0.5)');
    c.fillStyle = v;
    c.fillRect(0, 0, 2048, 1152);
  });
}

/** A cardboard moving box, open at the top, a few things sticking out (600 x 460). */
export function cardboardBox() {
  return canvasTex(600, 460, (c) => {
    const plant = P('M380,120 C360,40 400,10 420,60 C440,0 490,30 460,120 Z');
    part(c, plant, '#4a8a4a', { band: 14, ink: 5 });
    const frame = P('M120,130 L170,40 L280,60 L240,140 Z');
    part(c, frame, '#d8c8a0', { band: 10, ink: 5 });
    const body = P('M40,120 L560,120 L540,450 L60,450 Z');
    part(c, body, '#c8965a', { band: 60, ink: 7, top: 120, bottom: 450, rim: 8 });
    const flapL = P('M40,120 L10,70 L250,80 L300,120 Z');
    const flapR = P('M300,120 L360,80 L590,70 L560,120 Z');
    part(c, flapL, '#d8a86a', { band: 0, ink: 6 });
    part(c, flapR, '#b88650', { band: 20, ink: 6 });
    c.fillStyle = 'rgba(230,220,190,0.6)';
    c.fillRect(270, 120, 60, 330);
    line(c, 'M60,300 L540,290', 3, '#000000', 0.25);
  });
}

/** A toilet brush, held by its handle (180 x 520). */
export function toiletBrush() {
  return canvasTex(180, 520, (c) => {
    const handle = P('M78,20 L102,20 L100,380 L80,380 Z');
    part(c, handle, '#e8e4dc', { band: 8, ink: 5 });
    const bristles = P('M40,370 C40,340 140,340 140,370 L140,470 C140,510 40,510 40,470 Z');
    part(c, bristles, '#6a8ab0', { band: 22, ink: 6, rim: 5 });
    for (let y = 380; y < 490; y += 14) line(c, `M48,${y} L132,${y}`, 2, '#2a3a50', 0.5);
  });
}

/** A soft warm glow, for behind a hero's head (additive). */
export function glowTex(col: string) {
  return canvasTex(512, 512, (c) => {
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, col);
    g.addColorStop(0.4, mix(col, '#000000', 0.6));
    g.addColorStop(1, '#000000');
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
}


// ---------------------------------------------------------------------------------------------- the hearing room
/** The wall behind the senators' dais: mahogany, fluted pilasters, a blue panel with a round seal, flags, sconces. 2048 x 1152 */
export function senateWallBG() {
  return canvasTex(2048, 1152, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1152);
    g.addColorStop(0, '#2a120c');
    g.addColorStop(0.45, '#6a3220');
    g.addColorStop(1, '#2a120a');
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1152);
    // crown moulding
    c.fillStyle = '#3a1a10';
    c.fillRect(0, 0, 2048, 70);
    for (let x = 0; x < 2048; x += 40) {
      c.fillStyle = x % 80 ? '#4a2416' : '#2a120a';
      c.fillRect(x, 70, 40, 22);
    }
    line(c, 'M0,92 L2048,92', 4, INK, 0.6);
    // the central panel, deep blue with a gold frame
    const panel = P('M664,150 L1384,150 L1384,900 L664,900 Z');
    c.fillStyle = '#1e2a4a';
    c.fill(panel);
    inside(c, panel, () => {
      const r = c.createRadialGradient(1024, 430, 40, 1024, 500, 520);
      r.addColorStop(0, 'rgba(120,150,220,0.45)');
      r.addColorStop(1, 'rgba(0,0,10,0.4)');
      c.fillStyle = r;
      c.fillRect(600, 100, 900, 900);
    });
    c.strokeStyle = '#c89a40';
    c.lineWidth = 14;
    c.stroke(panel);
    line(c, 'M664,150 L1384,150 L1384,900 L664,900 Z', 3, INK, 0.7);
    // the seal: rings of gold, a ring of stars, a shield (a generic seal, not a real one)
    c.save();
    c.translate(1024, 440);
    const ring = (r: number, col: string, w: number) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.stroke();
    };
    c.fillStyle = '#2a3a6a';
    c.beginPath();
    c.arc(0, 0, 210, 0, Math.PI * 2);
    c.fill();
    ring(210, '#d8a848', 22);
    ring(160, '#d8a848', 6);
    ring(222, INK, 4);
    c.fillStyle = '#f0d890';
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 - Math.PI / 2;
      c.save();
      c.translate(Math.cos(a) * 185, Math.sin(a) * 185);
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const rr = k % 2 ? 5 : 12;
        const b = (k / 10) * Math.PI * 2 - Math.PI / 2;
        c.lineTo(Math.cos(b) * rr, Math.sin(b) * rr);
      }
      c.fill();
      c.restore();
    }
    const shield = P('M-70,-80 L70,-80 L70,10 C70,70 30,100 0,120 C-30,100 -70,70 -70,10 Z');
    c.fillStyle = '#e8e0d0';
    c.fill(shield);
    inside(c, shield, () => {
      c.fillStyle = '#2a3868';
      c.fillRect(-80, -90, 160, 50);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = '#b02a38';
        c.fillRect(-60 + i * 20, -40, 10, 170);
      }
    });
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.stroke(shield);
    soft(c, -60, -120, 80, 40, '#ffffff', 0.25, 20);
    c.restore();
    // flags either side, with folds
    for (const fx of [470, 1460]) {
      line(c, `M${fx + 60},120 L${fx + 60},1000`, 10, '#c8a040');
      const flag = P(`M${fx},170 C${fx + 40},200 ${fx + 80},160 ${fx + 120},190 L${fx + 110},600 C${fx + 70},570 ${fx + 40},610 ${fx},580 Z`);
      c.fillStyle = '#e8e0d0';
      c.fill(flag);
      inside(c, flag, () => {
        for (let i = 0; i < 13; i += 2) {
          c.fillStyle = '#b02a38';
          c.fillRect(fx - 10, 170 + i * 33, 140, 33);
        }
        c.fillStyle = '#2a3868';
        c.fillRect(fx - 10, 160, 140, 140);
        for (let k = 0; k < 4; k++) {
          c.fillStyle = 'rgba(0,0,0,0.22)';
          c.fillRect(fx + 12 + k * 30, 160, 12, 460);
        }
      });
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.stroke(flag);
      const tip = P(`M${fx + 45},120 L${fx + 60},80 L${fx + 75},120 Z`);
      part(c, tip, '#d8a848', { band: 6, ink: 4 });
    }
    // fluted pilasters and sconces on the side walls
    for (const px of [120, 330, 1718, 1928]) {
      const pil = P(`M${px - 50},100 L${px + 50},100 L${px + 50},1152 L${px - 50},1152 Z`);
      part(c, pil, '#5a2a18', { band: 26, ink: 5, top: 100, bottom: 1152 });
      for (let k = -30; k <= 30; k += 20) line(c, `M${px + k},140 L${px + k},1100`, 4, '#2a100a', 0.6);
      const s = c.createRadialGradient(px, 300, 0, px, 300, 190);
      s.addColorStop(0, 'rgba(255,226,160,0.95)');
      s.addColorStop(0.18, 'rgba(255,180,90,0.5)');
      s.addColorStop(1, 'rgba(255,140,60,0)');
      c.fillStyle = s;
      c.fillRect(px - 200, 100, 400, 400);
      const sh = P(`M${px - 26},290 L${px + 26},290 L${px + 18},330 L${px - 18},330 Z`);
      part(c, sh, '#f0d8a0', { band: 8, ink: 4 });
    }
    const v = c.createRadialGradient(1024, 450, 300, 1024, 576, 1250);
    v.addColorStop(0, 'rgba(255,170,90,0.12)');
    v.addColorStop(1, 'rgba(10,2,2,0.55)');
    c.fillStyle = v;
    c.fillRect(0, 0, 2048, 1152);
  });
}

/** The senators' dais from the front: a long raised bench with panels, a rail, nameplates (4096 x 700, 14 m wide). */
export function daisFront(names: string[], xs: number[]) {
  return canvasTex(4096, 700, (c) => {
    const top = P('M0,40 L4096,40 L4096,110 L0,110 Z');
    part(c, top, '#7a4228', { band: 0, ink: 6, top: 40, bottom: 110, hi: 0.3 });
    const front = P('M30,110 L4066,110 L4066,700 L30,700 Z');
    part(c, front, '#5a2c1a', { band: 0, ink: 7, top: 110, bottom: 700, hi: 0.15 });
    const r = rand(21);
    inside(c, front, () => {
      c.strokeStyle = '#2a120a';
      for (let i = 0; i < 90; i++) {
        c.globalAlpha = 0.12 + r() * 0.12;
        c.lineWidth = 1 + r() * 2;
        const y = 120 + r() * 580;
        c.beginPath();
        c.moveTo(0, y);
        c.bezierCurveTo(1400, y + (r() - 0.5) * 30, 2800, y + (r() - 0.5) * 30, 4096, y);
        c.stroke();
      }
      c.globalAlpha = 1;
    });
    for (let x = 80; x < 4000; x += 330) {
      const pn = P(`M${x},170 L${x + 270},170 L${x + 270},640 L${x},640 Z`);
      c.save();
      c.globalAlpha = 0.9;
      part(c, pn, '#6a341e', { band: 0, ink: 4, top: 170, bottom: 640, hi: 0.2 });
      c.restore();
      line(c, `M${x + 8},178 L${x + 262},178`, 3, '#c8865a', 0.5);
    }
    names.forEach((n, i) => {
      const px = xs[i];
      const np = P(`M${px - 190},0 L${px + 190},0 L${px + 200},70 L${px - 200},70 Z`);
      part(c, np, '#e9e2cf', { band: 14, ink: 5, top: 0, bottom: 70 });
      c.fillStyle = INK;
      c.font = '900 40px Inter, Arial Black, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(n, px, 38);
    });
  });
}

/** A gavel, side view, the head on the left; pivot it at its right end (540 x 140). */
export function gavel() {
  return canvasTex(540, 140, (c) => {
    const handle = P('M150,58 L520,50 C534,50 534,84 520,84 L150,82 Z');
    part(c, handle, '#8a4a26', { band: 0, ink: 5, top: 50, bottom: 84, hi: 0.35 });
    const head = P('M10,20 C10,8 170,8 170,20 L170,120 C170,132 10,132 10,120 Z');
    part(c, head, '#6a3418', { band: 30, ink: 6, rim: 6, top: 10, bottom: 130, hi: 0.35 });
    for (const x of [40, 140]) {
      const band = P(`M${x - 12},12 L${x + 12},12 L${x + 12},128 L${x - 12},128 Z`);
      part(c, band, '#d8a848', { band: 6, ink: 4 });
    }
  });
}
export function soundBlock() {
  return canvasTex(360, 110, (c) => {
    const b = P('M10,30 C10,10 350,10 350,30 L350,90 C350,104 10,104 10,90 Z');
    part(c, b, '#6a3418', { band: 40, ink: 6, top: 14, bottom: 100, hi: 0.4 });
    line(c, 'M14,36 C120,46 240,46 346,36', 3, INK, 0.6);
  });
}

/** A hand: 'oath' (open palm to us, the cuff below) or 'point' (index finger out to the left, the cuff right). */
export function hand(kind: 'oath' | 'point', skin: string, sleeve: string) {
  const W = kind === 'oath' ? 500 : 600;
  const H = kind === 'oath' ? 820 : 460;
  return canvasTex(W, H, (c) => {
    const pieces: Path2D[] = [];
    const rr = (x: number, y: number, w: number, h: number, r: number, rot = 0) => {
      const p = new Path2D();
      p.roundRect(-w / 2, -h / 2, w, h, r);
      const q = new Path2D();
      q.addPath(p, new DOMMatrix().translate(x + w / 2, y + h / 2).rotate(rot));
      pieces.push(q);
      return q;
    };
    let cuff: Path2D, sl: Path2D, lines: string[];
    if (kind === 'oath') {
      sl = P('M120,660 L380,660 L400,820 L100,820 Z');
      cuff = P('M140,600 L360,600 L372,672 L128,672 Z');
      rr(160, 300, 190, 300, 70); // palm
      rr(165, 110, 46, 230, 23, -4); // index
      rr(214, 80, 48, 250, 24, 0); // middle
      rr(264, 100, 46, 230, 23, 4); // ring
      rr(308, 160, 40, 190, 20, 9); // pinky
      rr(80, 330, 46, 170, 23, -38); // thumb
      rr(190, 520, 130, 110, 40); // wrist
      lines = ['M212,300 L210,250', 'M260,300 L262,250', 'M300,310 L306,270', 'M200,440 C230,470 280,470 310,440', 'M190,380 C230,400 280,396 320,372'];
    } else {
      sl = P('M470,100 L600,80 L600,400 L470,380 Z');
      cuff = P('M400,130 L480,120 L484,360 L404,350 Z');
      rr(220, 150, 200, 190, 70); // fist
      rr(30, 170, 240, 56, 28, -3); // the pointing finger
      rr(200, 125, 140, 50, 25, -6); // thumb along the top
      rr(240, 260, 150, 42, 21, 0); // curled fingers
      rr(240, 296, 140, 40, 20, 2);
      rr(380, 160, 60, 170, 24); // wrist
      lines = ['M240,262 L380,262', 'M244,298 L376,298', 'M246,332 L372,332', 'M70,198 L80,186'];
    }
    // silhouette: thick ink under every piece, then the skin over all of them (one merged outline)
    part(c, sl, sleeve, { band: 30, ink: 7, rim: 6 });
    part(c, cuff, '#f2efe8', { band: 16, ink: 5 });
    c.strokeStyle = INK;
    c.lineWidth = 14;
    for (const p of pieces) c.stroke(p);
    // (a Path2D merged with addPath filled empty here, so each piece is filled and shaded on its own)
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, mix(skin, '#fff0e0', 0.25));
    g.addColorStop(1, mix(skin, '#6a2a2a', 0.3));
    for (const p of pieces) {
      c.fillStyle = g;
      c.fill(p);
    }
    for (const p of pieces) {
      band(c, p, -16, 0, mix(skin, '#6a2028', 0.4), 2, 0.7);
      band(c, p, -6, 0, RIM, 2, 0.6);
    }
    for (const d of lines) line(c, d, 3.5, mix(skin, '#3a1010', 0.6), 0.85);
    if (kind === 'oath') for (const [x, y] of [[188, 118], [238, 90], [287, 110], [326, 170]]) soft(c, x, y + 12, 12, 8, '#ffffff', 0.35, 3); // nails
    else soft(c, 52, 190, 14, 9, '#ffffff', 0.35, 3);
  });
}

/** A press photographer's camera, lens to us, flash on top (700 x 640). */
export function pressCamera() {
  return canvasTex(700, 640, (c) => {
    const fl = P('M250,20 L450,20 L460,150 L240,150 Z');
    part(c, fl, '#24242a', { band: 30, ink: 6, rim: 5 });
    const dif = P('M266,34 L434,34 L440,96 L260,96 Z');
    part(c, dif, '#f2f2ee', { band: 10, ink: 4 });
    const body = P('M40,190 C40,160 660,160 660,190 L660,560 C660,600 40,600 40,560 Z');
    part(c, body, '#1c1c22', { band: 60, ink: 7, rim: 8, top: 160, bottom: 600, hi: 0.25 });
    line(c, 'M300,150 L400,150 L410,190 L290,190 Z', 5);
    for (let r = 230; r > 40; r -= 36) {
      c.fillStyle = r === 230 ? '#2a2a32' : r % 72 === 14 ? '#101014' : '#34343c';
      c.beginPath();
      c.arc(350, 400, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.stroke();
    }
    const glass = c.createRadialGradient(320, 370, 10, 350, 400, 110);
    glass.addColorStop(0, '#6a8ac8');
    glass.addColorStop(0.5, '#1a2a5a');
    glass.addColorStop(1, '#05060c');
    c.fillStyle = glass;
    c.beginPath();
    c.arc(350, 400, 100, 0, Math.PI * 2);
    c.fill();
    soft(c, 310, 360, 34, 20, '#ffffff', 0.7, 4);
    soft(c, 390, 440, 12, 8, '#ffffff', 0.4, 3);
  });
}

export function sweatDrop() {
  return canvasTex(90, 140, (c) => {
    const d = P('M45,8 C60,50 82,74 82,96 C82,118 66,132 45,132 C24,132 8,118 8,96 C8,74 30,50 45,8 Z');
    part(c, d, '#bfe4f8', { band: 18, ink: 5 });
    soft(c, 34, 92, 8, 16, '#ffffff', 0.9, 2);
  });
}

/** A big slammed title (white, inked, with a drop shadow). */
export function titleCard(text: string) {
  return canvasTex(1600, 300, (c) => {
    c.font = '900 190px Inter, Arial Black, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.fillText(text, 812, 166);
    c.lineWidth = 18;
    c.strokeStyle = INK;
    c.strokeText(text, 800, 150);
    c.fillStyle = '#f4efe6';
    c.fillText(text, 800, 150);
  });
}

// ---------------------------------------------------------------------------------------------- Kentucky, 1973
/** A boarding-school bathroom: tiled walls, stall partitions, a high window, a fluorescent glow. 2048 x 1152 */
export function bathroomBG() {
  return canvasTex(2048, 1152, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1152);
    g.addColorStop(0, '#b8cfc4');
    g.addColorStop(0.7, '#d8e6dc');
    g.addColorStop(1, '#9ab0a4');
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1152);
    // wall tiles, a darker band at waist height
    c.strokeStyle = 'rgba(70,90,80,0.35)';
    c.lineWidth = 3;
    for (let y = 0; y < 1152; y += 64) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(2048, y);
      c.stroke();
    }
    for (let x = 0; x < 2048; x += 64) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 1152);
      c.stroke();
    }
    c.fillStyle = 'rgba(60,110,96,0.55)';
    c.fillRect(0, 640, 2048, 64);
    // a high window with cold daylight
    const win = P('M820,90 L1230,90 L1230,330 L820,330 Z');
    part(c, win, '#e8f4ff', { band: 0, ink: 8 });
    line(c, 'M1025,90 L1025,330 M820,210 L1230,210', 8, '#4a5a56');
    const sun = c.createRadialGradient(1025, 210, 20, 1025, 400, 700);
    sun.addColorStop(0, 'rgba(255,255,240,0.5)');
    sun.addColorStop(1, 'rgba(255,255,240,0)');
    c.fillStyle = sun;
    c.fillRect(300, 0, 1500, 1152);
    // stall partitions and doors, receding
    for (const [x, w] of [[60, 360], [1620, 380]] as const) {
      const st = P(`M${x},260 L${x + w},260 L${x + w},1152 L${x},1152 Z`);
      part(c, st, '#7a9a8e', { band: 40, ink: 7, top: 260, bottom: 1152, hi: 0.25 });
      line(c, `M${x + 30},300 L${x + w - 30},300 L${x + w - 30},1100 L${x + 30},1100 Z`, 4, '#4a6a5e', 0.7);
      soft(c, x + w - 60, 720, 10, 10, '#c8c0a0', 0.9, 1);
    }
    // the tube light's glow at the top
    c.fillStyle = 'rgba(255,255,250,0.9)';
    c.fillRect(700, 18, 650, 22);
    const glow = c.createLinearGradient(0, 0, 0, 300);
    glow.addColorStop(0, 'rgba(240,255,250,0.45)');
    glow.addColorStop(1, 'rgba(240,255,250,0)');
    c.fillStyle = glow;
    c.fillRect(400, 0, 1250, 300);
    // grime near the floor
    const grime = c.createLinearGradient(0, 900, 0, 1152);
    grime.addColorStop(0, 'rgba(60,70,50,0)');
    grime.addColorStop(1, 'rgba(60,70,50,0.35)');
    c.fillStyle = grime;
    c.fillRect(0, 900, 2048, 252);
  });
}

/** A porcelain toilet, three-quarter front: tank, seat up, bowl, base (520 x 640). */
export function toilet() {
  return canvasTex(520, 640, (c) => {
    const tank = P('M110,20 L410,20 C420,20 424,30 424,40 L420,250 L100,250 L96,40 C96,30 100,20 110,20 Z');
    part(c, tank, '#f2f4f2', { band: 50, ink: 7, top: 20, bottom: 250, hi: 0.3 });
    const lid = P('M90,10 L430,10 L436,44 L84,44 Z');
    part(c, lid, '#e8ece8', { band: 30, ink: 6 });
    const handle = P('M120,80 L170,80 L170,96 L120,96 Z');
    part(c, handle, '#b8bcc0', { band: 6, ink: 4 });
    const seat = P('M130,200 C130,120 390,120 390,200 L380,250 L140,250 Z');
    part(c, seat, '#e4e8e4', { band: 30, ink: 6 });
    const bowl = P('M40,300 C40,250 480,250 480,300 C480,420 400,470 330,480 L330,600 C330,626 190,626 190,600 L190,480 C120,470 40,420 40,300 Z');
    part(c, bowl, '#f6f8f6', { band: 70, ink: 8, top: 250, bottom: 620, hi: 0.35, rim: 6 });
    const water = P('M90,300 C90,280 430,280 430,300 C430,340 340,360 260,360 C180,360 90,340 90,300 Z');
    c.fillStyle = '#9ec8d0';
    c.fill(water);
    line(c, 'M90,300 C90,280 430,280 430,300 C430,340 340,360 260,360 C180,360 90,340 90,300 Z', 5, INK, 0.8);
    soft(c, 160, 330, 50, 12, '#ffffff', 0.6, 4);
    soft(c, 300, 420, 40, 30, '#a0a890', 0.25, 14); // a stain
  });
}

/** A $1 bill, engraved look: guilloche, ornate border, portrait oval, corner 1s. A made-up note, no real design copied. */
export function dollarBill() {
  return canvasTex(1200, 512, (c) => {
    const W = 1200, H = 512, G = '#1f5a34', G2 = '#3f7d52', r = rand(11);
    // the paper: cream-green, darker toward the edges, with fibres
    const pg = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 680);
    pg.addColorStop(0, '#eef2dc');
    pg.addColorStop(1, '#cdd8b6');
    c.fillStyle = pg;
    c.fillRect(0, 0, W, H);
    c.lineWidth = 1;
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = r() < 0.5 ? 'rgba(180,60,60,0.25)' : 'rgba(60,80,160,0.22)';
      const x = r() * W, y = r() * H, a = r() * 6.3;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
      c.stroke();
    }
    // guilloche: interlaced sine bands across the note
    c.strokeStyle = 'rgba(63,125,82,0.28)';
    c.lineWidth = 1.2;
    for (let k = 0; k < 14; k++) {
      c.beginPath();
      for (let x = 40; x <= W - 40; x += 4) {
        const y = H / 2 + Math.sin(x / 38 + k * 0.45) * (150 - k * 4) * Math.sin(x / 520 + 0.3);
        x === 40 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    const rosette = (cx: number, cy: number, R: number, n: number) => {
      c.strokeStyle = 'rgba(31,90,52,0.55)';
      c.lineWidth = 1.3;
      for (let k = 0; k < n; k++) {
        c.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.04) {
          const rr = R * (0.72 + 0.28 * Math.cos(a * 9 + k * 0.7));
          const x = cx + Math.cos(a + k * 0.22) * rr, y = cy + Math.sin(a + k * 0.22) * rr;
          a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      }
    };
    // the border: a dark band of beads between two fine rules
    c.fillStyle = G;
    c.fillRect(14, 14, W - 28, 34);
    c.fillRect(14, H - 48, W - 28, 34);
    c.fillRect(14, 14, 34, H - 28);
    c.fillRect(W - 48, 14, 34, H - 28);
    c.fillStyle = '#dfe6cc';
    for (let x = 60; x < W - 50; x += 22) {
      for (const y of [31, H - 31]) { c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
    }
    for (let y = 60; y < H - 50; y += 22) {
      for (const x of [31, W - 31]) { c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
    }
    c.strokeStyle = G;
    c.lineWidth = 3;
    c.strokeRect(60, 60, W - 120, H - 120);
    c.lineWidth = 1.2;
    c.strokeRect(68, 68, W - 136, H - 136);
    // the portrait oval: engraved hatching and a classical bust in profile (nobody real)
    const ox = W / 2, oy = H / 2 + 4;
    c.save();
    c.beginPath();
    c.ellipse(ox, oy, 120, 150, 0, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#e8eed8';
    c.fillRect(ox - 130, oy - 160, 260, 320);
    c.strokeStyle = G2;
    c.lineWidth = 1.4;
    for (let y = oy - 160; y < oy + 160; y += 5) { c.beginPath(); c.moveTo(ox - 130, y); c.lineTo(ox + 130, y); c.stroke(); }
    const bust = P(`M ${ox - 10} ${oy - 105} C ${ox + 40} ${oy - 110} ${ox + 62} ${oy - 70} ${ox + 58} ${oy - 38} L ${ox + 74} ${oy - 8} L ${ox + 58} ${oy - 2} C ${ox + 62} ${oy + 18} ${ox + 52} ${oy + 30} ${ox + 34} ${oy + 30} L ${ox + 30} ${oy + 58} C ${ox + 80} ${oy + 72} ${ox + 120} ${oy + 110} ${ox + 130} ${oy + 160} L ${ox - 130} ${oy + 160} C ${ox - 120} ${oy + 100} ${ox - 80} ${oy + 74} ${ox - 40} ${oy + 62} C ${ox - 62} ${oy + 20} ${ox - 70} ${oy - 30} ${ox - 58} ${oy - 70} C ${ox - 48} ${oy - 95} ${ox - 30} ${oy - 104} ${ox - 10} ${oy - 105} Z`);
    c.fillStyle = '#e8eed8';
    c.fill(bust);
    c.save();
    c.clip(bust);
    c.strokeStyle = G;
    c.lineWidth = 1.6;
    for (let k = -320; k < 320; k += 6) { c.beginPath(); c.moveTo(ox + k, oy - 160); c.lineTo(ox + k + 160, oy + 160); c.stroke(); }
    c.fillStyle = 'rgba(238,242,220,0.7)'; // the lit side
    c.beginPath();
    c.ellipse(ox + 25, oy - 50, 34, 52, -0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.strokeStyle = G;
    c.lineWidth = 3;
    c.stroke(bust);
    c.restore();
    c.strokeStyle = G;
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(ox, oy, 122, 152, 0, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(ox, oy, 132, 162, 0, 0, Math.PI * 2);
    c.stroke();
    // the seals either side, and a big 1 in each
    rosette(270, H / 2 + 10, 92, 16);
    rosette(W - 270, H / 2 + 10, 92, 16);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = G;
    c.font = '900 110px Georgia, serif';
    c.fillText('1', 270, H / 2 + 16);
    c.fillText('1', W - 270, H / 2 + 16);
    // the corner 1s in shields
    for (const [x, y] of [[118, 118], [W - 118, 118], [118, H - 118], [W - 118, H - 118]]) {
      c.fillStyle = G;
      c.beginPath();
      c.arc(x, y, 40, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#dfe6cc';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, 33, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#eef2dc';
      c.font = '900 52px Georgia, serif';
      c.fillText('1', x, y + 3);
    }
    // lettering
    c.fillStyle = G;
    c.font = '700 30px Georgia, serif';
    c.fillText('THE  TOON  RESERVE  NOTE', W / 2, 92);
    c.font = '900 44px Georgia, serif';
    c.fillText('ONE  DOLLAR', W / 2, H - 92);
    c.font = '700 26px "Courier New", monospace';
    c.fillStyle = '#2f6e44';
    c.fillText('A 00000001 J', 300, 150);
    c.fillText('A 00000001 J', W - 300, H - 150);
    // the ink outline the rest of the cast wears
    c.strokeStyle = INK;
    c.lineWidth = 8;
    c.strokeRect(4, 4, W - 8, H - 8);
  });
}

/** A soft contact shadow, for things lying on a surface. */
export function contactShadow() {
  return canvasTex(256, 128, (c) => {
    const g = c.createRadialGradient(128, 64, 4, 128, 64, 120);
    g.addColorStop(0, 'rgba(0,0,0,0.75)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.save();
    c.scale(1, 0.5);
    c.fillRect(0, 0, 256, 256);
    c.restore();
  });
}
