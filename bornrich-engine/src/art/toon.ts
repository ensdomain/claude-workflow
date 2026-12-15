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
export function rand(seed: number) {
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
  if ((o.ink ?? 7) > 0) outline(c, p, o.ink ?? 7);
}

// ---------------------------------------------------------------------------------------------- the cast
export type Expr = 'neutral' | 'worried' | 'stern' | 'smile' | 'talk' | 'blink' | 'shock' | 'smug' | 'sad' | 'back'
  // the expression set (smile happy, smug confident smirk, stern angry scowl, shock gasp, sad frown, plus:)
  | 'grin' | 'glare' | 'sneer' | 'gape' | 'jawdrop' | 'pout' | 'grimace' | 'eyeroll' | 'sideeye' | 'raised' | 'wink' | 'deadpan';
export type HairKind = 'swept' | 'short' | 'balding' | 'side' | 'bowl' | 'tuft' | 'bob' | 'slick' | 'shaggy' | 'fringe' | 'cap' | 'furhat' | 'mane' | 'biretta' | 'tonsure' | 'beret' | 'camauro' | 'long' | 'curls' | 'pixie';
export type Top = 'leather' | 'suit' | 'tee' | 'habit' | 'furcoat' | 'cope' | 'dominican' | 'mozzetta';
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
  // face shape, all optional; left out = the original head (so existing characters never change)
  long?: number; // 0-1 a longer, leaner lower face
  chin?: number; // 0-1 broad flat chin .. firm rounded chin
  nose?: number; // 0-1 a longer, more prominent nose
  lips?: number; // 0-1 thin, pressed lips
  deep?: number; // 0-1 deep-set eyes under a heavier brow
  cheek?: number; // 0-1 high cheekbones with hollows below
  blush?: number; // cheek warmth, 1 = default, 0 = none
  gaze?: number; // -1..1 both pupils look aside (viewer's left .. right)
  fur?: string; // the fur collar's colour (top 'furcoat'), also the 'furhat'
  furW?: number; // width of the fur revers, 1 = over the whole shoulder
  sleeve?: 'soft'; // rig arms: full curved sleeves with cloth folds (and a fur cuff with top 'furcoat'), instead of plain tubes
  sweat?: number; // 0-1 beads of sweat on the brow and temples
  jowls?: number; // 0-1 a soft double chin under the jaw
  chain?: boolean; // a heavy gold chain of office across the chest
  pear?: number; // 0-1 head narrower at the temples, heavier at the jowls
  bigEye?: number; // 0-1 larger, slightly protruding eyes
  lid?: number; // 0-1 heavy upper lids drooping over the iris
  bulb?: number; // 0-1 a fleshy, bulbous nose tip
  mouthW?: number; // mouth width, 1 = default (0.75 = small)
  brows?: 'straight' | 'arched' | 'bushy' | 'thin' | 'tapered'; // eyebrow shape (left out = the original)
  noseKind?: 'hook' | 'straight' | 'bulb' | 'button' | 'wide'; // nose drawing (left out = the original)
  mouthKind?: 'bow' | 'heavy' | 'down' | 'wide' | 'jut'; // lip shape at rest (left out = the original)
  eyeKind?: 'round' | 'narrow' | 'droopy' | 'upturned'; // eye opening shape (left out = the original almond)
  eyeColor?: string; // iris colour (left out = dark brown)
  cloak?: string; // the Dominican's black cappa and capuce (top 'dominican')
  beard?: number; // 0-1 a neatly trimmed full beard and moustache in the hair colour (left out = clean-shaven)
  fleece?: boolean; // the Order of the Golden Fleece: a gold ram hanging from a black ribbon
  browColor?: string; // eyebrow colour (left out = from the hair colour)
  mouthStyle?: 'full'; // drawn lips: upper and lower lip, teeth and tongue when open, corner creases (left out = the line mouth)
  hairSoft?: number; // 0-1 how much the dark strands and shading show in the hair (left out = 1; white hair wants ~0.3)
  glasses?: string; // heavy rounded-square frames over the eyes, in this colour (left out = none)
  pants?: string; // full-body rig only
  shoes?: string;
  print?: Print; // a pattern on the top and sleeves
  seed: number;
}
export interface Print { kind: 'stripes' | 'plaid'; c: string }
/** lay a fabric print inside path p (after its base fill), then re-shade and re-ink so it sits on the form */
export function printOn(c: CanvasRenderingContext2D, p: Path2D, pr?: Print) {
  if (!pr) return;
  inside(c, p, () => {
    c.fillStyle = pr.c;
    if (pr.kind === 'stripes') for (let y = -4000; y < 4000; y += 64) c.fillRect(-4000, y, 8000, 26);
    else {
      c.globalAlpha = 0.55;
      for (let v = -4000; v < 4000; v += 120) { c.fillRect(v, -4000, 44, 8000); c.fillRect(-4000, v, 8000, 44); }
      c.globalAlpha = 0.8;
      for (let v = -4000; v < 4000; v += 120) { c.fillRect(v + 80, -4000, 6, 8000); c.fillRect(-4000, v + 80, 8000, 6); }
    }
  });
  band(c, p, -40, 0, 'rgba(30,8,20,0.32)', 2);
  outline(c, p, 7);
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
  const L = T.long ?? 0;
  const ch = T.chin ?? 0;
  const lean = 1 - L * 0.1; // a long face is also leaner below the cheekbones
  const pr = T.pear ?? 0; // a pear head: narrower at the temples, wider and heavier below
  const pf = (y: number) => 1 + pr * 0.13 * Math.max(-1, Math.min(1, (y - 30) / 110));
  const q = (x: number, y: number) => x * pf(y);
  const s = (x: number, y = 0) => x * j * h * (y >= 90 ? lean : 1) * pf(y);
  const Y = (y: number) => (y > 0 ? y * lowY(T) : y);
  const k1 = 84 * (1 - ch * 0.25);
  const k0 = 40 * (1 - ch * 0.7); // chin: broad and flat (0) .. firm and rounded (1)
  // default: wide cheekbones, a square jaw and a broad, flat chin (the realistic adult head, not a cartoon egg)
  return P(`M0,-222 C${q(84, -224)},-224 ${q(156, -190)},-190 ${q(166, -110)},-110 C${q(174, -60)},-60 ${s(178, -10)},-10 ${s(174, 40)},${Y(40)} C${s(170, 96)},${Y(96)} ${s(162, 128)},${Y(128)} ${s(150, 158)},${Y(158)}
    C${s(130, 200)},${Y(200)} ${s(k1, 230)},${Y(230)} ${s(k0, 236)},${Y(236)} L${s(-k0, 236)},${Y(236)} C${s(-k1, 230)},${Y(230)} ${s(-130, 200)},${Y(200)} ${s(-150, 158)},${Y(158)} C${s(-162, 128)},${Y(128)} ${s(-170, 96)},${Y(96)} ${s(-174, 40)},${Y(40)}
    C${s(-178, -10)},-10 ${q(-174, -60)},-60 ${q(-166, -110)},-110 C${q(-156, -190)},-190 ${q(-84, -224)},-224 0,-222 Z`);
}
/** how much the face below the eye line is stretched (1 = the default head) */
function lowY(T: Toon) {
  return 1 + (T.long ?? 0) * 0.2;
}
/** where the nose ends and the mouth sits, after face length and nose length */
function noseScale(T: Toon) {
  return 1 + (T.long ?? 0) * 0.08 + (T.nose ?? 0) * 0.12;
}
function mouthY(T: Toon) {
  return -6 + 110 * noseScale(T) + 54;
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
    case 'long': // modern long straight hair: a deep left part, bangs swept across to the right temple, curtains past the shoulders
      return {
        back: P('M-218,330 C-246,0 -206,-282 0,-294 C206,-282 246,0 218,330 C150,350 -150,350 -218,330 Z'),
        front: P(`M-204,310 C-228,120 -216,-120 -152,-232 C-104,-292 60,-304 132,-264 C202,-222 228,-80 220,120 C216,220 212,270 204,310
          C190,318 174,312 168,300 C170,200 172,60 160,-30 C150,-70 140,-96 120,-112 C80,-128 20,-150 -50,-182
          C-100,-176 -146,-132 -160,-60 C-170,40 -168,200 -168,300 C-176,314 -192,318 -204,310 Z`),
      };
    case 'curls': { // short soft curls with volume, the forehead and ears clear
      const r = rand(T.seed * 13);
      return {
        front: furPath([[-192, 20], [-206, -90], [-176, -210], [-100, -286], [0, -306], [100, -286], [176, -210], [206, -90], [192, 20],
          [164, -40], [140, -118], [70, -150], [0, -158], [-70, -150], [-140, -118], [-164, -40]], r, 16, 30),
      };
    }
    case 'pixie': // a cropped pixie cut: close at the sides, a soft side-swept fringe, the ears showing
      return {
        front: P(`M-176,-20 C-188,-130 -150,-240 -30,-262 C80,-272 174,-226 184,-130 C188,-80 182,-40 176,-10
          C168,-60 162,-90 150,-104 C110,-96 60,-104 20,-124 C-30,-142 -90,-150 -130,-140 C-156,-120 -168,-80 -176,-20 Z`),
      };
    case 'slick': // tight short sides, a dense top combed hard back from a sharp hairline, a part on the left
      return {
        front: P(`M-170,-40 C-178,-120 -170,-176 -146,-208 C-110,-256 -36,-274 34,-272 C116,-268 170,-226 180,-160 C184,-110 178,-70 172,-40
          C166,-76 160,-104 148,-122 C130,-128 112,-134 96,-148 C70,-164 30,-172 -10,-170 C-46,-168 -74,-160 -92,-150
          C-108,-142 -128,-138 -146,-126 C-160,-104 -166,-72 -170,-40 Z`),
      };
    case 'shaggy': // a 90s teen mop: volume on the crown, over the ear tops, a jagged fringe down to the brows
      return {
        front: P(`M-188,20 C-204,-120 -176,-250 -70,-290 C-20,-306 44,-306 96,-288 C176,-258 208,-140 192,20
          L176,-16 L164,-66 L140,-44 L126,-104 L96,-78 L74,-128 L44,-90 L16,-134 L-14,-94 L-42,-136 L-70,-96 L-96,-132 L-120,-82
          L-142,-112 L-160,-50 L-174,-10 Z`),
      };
    case 'fringe': // a medieval page cut: close to the skull, rounded uneven locks to the brows, ends flicking over the ears
      return {
        front: P(`M-198,34 C-210,-90 -190,-214 -112,-266 C-60,-296 44,-298 104,-274 C184,-240 214,-120 202,34 C196,40 188,30 184,18 C178,-20 172,-50 166,-60 Q162,-54 150,-70 Q146.0,-86.0 134,-122 Q132.0,-97.0 118,-100 Q113.0,-107.0 100,-134 Q98.0,-109.0 84,-112 Q80.0,-110.0 68,-128 Q66.0,-102.0 52,-104 Q48.0,-111.0 36,-138 Q34.0,-114.0 20,-118 Q15.0,-113.0 2,-128 Q0.0,-103.0 -14,-106 Q-18.0,-113.0 -30,-140 Q-33.0,-116.0 -48,-120 Q-52.0,-115.0 -64,-130 Q-67.0,-103.0 -82,-104 Q-86.0,-110.0 -98,-136 Q-100.0,-110.0 -114,-112 Q-118.0,-106.0 -130,-120 Q-132.0,-86.0 -146,-80 C-160,-56 -172,-20 -180,14 C-184,30 -192,40 -198,34 Z`),
      };
    case 'cap': // a snug gold-netted coif over short hair: it covers the crown down to the temples, the forehead stays bare
      return {
        front: P(`M-180,-6 C-190,-130 -150,-244 -40,-266 C64,-280 174,-236 186,-120 C190,-70 186,-30 180,-6
          C172,-58 152,-106 112,-124 C60,-138 -60,-138 -112,-124 C-152,-106 -172,-58 -180,-6 Z`),
      };
    case 'furhat': // a tall dark fur hat over wavy hair (drawn by drawFurHat; this path only marks the hat for the back view)
      return { front: P('M-196,-110 C-206,-220 -196,-320 -176,-380 C-80,-404 80,-404 176,-380 C196,-320 206,-220 196,-110 C100,-140 -100,-140 -196,-110 Z') };
    case 'mane': { // shoulder-length wavy-to-curly hair from a high receding hairline, curling over the shoulders
      const r = rand(T.seed * 67);
      return {
        back: furPath([[-200, -200], [0, -292], [200, -200], [242, -60], [258, 100], [270, 240], [252, 340], [190, 372], [132, 336], [122, 160], [0, 150],
          [-122, 160], [-132, 336], [-190, 372], [-252, 340], [-270, 240], [-258, 100], [-242, -60]], r, 18, 40),
        front: furPath([[-180, 30], [-198, -80], [-188, -180], [-132, -252], [-40, -280], [60, -278], [150, -242], [198, -162], [204, -60],
          [188, 30], [172, -40], [160, -120], [116, -196], [60, -184], [0, -178], [-60, -184], [-116, -196], [-160, -120], [-172, -40]], r, 14, 34),
      };
    }
    case 'biretta': // a cardinal's scarlet biretta over short wavy hair (drawn by drawBiretta)
      return { front: P('M-186,-118 C-194,-170 -182,-232 -150,-262 L150,-262 C182,-232 194,-170 186,-118 C100,-146 -100,-146 -186,-118 Z') };
    case 'tonsure': { // a friar's tonsure: a bald dome, curly hair round the sides, a small lock left at the front
      const r = rand(T.seed * 73);
      const side = (sd: number) => furPath(([[158, 40], [210, 22], [220, -60], [208, -140], [172, -192], [146, -164], [162, -100], [160, -20]] as [number, number][]).map(([x, y]) => [x * sd, y] as [number, number]), r, 14, 26);
      const f = new Path2D();
      f.addPath(side(-1)); f.addPath(side(1));
      f.addPath(P('M-22,-214 C-30,-236 -6,-246 4,-232 C14,-248 34,-234 24,-212 C12,-204 -10,-204 -22,-214 Z'));
      return { front: f };
    }
    case 'beret': // flat straight hair cut level at the ears, a high hairline; the flat velvet cap is drawn by drawBeret
      return {
        front: P(`M-184,30 C-196,-80 -182,-182 -122,-226 C-60,-252 60,-252 122,-226 C182,-182 196,-80 184,30 L172,30
          C174,-30 170,-90 160,-126 L-160,-126 C-170,-90 -174,-30 -172,30 Z`),
      };
    case 'camauro': // a pope's red velvet camauro over short dark hair (drawn by drawCamauro; this path marks the cap)
      return { front: P('M-198,-112 C-212,-214 -130,-284 0,-288 C130,-284 212,-214 198,-112 C110,-142 -110,-142 -198,-112 Z') };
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
        c.strokeStyle = grey ? mix('#b8b6bc', base, pass ? r() * 0.3 : 0.5) : mix(base, '#000000', 0.35 * (T.hairSoft ?? 1));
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
    g.addColorStop(1, `rgba(0,0,0,${0.35 * (T.hairSoft ?? 1)})`);
    c.fillStyle = g;
    c.fillRect(-400, -400, 800, 600);
  });
  band(c, p, -26, 0, mix(base, '#000000', 0.5 * (T.hairSoft ?? 1)), 1.5, 0.8);
  band(c, p, -9, 0, RIM, 2, 0.75);
  outline(c, p, 7);
  // a few inked strand lines
  if (T.hair === 'slick') {
    // the part, then dense comb lines straight back over the crown
    line(c, 'M-92,-150 C-96,-190 -90,-226 -70,-252', 5, INK, 0.85);
    for (const d of ['M-60,-160 C-62,-204 -50,-240 -24,-262', 'M-20,-168 C-16,-212 0,-246 30,-264', 'M24,-168 C32,-210 56,-240 90,-256',
      'M70,-160 C86,-196 112,-222 140,-232', 'M112,-140 C130,-170 150,-188 170,-192', 'M-120,-136 C-134,-170 -134,-196 -122,-216'])
      line(c, d, 3, INK, 0.6);
  }
  if (T.hair === 'fringe') {
    for (const d of ['M-20,-286 C-30,-220 -24,-160 -22,-104', 'M50,-282 C60,-220 62,-160 58,-104', 'M-90,-262 C-104,-200 -100,-150 -86,-120',
      'M118,-250 C134,-190 134,-140 118,-112', 'M-160,-190 C-172,-120 -172,-60 -164,-30', 'M168,-180 C180,-110 178,-50 170,0'])
      line(c, d, 3, INK, 0.5);
  }
  if (T.hair === 'shaggy') {
    for (const d of ['M-30,-280 C-40,-220 -44,-170 -42,-136', 'M40,-284 C50,-220 50,-160 44,-90', 'M-110,-250 C-120,-190 -118,-140 -96,-132',
      'M110,-262 C126,-200 128,-140 126,-104', 'M-160,-180 C-170,-120 -166,-80 -160,-50', 'M0,-296 C8,-240 14,-180 16,-134'])
      line(c, d, 3.5, INK, 0.6);
  }
  if (T.hair === 'mane') {
    for (const d of ['M-150,-200 C-200,-120 -170,-60 -196,10', 'M-110,-240 C-150,-180 -120,-150 -150,-110', 'M150,-220 C200,-140 176,-70 196,0',
      'M100,-250 C140,-200 120,-170 150,-130', 'M-20,-270 C-40,-240 -10,-220 -40,-196', 'M40,-266 C60,-236 30,-216 60,-192'])
      line(c, d, 3, mix(base, '#000000', 0.55), 0.6);
  }
  if (T.hair === 'long') {
    for (const d of ['M-60,-186 C-120,-160 -160,-80 -170,40', 'M-20,-200 C40,-170 100,-140 140,-80', 'M-186,-60 C-196,80 -192,200 -186,290',
      'M188,-40 C196,80 194,200 188,290', 'M-140,-220 C-80,-250 20,-260 100,-240'])
      line(c, d, 3, mix(base, '#000000', 0.5), 0.55);
  }
  if (T.hair === 'curls') {
    const r = rand(T.seed * 17);
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * (1.05 + r() * 0.9), rr = 170 + r() * 110, x = Math.cos(a) * rr * 0.95, y = Math.sin(a) * rr * 1.02 - 20;
      if (y > -150 && Math.abs(x) < 150) continue; // keep the curls off the forehead
      c.beginPath(); c.arc(x, y, 9 + r() * 8, r() * 6, r() * 6 + 4.2);
      c.strokeStyle = mix(base, '#000000', 0.45); c.globalAlpha = 0.55; c.lineWidth = 3; c.stroke();
    }
    c.globalAlpha = 1;
  }
  if (T.hair === 'pixie') {
    for (const d of ['M-120,-150 C-60,-170 40,-150 140,-110', 'M-80,-220 C-20,-200 60,-170 120,-150', 'M-160,-120 C-176,-80 -176,-40 -174,-20'])
      line(c, d, 3, INK, 0.5);
  }
  if (T.hair === 'swept') {
    for (const d of ['M-50,-170 C-58,-220 -50,-262 -16,-294', 'M40,-176 C52,-226 80,-262 120,-276', 'M-120,-156 C-140,-200 -128,-240 -96,-266', 'M110,-150 C130,-190 152,-216 166,-220', 'M-10,-176 C-8,-230 6,-270 30,-296'])
      line(c, d, 3.5, INK, 0.75);
  }
}

/** A gold-thread coif: short hair showing at the temples, a diamond net with beads at the crossings, a stitched hem. */
function drawCap(c: CanvasRenderingContext2D, T: Toon, p: Path2D) {
  for (const sd of [-1, 1]) {
    const tuft = P(`M${sd * 176},-30 C${sd * 186},-10 ${sd * 184},16 ${sd * 172},34 C${sd * 166},14 ${sd * 160},-8 ${sd * 150},-26 Z`);
    part(c, tuft, T.hairColor, { band: 0, ink: 4 });
  }
  const gold = '#c9a044';
  c.fillStyle = gold;
  c.fill(p);
  inside(c, p, () => {
    const g = c.createLinearGradient(-160, -280, 160, -60);
    g.addColorStop(0, '#f2d68a');
    g.addColorStop(0.45, gold);
    g.addColorStop(1, '#6e4e18');
    c.fillStyle = g;
    c.fillRect(-300, -320, 600, 360);
    c.strokeStyle = '#6a4a14';
    c.lineWidth = 3;
    c.globalAlpha = 0.8;
    for (let v = -600; v < 600; v += 44) {
      c.beginPath(); c.moveTo(v, -320); c.lineTo(v + 340, 20); c.stroke();
      c.beginPath(); c.moveTo(v, -320); c.lineTo(v - 340, 20); c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = '#ffe9a8';
    for (let x = -220; x < 220; x += 44) for (let y = -320; y < 20; y += 44) { c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fill(); }
  });
  band(c, p, -30, 0, 'rgba(60,30,0,0.45)', 2);
  band(c, p, -9, 0, RIM, 2, 0.6);
  outline(c, p, 7);
  // the hem: a darker stitched band along the lower edge
  line(c, 'M-176,-14 C-166,-62 -148,-100 -112,-116 C-60,-130 60,-130 112,-116 C148,-100 166,-62 176,-14', 9, '#7a5418');
  line(c, 'M-176,-14 C-166,-62 -148,-100 -112,-116 C-60,-130 60,-130 112,-116 C148,-100 166,-62 176,-14', 2, '#f0d080', 0.8);
}

/** wavy locks at the temples, then a tall tufted fur hat pulled low on the brow */
function drawFurHat(c: CanvasRenderingContext2D, T: Toon) {
  for (const sd of [-1, 1]) {
    const lock = P(`M${sd * 150},-150 C${sd * 200},-130 ${sd * 214},-80 ${sd * 200},-30 C${sd * 214},0 ${sd * 206},30 ${sd * 188},44
      C${sd * 184},20 ${sd * 176},4 ${sd * 168},-4 C${sd * 178},-40 ${sd * 170},-90 ${sd * 146},-120 Z`);
    drawHair(c, T, lock);
    line(c, `M${sd * 176},-120 C${sd * 196},-90 ${sd * 186},-60 ${sd * 194},-30 C${sd * 200},0 ${sd * 192},20 ${sd * 186},34`, 3, INK, 0.5);
  }
  const r = rand(T.seed * 61);
  const pts: [number, number][] = [[-198, -112], [-204, -220], [-200, -270], [-186, -320], [-70, -338], [70, -338], [186, -320], [200, -270], [204, -220], [198, -112], [100, -138], [0, -146], [-100, -138]];
  const hat = furPath(pts, r, 12, 24);
  furFill(c, hat, T.fur ?? '#2e2420', r, [-220, -350, 220, -100]);
  inside(c, hat, () => soft(c, -80, -260, 60, 90, '#ffffff', 0.1, 30));
}
/** short wavy hair at the temples, then the biretta: a soft square cap with three upright peaks and a tuft */
function drawBiretta(c: CanvasRenderingContext2D, T: Toon, p: Path2D) {
  for (const sd of [-1, 1]) {
    const tuft = P(`M${sd * 150},-140 C${sd * 196},-120 ${sd * 196},-80 ${sd * 186},-50 C${sd * 196},-30 ${sd * 190},0 ${sd * 176},20
      C${sd * 170},0 ${sd * 168},-20 ${sd * 160},-40 C${sd * 168},-70 ${sd * 160},-100 ${sd * 140},-120 Z`);
    drawHair(c, T, tuft);
  }
  const red = '#b3182c';
  part(c, p, red, { band: 26, rim: 8, ink: 7, hi: 0.2, top: -262, bottom: -118 });
  line(c, 'M-150,-210 C-60,-224 60,-224 150,-210', 3, '#000000', 0.3);
  // the three ridges: low, wide plates with rounded tops (not points), the middle one a little taller, a small pompom on it
  const fins = [
    P('M-152,-256 C-154,-292 -136,-306 -110,-306 C-84,-306 -64,-292 -60,-258 Z'),
    P('M152,-256 C154,-292 136,-306 110,-306 C84,-306 64,-292 60,-258 Z'),
    P('M-48,-258 C-50,-300 -30,-318 0,-318 C30,-318 50,-300 48,-258 Z'),
  ];
  fins.forEach((f, i) => part(c, f, mix(red, '#000000', i === 2 ? 0.04 : 0.14), { band: 12, ink: 6, hi: 0.15 }));
  c.fillStyle = mix(red, '#000000', 0.25); c.beginPath(); c.arc(0, -326, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); // the pompom
}

/** the hair, then a flat black velvet cap tipped a little to one side, with a small gold badge */
function drawBeret(c: CanvasRenderingContext2D, T: Toon, p: Path2D) {
  drawHair(c, T, p);
  const cap = P('M-206,-190 C-214,-236 -150,-280 0,-290 C150,-296 222,-256 214,-206 C150,-182 -140,-176 -206,-190 Z');
  part(c, cap, '#161418', { band: 22, rim: 8, ink: 7, hi: 0.22, top: -296, bottom: -176 });
  line(c, 'M-200,-200 C-130,-190 140,-194 208,-214', 3, '#000000', 0.6);
  c.fillStyle = '#d8b050'; c.beginPath(); c.arc(124, -232, 15, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  soft(c, 120, -236, 5, 5, '#fff4d0', 0.8, 2);
}
/** short dark hair at the temples, then the camauro: a soft round red velvet cap sitting low on the crown, a narrow
 *  white ermine rim with black tail-tips (Raphael's Leo X) */
function drawCamauro(c: CanvasRenderingContext2D, T: Toon, p: Path2D) {
  for (const sd of [-1, 1]) {
    const tuft = P(`M${sd * 156},-132 C${sd * 196},-112 ${sd * 198},-74 ${sd * 188},-44 C${sd * 182},-24 ${sd * 176},-10 ${sd * 168},0
      C${sd * 166},-30 ${sd * 160},-70 ${sd * 146},-110 Z`);
    drawHair(c, T, tuft);
  }
  const red = '#a8162a';
  part(c, p, red, { band: 30, rim: 8, ink: 7, hi: 0.24, top: -288, bottom: -112 });
  inside(c, p, () => soft(c, -70, -250, 70, 40, '#ffc8d0', 0.22, 24)); // velvet sheen
  line(c, 'M-40,-282 C-30,-236 -24,-186 -30,-140', 3, '#000000', 0.25); // a soft seam
  const rim = P('M-204,-104 C-206,-128 -200,-140 -194,-142 C-110,-170 110,-170 194,-142 C200,-140 206,-128 204,-104 C110,-132 -110,-132 -204,-104 Z');
  part(c, rim, '#f4f0ea', { band: 8, ink: 6 });
  c.fillStyle = INK;
  for (const x of [-150, -60, 34, 128]) { c.beginPath(); c.ellipse(x, -132 + Math.abs(x) * 0.04, 6, 11, 0, 0, Math.PI * 2); c.fill(); } // a few tail-tips, not a ruler
}
/** a point on the jaw outline, after jaw width, weight, face length and pear (same maths as headPath) */
function jawAt(T: Toon, x: number, y: number): [number, number] {
  const j = T.jaw ?? 1, h = 1 + (T.heavy ?? 0) * 0.08, L = T.long ?? 0, pr = T.pear ?? 0;
  const pf = 1 + pr * 0.13 * Math.max(-1, Math.min(1, (y - 30) / 110));
  return [x * j * h * (y >= 90 ? 1 - L * 0.1 : 1) * pf, y > 0 ? y * lowY(T) : y];
}
/** heavy rounded-square frames over both eyes: a faint lens tint with one reflection streak, thick rims inked on both
 *  edges, a keyhole bridge and the arms running back to the sides of the head (no glow: the streak is flat) */
function glasses(c: CanvasRenderingContext2D, T: Toon) {
  if (!T.glasses) return;
  const fw = 60, fh = 40, cy = 12, r = 26;
  const rr = (x: number, y: number, w: number, h: number, k: number) => {
    const p = new Path2D();
    p.moveTo(x + k, y); p.lineTo(x + w - k, y); p.quadraticCurveTo(x + w, y, x + w, y + k); p.lineTo(x + w, y + h - k);
    p.quadraticCurveTo(x + w, y + h, x + w - k, y + h); p.lineTo(x + k, y + h); p.quadraticCurveTo(x, y + h, x, y + h - k);
    p.lineTo(x, y + k); p.quadraticCurveTo(x, y, x + k, y); p.closePath();
    return p;
  };
  const fc = T.glasses, hw = 170 * (T.jaw ?? 1) * (1 + (T.heavy ?? 0) * 0.08);
  for (const s of [-1, 1]) {
    const cx = 72 * s;
    // the arm, from the outer rim back to the side of the head
    line(c, `M${cx + s * fw},${cy - fh * 0.55} L${s * hw},${cy - fh * 0.7}`, 11, INK);
    line(c, `M${cx + s * fw},${cy - fh * 0.55} L${s * hw},${cy - fh * 0.7}`, 6, fc);
    const lens = rr(cx - fw, cy - fh, fw * 2, fh * 2, r);
    inside(c, lens, () => {
      c.fillStyle = 'rgba(190,215,235,0.14)'; c.fillRect(cx - fw, cy - fh, fw * 2, fh * 2);
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.beginPath(); c.moveTo(cx - fw * 0.1, cy - fh); c.lineTo(cx + fw * 0.22, cy - fh); c.lineTo(cx - fw * 0.42, cy + fh); c.lineTo(cx - fw * 0.74, cy + fh); c.closePath(); c.fill();
    });
    c.strokeStyle = INK; c.lineWidth = 15; c.stroke(lens);
    c.strokeStyle = fc; c.lineWidth = 9; c.stroke(lens);
    c.strokeStyle = mix(fc, '#ffffff', 0.35); c.lineWidth = 3; // a thin shine along the top of the rim
    c.beginPath(); c.moveTo(cx - fw + r, cy - fh); c.lineTo(cx + fw - r, cy - fh); c.stroke();
  }
  // keyhole bridge over the nose
  line(c, `M-${72 - fw},${cy - 14} C-4,${cy - 30} 4,${cy - 30} ${72 - fw},${cy - 14}`, 16, INK);
  line(c, `M-${72 - fw},${cy - 14} C-4,${cy - 30} 4,${cy - 30} ${72 - fw},${cy - 14}`, 9, fc);
}
/** a neat full beard along the jaw and round the chin, joined to a moustache, with the mouth left clear */
function beard(c: CanvasRenderingContext2D, T: Toon) {
  if (!T.beard) return;
  const d = 4 + T.beard * 8, my = mouthY(T), mw = 40 * (T.mouthW ?? 1);
  const out: [number, number][] = [[178, 30], [176, 96], [166, 140], [150, 180], [116, 214], [76, 234], [36, 240]]
    .map(([x, y]) => { const [a, b] = jawAt(T, x, y); return [a + Math.sign(a) * d * 0.5, b + d * 0.6 * (y / 240)]; });
  const pts: [number, number][] = [...out, ...out.slice().reverse().map(([x, y]) => [-x, y] as [number, number]),
    jawAt(T, -150, 40), jawAt(T, -118, 120), [-mw - 22, my - 10], [-mw + 6, my - 24], [-14, my - 30], [14, my - 30], [mw - 6, my - 24], [mw + 22, my - 10],
    jawAt(T, 118, 120), jawAt(T, 150, 40)];
  const r = rand(T.seed * 79);
  const b = furPath(pts, r, 5, 14);
  b.ellipse(0, my + 8, mw + 10, 20, 0, 0, Math.PI * 2); // the mouth stays clear
  const col = mix(T.hairColor, '#000000', 0.1);
  c.save();
  c.fillStyle = col;
  c.fill(b, 'evenodd');
  c.clip(b, 'evenodd');
  for (let i = 0; i < 500; i++) {
    const x = (r() - 0.5) * 420, y = 20 + r() * 300;
    c.strokeStyle = r() < 0.5 ? mix(col, '#ffffff', 0.25) : mix(col, '#000000', 0.4);
    c.globalAlpha = 0.4; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y + 10 + r() * 8); c.stroke();
  }
  c.globalAlpha = 1;
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke(b);
}

/** beads of sweat: clear drops with an ink edge and a highlight */
function sweat(c: CanvasRenderingContext2D, T: Toon) {
  const sw = T.sweat ?? 0;
  if (!sw) return;
  const drops: [number, number, number][] = [[-96, -100, 1], [64, -92, 0.8], [150, -40, 1.1], [-152, 4, 0.9], [-30, -116, 0.7], [118, 40, 0.8]];
  for (const [x, y, k] of drops.slice(0, Math.round(2 + sw * 4))) {
    c.save(); c.translate(x, y); c.scale(k, k);
    const d = P('M0,-14 C8,-2 9,8 0,11 C-9,8 -8,-2 0,-14 Z');
    c.fillStyle = 'rgba(225,240,255,0.75)'; c.fill(d);
    c.strokeStyle = INK; c.lineWidth = 2.5; c.globalAlpha = 0.8; c.stroke(d); c.globalAlpha = 1;
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-3, 2, 2, 4, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
}

/** a closed shape whose edges are soft rounded fur tufts, from a polygon */
export function furPath(pts: [number, number][], r: () => number, amp = 12, step = 26) {
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round(len / step));
    const nx = (by - ay) / len, ny = -(bx - ax) / len;
    for (let k = 1; k <= n; k++) {
      const t0 = (k - 0.5) / n, t1 = k / n, a = amp * (0.5 + r());
      p.quadraticCurveTo(ax + (bx - ax) * t0 + nx * a, ay + (by - ay) * t0 + ny * a, ax + (bx - ax) * t1, ay + (by - ay) * t1);
    }
  }
  p.closePath();
  return p;
}
/** fill a fur shape: base colour, short soft hairs in two tones, shade, ink */
export function furFill(c: CanvasRenderingContext2D, p: Path2D, col: string, r: () => number, box: [number, number, number, number]) {
  c.fillStyle = col;
  c.fill(p);
  inside(c, p, () => {
    const [x0, y0, x1, y1] = box;
    for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 260; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 12 + r() * 16;
      c.strokeStyle = r() < 0.5 ? mix(col, '#f0d0a0', 0.3) : mix(col, '#000000', 0.35);
      c.globalAlpha = 0.35 + r() * 0.35;
      c.lineWidth = 2.5 + r() * 2.5;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - 0.5) * 8, y + l * 0.5, x + (r() - 0.5) * 10, y + l); c.stroke();
    }
    c.globalAlpha = 1;
  });
  band(c, p, -34, 0, 'rgba(30,10,0,0.4)', 2);
  outline(c, p, 5);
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

/** eyebrow shapes: half-thickness at the inner end, how high the middle arches, where the tail ends and how thick it stays */
const BROW_KIND = {
  straight: { t: 9, arch: 2, end: 118, tail: 5 },
  arched: { t: 6, arch: 22, end: 110, tail: 1 },
  bushy: { t: 14, arch: 8, end: 124, tail: 8 },
  thin: { t: 4, arch: 12, end: 112, tail: 1 },
  tapered: { t: 12, arch: 10, end: 116, tail: 0 },
};
function brow(c: CanvasRenderingContext2D, b: Brow, side: 1 | -1, col: string, kind?: keyof typeof BROW_KIND) {
  c.save();
  c.scale(side, 1);
  const ix = 26 + b.knit;
  c.fillStyle = col;
  c.beginPath();
  const mid = (b.inner + b.outer) / 2;
  if (!kind) {
    c.moveTo(ix, b.inner + 8);
    c.quadraticCurveTo(70, mid - 10, 116, b.outer + 2);
    c.quadraticCurveTo(72, mid - 22, ix, b.inner - 9);
  } else {
    const k = BROW_KIND[kind];
    c.moveTo(ix, b.inner + k.t);
    c.quadraticCurveTo(70, mid - k.arch + k.t * 0.3, k.end, b.outer + k.tail);
    c.lineTo(k.end, b.outer - k.tail);
    c.quadraticCurveTo(72, mid - k.arch - k.t * 1.3, ix, b.inner - k.t);
  }
  c.closePath();
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.stroke();
  if (kind === 'bushy') {
    // stray hairs breaking the edge
    const r = rand(7);
    for (let i = 0; i < 22; i++) {
      const x = ix + 6 + r() * 90, y = b.inner + (b.outer - b.inner) * ((x - ix) / 90) - 4 + (r() - 0.5) * 18;
      line(c, `M${x},${y + 8} l${6 + r() * 6},${-10 - r() * 6}`, 3, col, 0.9);
    }
  }
  c.restore();
}

/** eye openings in the eye's own space (+x = the outer corner) */
const EYE_KIND = {
  round: { ix: -32, iy: 2, ox: 34, oy: 0, top: 1.35, bot: 1.05, peak: 0 }, // wide open, white showing all round: intense
  narrow: { ix: -42, iy: 2, ox: 46, oy: -2, top: 0.62, bot: 0.5, peak: 0 }, // a long slit: shrewd, cold
  droopy: { ix: -38, iy: -2, ox: 40, oy: 8, top: 1, bot: 0.6, peak: -10 }, // outer corners sagging: tired, sorry for himself
  upturned: { ix: -36, iy: 4, ox: 44, oy: -12, top: 0.9, bot: 0.75, peak: 8 }, // outer corners lifted: sly, catlike
};
function eye(c: CanvasRenderingContext2D, T: Toon, e: Expr, side: 1 | -1) {
  c.save();
  c.translate(68 * side, 0);
  c.scale(side, 1);
  const dp = T.deep ?? 0;
  const h = (T.monolid ? 15 : 19) * (EYE_H[e] ?? 1) * (1 + (T.young ?? 0) * 0.45) * (1 - dp * 0.15);
  const ys = (1 + (T.young ?? 0) * 0.3) * (1 + (T.bigEye ?? 0) * 0.22);
  c.scale(ys, ys);
  const lid = mix(T.skin, '#5a2020', 0.35);
  // socket shadow
  soft(c, 0, -8, 46 + dp * 8, 26 + dp * 10, lid, 0.45 + dp * 0.3, 8);
  if (dp) soft(c, 0, -h - 16, 50, 10, mix(T.skin, '#4a1a20', 0.5), dp * 0.55, 6); // the brow ridge's shadow over a deep-set eye
  if (e === 'blink' || (e === 'wink' && side === 1)) {
    line(c, 'M-34,2 C-14,12 14,12 34,0', 5);
  } else {
    // eye shapes: inner and outer corner, how high the upper lid opens, how low the lower lid sits, where the lid peaks
    const K = T.eyeKind ? EYE_KIND[T.eyeKind] : undefined;
    const shape = K
      ? P(`M${K.ix},${K.iy} C${-22 + K.peak},${-h * K.top} ${20 + K.peak},${-h * K.top - 2} ${K.ox},${K.oy} C22,${h * K.bot + K.oy * 0.5} -20,${h * K.bot + K.iy * 0.5} ${K.ix},${K.iy} Z`)
      : P(`M-38,2 C-22,${-h} 20,${-h - 2} 40,-2 C22,${h * 0.7} -20,${h * 0.7} -38,2 Z`);
    c.fillStyle = '#f4ece4';
    c.fill(shape);
    inside(c, shape, () => {
      const look = e === 'sideeye' ? side * 14 : side * -2 + side * (T.gaze ?? 0) * 12; // side-eye: both pupils slide the same way
      const py = e === 'eyeroll' ? -11 : 0; // eye-roll: pupils up under the lid
      c.translate(0, py);
      c.fillStyle = T.eyeColor ?? '#3a2418';
      c.beginPath();
      c.arc(2 + look, -1, 14, 0, Math.PI * 2);
      c.fill();
      if (T.eyeColor) { c.strokeStyle = mix(T.eyeColor, '#000000', 0.55); c.lineWidth = 3; c.stroke(); } // a dark ring round a light iris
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
      if (T.lid) {
        // a heavy upper lid: skin drooping over the top of the iris
        c.translate(0, -py);
        c.fillStyle = mix(T.skin, '#8a3a30', 0.18);
        c.fillRect(-50, -h - 10, 100, 10 + h * 1.1 * T.lid);
      }
    });
    if (T.lid) line(c, `M-38,${-h + h * 1.1 * T.lid} C-14,${-h + h * 1.1 * T.lid + 5} 16,${-h + h * 1.1 * T.lid + 3} 40,${-h + h * 1.1 * T.lid - 3}`, 4, INK, 0.9);
    // upper lid: the heavy line; lower lid: a thin partial one
    if (K) {
      const H = h * K.top;
      line(c, `M${K.ix - 4},${K.iy + 3} C${-24 + K.peak},${-H - 3} ${20 + K.peak},${-H - 5} ${K.ox + 6},${K.oy - 1}`, 7);
      line(c, `M-20,${h * K.bot * 0.9} C-4,${h * K.bot * 1.12} 16,${h * K.bot * 0.86 + K.oy * 0.4} ${K.ox - 10},${K.oy + h * 0.2}`, 2.5, INK, 0.7);
      if (!T.monolid) line(c, `M-26,${-H - 8} C-6,${-H - 16} ${18 + K.peak},${-H - 14} ${K.ox - 8},${K.oy - H * 0.3 - 6}`, 2.5, INK, 0.6);
    } else {
      line(c, `M-42,5 C-24,${-h - 3} 20,${-h - 5} 46,-3`, 7);
      line(c, `M-20,${h * 0.62} C-4,${h * 0.8} 16,${h * 0.6} 30,${h * 0.15}`, 2.5, INK, 0.7);
      if (!T.monolid) line(c, `M-26,${-h - 8} C-6,${-h - 16} 18,${-h - 14} 32,${-h - 6}`, 2.5, INK, 0.6);
    }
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
  switch (T.noseKind) {
    case 'hook': // aquiline: a bump high on the bridge, the tip hooking down past the nostrils
      line(c, 'M8,-4 C22,14 30,30 30,50 C32,70 42,90 32,104 C24,112 12,108 8,100', 3.5);
      line(c, 'M-22,92 C-30,96 -28,104 -18,104', 3.5);
      line(c, 'M24,104 C30,104 30,98 26,94', 3, INK, 0.8);
      return;
    case 'straight': // long and narrow, a clean straight bridge, small nostrils
      line(c, 'M10,-4 L24,84 C26,96 16,102 6,100', 3.5);
      line(c, 'M-18,92 C-26,96 -24,104 -14,104', 3);
      line(c, 'M20,96 C26,100 24,104 16,104', 3);
      return;
    case 'bulb': // a short bridge into a big round fleshy tip with flared wings
      line(c, 'M12,10 C16,36 20,52 24,64', 3.5);
      line(c, 'M-24,80 C-32,60 26,52 30,76 C34,100 -26,108 -24,80', 3.5);
      line(c, 'M-34,84 C-46,92 -42,106 -28,104', 3.5);
      line(c, 'M34,88 C46,96 40,108 28,106', 3.5);
      return;
    case 'button': // small and upturned, the nostrils showing
      line(c, 'M10,30 C14,52 20,66 22,76 C24,86 14,90 6,88', 3.5);
      c.fillStyle = mix(T.skin, '#3a1010', 0.6);
      c.beginPath(); c.ellipse(-12, 92, 6, 3.5, 0.3, 0, Math.PI * 2); c.ellipse(14, 92, 6, 3.5, -0.3, 0, Math.PI * 2); c.fill();
      return;
    case 'wide': // broad and flat: a short bridge, big wings far apart
      line(c, 'M14,20 C18,46 24,64 26,80', 3.5);
      line(c, 'M-36,82 C-52,88 -50,106 -30,104', 4);
      line(c, 'M36,84 C52,90 48,108 30,106', 4);
      line(c, 'M-20,104 C-8,108 8,108 20,104', 3, INK, 0.75);
      return;
  }
  line(c, 'M14,8 C20,40 30,62 34,82 C36,92 28,98 20,96', 3.5);
  line(c, 'M-26,86 C-36,92 -34,102 -22,102', 3.5);
  line(c, 'M26,90 C36,96 32,104 22,103', 3.5);
  line(c, 'M-14,100 C-6,104 6,104 14,100', 3, INK, 0.75);
}

/** the full mouth's shape per expression: half-width, corner lift (negative = up) left and right, where the lip seam's
 *  middle sits, how far the lips part, which teeth show, the tongue, smile creases (0-1, or 'r' for the right side only) */
interface MouthShape { w: number; cl: number; cr: number; s: number; open: number; teeth?: 'up' | 'clench'; tongue?: boolean; crease?: number; side?: 1; pucker?: boolean }
const MOUTH_SHAPE: Partial<Record<Expr, MouthShape>> = {
  neutral: { w: 34, cl: 1, cr: 1, s: 1, open: 0 },
  smile: { w: 46, cl: -15, cr: -15, s: 8, open: 0, crease: 1 },
  wink: { w: 46, cl: -15, cr: -15, s: 8, open: 0, crease: 1 },
  grin: { w: 52, cl: -16, cr: -16, s: 9, open: 28, teeth: 'up', tongue: true, crease: 1 },
  smug: { w: 42, cl: 3, cr: -17, s: 2, open: 0, crease: 1, side: 1 },
  stern: { w: 33, cl: 5, cr: 5, s: -1, open: 0 },
  glare: { w: 31, cl: 7, cr: 7, s: -2, open: 0 },
  sad: { w: 34, cl: 15, cr: 15, s: -5, open: 0 },
  worried: { w: 34, cl: 7, cr: 9, s: -2, open: 5, teeth: 'up' },
  shock: { w: 27, cl: 3, cr: 3, s: 2, open: 36, teeth: 'up', tongue: true },
  talk: { w: 31, cl: 0, cr: 0, s: 2, open: 14, teeth: 'up', tongue: true },
  gape: { w: 24, cl: 2, cr: 2, s: 2, open: 30, tongue: true },
  jawdrop: { w: 27, cl: 4, cr: 4, s: 2, open: 58, teeth: 'up', tongue: true },
  grimace: { w: 46, cl: 3, cr: 3, s: 0, open: 17, teeth: 'clench' },
  sneer: { w: 38, cl: 5, cr: -11, s: 0, open: 7, teeth: 'up' },
  pout: { w: 22, cl: 5, cr: 5, s: 0, open: 0, pucker: true },
  deadpan: { w: 32, cl: 1, cr: 1, s: 0, open: 0 },
  raised: { w: 34, cl: 2, cr: -6, s: 1, open: 0 },
  sideeye: { w: 34, cl: 2, cr: -6, s: 1, open: 0 },
  eyeroll: { w: 34, cl: 2, cr: -6, s: 1, open: 0 },
};
/** drawn lips instead of a line: the opening (dark, teeth, tongue), a darker upper lip with a cupid's bow, a fuller lit
 *  lower lip with a highlight, the seam inked hard, soft creases at the corners and the lip's shadow on the chin */
function fullMouth(c: CanvasRenderingContext2D, T: Toon, e: Expr, y: number) {
  const M = MOUTH_SHAPE[e] ?? MOUTH_SHAPE.neutral!;
  const thin = T.lips ?? 0;
  const w = M.w * (T.mouthKind === 'wide' ? 1.18 : 1) * (M.pucker ? 1 : 1);
  const down = T.mouthKind === 'down' ? 4 : 0;
  const L: [number, number] = [-w, y + M.cl + down], R: [number, number] = [w, y + M.cr + down];
  const sm = y + M.s, op = M.open;
  const iu = sm - op * 0.3, il = sm + op * 0.7; // inner upper / lower lip line at the middle
  const ut = 10 * (1 - thin * 0.5) * (T.mouthKind === 'bow' ? 1.35 : 1) * (M.pucker ? 1.5 : 1) * (M.crease ? 0.8 : 1);
  const lt = 14 * (1 - thin * 0.45) * (T.mouthKind === 'heavy' ? 1.5 : 1) * (M.pucker ? 1.6 : 1);
  const lipC = mix(T.skin, '#a8403e', 0.42);
  const upC = mix(lipC, '#4a1018', 0.22), loC = mix(lipC, '#ffffff', 0.06);
  const k = 0.55; // control-point reach
  const innerUp = `M${L[0]},${L[1]} C${-w * k},${iu} ${w * k},${iu} ${R[0]},${R[1]}`;
  const innerLo = `C${w * k},${il} ${-w * k},${il} ${L[0]},${L[1]}`;
  // the chin's shade under the lower lip, and the philtrum's soft groove above
  soft(c, 4, il + lt + 10, w * 0.7, 7, mix(T.skin, '#5a1a18', 0.5), 0.45, 5);
  soft(c, 0, iu - ut - 18, 9, 12, mix(T.skin, '#5a1a18', 0.4), 0.22, 4);
  if (op > 0) {
    const hole = P(`${innerUp} ${innerLo} Z`);
    c.fillStyle = '#3a1216';
    c.fill(hole);
    inside(c, hole, () => {
      if (M.tongue) { c.fillStyle = '#b24852'; c.beginPath(); c.ellipse(4, il + 2, w * 0.62, op * 0.42, 0, 0, Math.PI * 2); c.fill(); soft(c, -4, il - op * 0.12, w * 0.25, 4, '#e88a90', 0.5, 3); }
      c.fillStyle = '#f2eae0';
      if (M.teeth === 'clench') {
        c.fillRect(-w, iu - 10, w * 2, il - iu + 20);
        line(c, `M${-w},${sm + 1} C${-w * 0.4},${sm + 3} ${w * 0.4},${sm + 3} ${w},${sm + 1}`, 2.5, '#5a4a48', 0.8);
        for (let i = -3; i <= 3; i++) line(c, `M${i * 12},${iu - 6} L${i * 12 + 1},${il + 6}`, 1.6, '#9a8c88', 0.7);
      } else if (M.teeth === 'up') {
        const th = Math.min(op * 0.42, 13);
        c.fill(P(`M${-w},${iu - 20} L${w},${iu - 20} L${w},${iu + th - 3} C${w * 0.4},${iu + th + 2} ${-w * 0.4},${iu + th + 2} ${-w},${iu + th - 3} Z`));
        for (let i = -2; i <= 2; i++) line(c, `M${i * 13},${iu} L${i * 13},${iu + th}`, 1.4, '#b8aca6', 0.6);
        soft(c, 0, iu + 2, w * 0.8, 3, '#7a5a58', 0.35, 2); // the upper lip's shadow on the teeth
      }
    });
  }
  // upper lip: corners up to two bow peaks, a dip in the middle, back along the inner line
  const bp = ut, top = iu - ut;
  const upper = P(`M${L[0]},${L[1]} C${-w * 0.7},${L[1] - bp * 0.4} ${-w * 0.35},${top - 2} -10,${top} C-5,${top - 1} -3,${top + 3} 0,${top + 3} C3,${top + 3} 5,${top - 1} 10,${top} C${w * 0.35},${top - 2} ${w * 0.7},${R[1] - bp * 0.4} ${R[0]},${R[1]} C${w * k},${iu} ${-w * k},${iu} ${L[0]},${L[1]} Z`);
  c.fillStyle = upC; c.fill(upper);
  // lower lip: from the inner line, down round a full curve
  const bot = il + lt;
  const lower = P(`M${L[0]},${L[1]} C${-w * k},${il} ${w * k},${il} ${R[0]},${R[1]} C${w * 0.75},${R[1] + lt * 0.7} ${w * 0.45},${bot} 0,${bot} C${-w * 0.45},${bot} ${-w * 0.75},${L[1] + lt * 0.7} ${L[0]},${L[1]} Z`);
  c.fillStyle = loC; c.fill(lower);
  inside(c, lower, () => { soft(c, -w * 0.18, il + lt * 0.45, w * 0.3, lt * 0.22, '#fff2ea', 0.55, 3); soft(c, 0, il + 2, w, 4, '#5a1018', 0.3, 3); });
  // light ink on the outer lip edges, a hard seam where the lips meet
  c.save(); c.strokeStyle = INK; c.globalAlpha = 0.4; c.lineWidth = 2.2; c.stroke(upper); c.stroke(lower); c.restore();
  if (op > 0) line(c, `${innerUp} ${innerLo}`, 3.5);
  else line(c, innerUp, 4.2);
  // creases: short curved commas just outside the lifted corners (one side only for a smirk)
  const cz = M.crease ?? 0;
  for (const sd of [-1, 1] as const) {
    if (!cz || (M.side && sd !== M.side)) continue;
    const [cx, cy] = sd < 0 ? L : R;
    line(c, `M${cx + sd * 4},${cy - 12} C${cx + sd * 12},${cy - 4} ${cx + sd * 12},${cy + 6} ${cx + sd * 6},${cy + 12}`, 3, mix(T.skin, '#4a1a10', 0.6), 0.75 * cz);
  }
  if (!cz && M.cl > 6) for (const [cx, cy] of [L, R]) line(c, `M${cx},${cy} l${Math.sign(cx) * 4},10`, 2.5, mix(T.skin, '#4a1a10', 0.6), 0.6); // sagging corners
}

function mouth(c: CanvasRenderingContext2D, T: Toon, e: Expr) {
  const y = 158;
  if (T.mouthStyle === 'full' && T.mouthKind !== 'jut') {
    if (T.age > 0.3) {
      line(c, `M-36,96 C-52,118 -58,140 -54,${y + 8}`, 3, mix(T.skin, '#4a1a10', 0.55), T.age * 0.8);
      line(c, `M36,96 C52,118 58,140 54,${y + 8}`, 3, mix(T.skin, '#4a1a10', 0.55), T.age * 0.8);
    }
    c.save(); c.translate(0, y); c.scale(1.2, 1.2); c.translate(0, -y); // a touch bigger than life, so it reads on a phone
    fullMouth(c, T, e, y);
    c.restore();
    return;
  }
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
    c.translate(0, y);
    c.scale(1 - (T.lips ?? 0) * 0.12, 1 - (T.lips ?? 0) * 0.75);
    c.translate(0, -y);
    c.fillStyle = lip;
    c.fill(P(`M-34,${y} C-18,${y - 9} -6,${y - 5} 0,${y - 7} C6,${y - 5} 18,${y - 9} 34,${y} Z`));
    c.fill(P(`M-28,${y + 3} C-14,${y + 17} 14,${y + 17} 28,${y + 3} Z`));
    c.restore();
    soft(c, -8, y + 9, 10, 3, '#fff0e4', 0.4, 2);
    line(c, `M-10,${y + 26} C-4,${y + 28} 6,${y + 28} 12,${y + 26}`, 2.5, INK, 0.5);
    switch (T.mouthKind) {
      case 'bow': // a sharp cupid's bow on a full upper lip
        line(c, `M-30,${y - 2} C-18,${y - 12} -8,${y - 14} 0,${y - 8} C8,${y - 14} 18,${y - 12} 30,${y - 2}`, 2.5, INK, 0.7);
        c.save(); c.globalAlpha = 0.45; c.fillStyle = lip;
        c.fill(P(`M-30,${y} C-18,${y - 12} -8,${y - 14} 0,${y - 8} C8,${y - 14} 18,${y - 12} 30,${y} Z`)); c.restore();
        break;
      case 'heavy': // a thick, drooping lower lip
        c.save(); c.globalAlpha = 0.6; c.fillStyle = lip;
        c.fill(P(`M-30,${y + 2} C-20,${y + 26} 20,${y + 26} 30,${y + 2} Z`)); c.restore();
        line(c, `M-24,${y + 18} C-10,${y + 26} 10,${y + 26} 24,${y + 18}`, 2.5, INK, 0.6);
        soft(c, -4, y + 14, 12, 4, '#fff0e4', 0.45, 2);
        break;
      case 'down': // corners pulled down into short creases: a hard, set mouth
        line(c, `M-40,${y + 2} C-44,${y + 8} -46,${y + 14} -44,${y + 20}`, 3, INK, 0.75);
        line(c, `M40,${y + 2} C44,${y + 8} 46,${y + 14} 44,${y + 20}`, 3, INK, 0.75);
        break;
      case 'jut': { // the Habsburg jaw: the lips never quite meet, the lower teeth show, a heavy lower lip pushed forward
        c.fillStyle = '#3a1418'; c.beginPath(); c.ellipse(0, y + 3, 26, 5, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#efe6dc'; c.fillRect(-16, y + 2, 32, 4);
        const ll = P(`M-34,${y + 6} C-24,${y + 34} 24,${y + 34} 34,${y + 6} C14,${y + 10} -14,${y + 10} -34,${y + 6} Z`);
        part(c, ll, mix(T.skin, '#a03a3a', 0.45), { band: 6, ink: 3 });
        soft(c, -6, y + 16, 12, 4, '#fff0e4', 0.5, 2);
        soft(c, 0, y + 40, 30, 6, mix(T.skin, '#4a1a20', 0.5), 0.4, 4); // the shadow the lip throws on the chin
        break;
      }
      case 'wide': // a long thin line reaching toward the cheeks
        line(c, `M-40,${y + 2} C-48,${y} -54,${y - 2} -58,${y - 4}`, 3.5);
        line(c, `M40,${y + 2} C48,${y} 54,${y - 2} 58,${y - 4}`, 3.5);
        break;
    }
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
    if (T.hair === 'mane') inside(c, hb, () => {
      // long wavy strands falling to the shoulders, light and dark
      const r = rand(T.seed * 71);
      for (let i = 0; i < 60; i++) {
        const x = (r() < 0.5 ? -1 : 1) * (130 + r() * 140), y = -200 + r() * 120, w = 10 + r() * 10;
        c.strokeStyle = r() < 0.5 ? mix(T.hairColor, '#ffffff', 0.3) : mix(T.hairColor, '#000000', 0.45);
        c.globalAlpha = 0.3 + r() * 0.3; c.lineWidth = 3 + r() * 4;
        c.beginPath(); c.moveTo(x, y);
        c.bezierCurveTo(x + w, y + 120, x - w, y + 240, x + w * 0.5 + Math.sign(x) * 10, y + 380); c.stroke();
      }
      c.globalAlpha = 1;
    });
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
    const bl = T.blush ?? 1;
    if (bl) {
      soft(c, -80, 70, 40, 28, '#f08a78', 0.18 * bl, 14); // cheek warmth
      soft(c, 80, 70, 40, 28, '#f08a78', 0.12 * bl, 14);
    }
    const ck = T.cheek ?? 0;
    if (ck) {
      // high cheekbones: a lit ridge across the top, a hollow under it running down toward the jaw
      for (const sd of [-1, 1]) {
        soft(c, sd * 112, 34, 34, 14, '#fff3e6', 0.22 * ck, 8);
        soft(c, sd * 118, 112 * lowY(T), 30, 46, mix(T.skin, '#5a1a20', 0.5), 0.32 * ck, 14);
      }
    }
    soft(c, 0, 230 * lowY(T), 150, 40, mix(T.skin, '#4a1a20', 0.5), 0.35, 16); // under the jaw
  });
  band(c, head, -62, 0, mix(T.skin, '#6a2028', 0.42), 3, 0.9); // the cel band on the far side
  inside(c, head, () => {
    c.fillStyle = mix(T.skin, '#6a2028', 0.42);
    c.globalAlpha = 0.9;
    c.save(); c.scale((T.jaw ?? 1) * (1 + (T.heavy ?? 0) * 0.08), 1); // follows the face's width, so it stays at the far edge on a broad face
    c.fill(P('M110,40 C130,70 128,120 112,150 C140,130 160,90 170,40 Z')); // under the far cheekbone
    c.restore();
    c.globalAlpha = 1;
  });
  if (T.age > 0.4) for (let i = 0; i < 3; i++) line(c, `M${-60 + i * 6},${-92 - i * 14} C-20,${-100 - i * 14} 20,${-100 - i * 14} ${60 - i * 6},${-92 - i * 14}`, 2.5, mix(T.skin, '#4a1a10', 0.5), (e === 'worried' || e === 'shock' ? 0.75 : 0.3) * T.age);
  stubble(c, T, head);
  const b = BROWS[e];
  eye(c, T, e, -1);
  eye(c, T, e, 1);
  brow(c, b, -1, T.browColor ?? (T.hair === 'balding' ? T.hairColor : mix(T.hairColor, '#000000', 0.25)), T.brows);
  brow(c, e === 'raised' ? { inner: -70, outer: -74, knit: 0 } : b, 1, T.browColor ?? (T.hair === 'balding' ? T.hairColor : mix(T.hairColor, '#000000', 0.25)), T.brows);
  if (b.knit > 4) line(c, 'M-12,-40 L-8,-22 M12,-40 L8,-22', 2.5, mix(T.skin, '#4a1a10', 0.6), 0.7);
  const yg = T.young ?? 0;
  c.save();
  c.translate(0, 70);
  c.scale(1 - yg * 0.4, 1 - yg * 0.45);
  c.translate(0, -70);
  c.translate(0, -6); // a longer face or nose stretches the nose down from the bridge
  c.scale(1 + (T.nose ?? 0) * 0.1 + (T.bulb ?? 0) * 0.22, noseScale(T));
  c.translate(0, 6);
  nose(c, T);
  if (T.bulb) soft(c, -6, 84, 18 * T.bulb, 14 * T.bulb, '#fff0e4', 0.35, 6); // the shine on a fleshy tip
  c.restore();
  glasses(c, T);
  if (T.cheek) line(c, `M-150,60 C-136,${100 * lowY(T)} -126,${130 * lowY(T)} -122,${160 * lowY(T)}`, 2.5, mix(T.skin, '#4a1a10', 0.5), 0.35 * T.cheek);
  c.save();
  c.translate(0, mouthY(T) - yg * 30);
  c.scale((1 - yg * 0.3) * (T.mouthW ?? 1), 1 - yg * 0.3);
  c.translate(0, -158);
  mouth(c, T, e);
  c.restore();
  band(c, head, -9, 0, RIM, 2.5, 0.85); // rim light on the far edge
  outline(c, head, 7);
  if (T.jowls) {
    // a double chin: a soft fold of flesh hanging just below the jaw
    const w = 120 * (T.jaw ?? 1) * (1 + (T.heavy ?? 0) * 0.08), yb = 236 * lowY(T), jw = T.jowls;
    const fold = P(`M${-w},${yb - 30} C${-w * 0.7},${yb + 60 * jw} ${w * 0.7},${yb + 60 * jw} ${w},${yb - 30} C${w * 0.6},${yb + 4} ${-w * 0.6},${yb + 4} ${-w},${yb - 30} Z`);
    part(c, fold, mix(T.skin, '#6a2a2a', 0.1), { band: 18, ink: 5 });
  }
  const hp = hairPaths(T);
  beard(c, T);
  if (T.hair === 'furhat') drawFurHat(c, T);
  else if (hp.front) (T.hair === 'cap' ? drawCap : T.hair === 'biretta' ? drawBiretta : T.hair === 'beret' ? drawBeret : T.hair === 'camauro' ? drawCamauro : drawHair)(c, T, hp.front);
  sweat(c, T);
}

function drawBody(c: CanvasRenderingContext2D, T: Toon, rig = false) {
  const cx = HX;
  const k = 1 + (T.heavy ?? 0) * 0.12;
  if (T.top === 'habit' || T.top === 'dominican') {
    // the hood lying down behind the neck: a soft mound of cloth rising behind the collar line
    const hood = P(`M${cx - 250},${HY + 330} C${cx - 250},${HY + 230} ${cx - 190},${HY + 150} ${cx},${HY + 140} C${cx + 190},${HY + 150} ${cx + 250},${HY + 230} ${cx + 250},${HY + 330} Z`);
    part(c, hood, mix(T.top === 'dominican' ? T.cloak ?? '#1e1c22' : T.topColor, '#000000', 0.25), { band: 30, ink: 6 });
  }
  if (T.top === 'furcoat') {
    const r = rand(T.seed * 53);
    const pts: [number, number][] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([cx + Math.cos(a) * 250, HY + 330 + Math.sin(a) * 170]); }
    furFill(c, furPath(pts, r, 14), mix(T.fur ?? '#7a5230', '#000000', 0.2), r, [cx - 260, HY + 150, cx + 260, HY + 340]);
  }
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
  const open = T.top === 'leather' || T.top === 'furcoat' || T.top === 'cope'
    ? P(`M${cx - 120},${HY + 290} L${cx - 150},${HY + 1300} L${cx + 150},${HY + 1300} L${cx + 120},${HY + 290} Z`)
    : P(`M${cx - 96},${HY + 290} L${cx},${HY + 560} L${cx + 96},${HY + 290} Z`);
  part(c, torso, T.topColor, { band: 70, top: HY + 290, bottom: HY + 1300, rim: 10, hi: 0.18 });
  printOn(c, torso, T.print);
  if (T.top !== 'tee' && T.top !== 'dominican' && T.top !== 'mozzetta') part(c, open, T.shirt, { band: 30, top: HY + 290, bottom: HY + 1300, ink: 5 });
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
  } else if (T.top === 'habit') {
    // a monk's habit: long fall folds, the short shoulder cape (capelet) over the chest with a stitched hem, and the
    // hood's two front edges rolling round the neck and meeting in a V
    for (const fx of [-170, -60, 70, 180]) line(c, `M${cx + fx},${HY + 650} C${cx + fx * 1.05},${HY + 850} ${cx + fx * 1.1},${HY + 1050} ${cx + fx * 1.12},${HY + 1300}`, 4, '#000000', 0.28);
    const cape = P(`M${cx - 150},${HY + 282} C${cx - 260},${HY + 292} ${cx - 380},${HY + 340} ${cx - 440},${HY + 430}
      C${cx - 470},${HY + 500} ${cx - 470},${HY + 580} ${cx - 440},${HY + 620} C${cx - 300},${HY + 670} ${cx - 120},${HY + 680} ${cx},${HY + 690}
      C${cx + 120},${HY + 680} ${cx + 300},${HY + 670} ${cx + 440},${HY + 620} C${cx + 470},${HY + 580} ${cx + 470},${HY + 500} ${cx + 440},${HY + 430}
      C${cx + 380},${HY + 340} ${cx + 260},${HY + 292} ${cx + 150},${HY + 282} Z`);
    part(c, cape, mix(T.topColor, '#ffffff', 0.04), { band: 50, rim: 8, ink: 6, top: HY + 280, bottom: HY + 700, hi: 0.16 });
    line(c, `M${cx - 430},${HY + 600} C${cx - 290},${HY + 648} ${cx - 120},${HY + 658} ${cx},${HY + 666} C${cx + 120},${HY + 658} ${cx + 290},${HY + 648} ${cx + 430},${HY + 600}`, 3, '#000000', 0.35);
    for (const fx of [-260, -110, 120, 270]) line(c, `M${cx + fx * 0.8},${HY + 400} C${cx + fx * 0.9},${HY + 500} ${cx + fx},${HY + 600} ${cx + fx * 1.02},${HY + 660}`, 3, '#000000', 0.25);
    inside(c, cape, () => soft(c, cx, HY + 700, 420, 40, '#1a0a12', 0.25, 20));
    // the cowl: the hood's edges as a thick roll round the neck, crossing into a V on the chest
    const cowl = P(`M${cx - 210},${HY + 300} C${cx - 200},${HY + 230} ${cx - 160},${HY + 190} ${cx - 118},${HY + 190} C${cx - 110},${HY + 260} ${cx - 60},${HY + 330} ${cx},${HY + 380}
      C${cx + 60},${HY + 330} ${cx + 110},${HY + 260} ${cx + 118},${HY + 190} C${cx + 160},${HY + 190} ${cx + 200},${HY + 230} ${cx + 210},${HY + 300}
      C${cx + 160},${HY + 380} ${cx + 80},${HY + 450} ${cx},${HY + 500} C${cx - 80},${HY + 450} ${cx - 160},${HY + 380} ${cx - 210},${HY + 300} Z`);
    part(c, cowl, mix(T.topColor, '#ffffff', 0.08), { band: 26, rim: 6, ink: 6, top: HY + 190, bottom: HY + 500, hi: 0.2 });
    line(c, `M${cx - 160},${HY + 300} C${cx - 110},${HY + 360} ${cx - 50},${HY + 420} ${cx},${HY + 450}`, 3, '#000000', 0.3);
    line(c, `M${cx + 160},${HY + 300} C${cx + 110},${HY + 360} ${cx + 50},${HY + 420} ${cx},${HY + 450}`, 3, '#000000', 0.3);
  } else if (T.top === 'furcoat') {
    // a merchant's heavy coat: the dark doublet in the opening with a thin shirt edge at the neck, and broad fur revers
    // from behind the neck over the shoulders and down the front
    line(c, `M${cx - 104},${HY + 292} C${cx - 40},${HY + 316} ${cx + 40},${HY + 316} ${cx + 104},${HY + 292}`, 7, '#efe8da');
    inside(c, open, () => {
      // brocade: a small woven lattice of diamonds with a dot in each
      for (let y = HY + 300; y < HY + 1300; y += 36) for (let x = cx - 160 + ((y / 36) % 2) * 18; x < cx + 160; x += 36) {
        line(c, `M${x},${y - 10} L${x + 9},${y} L${x},${y + 10} L${x - 9},${y} Z`, 2, mix(T.shirt, '#000000', 0.35), 0.45);
        c.fillStyle = mix(T.shirt, '#fff0c0', 0.4); c.globalAlpha = 0.5; c.fillRect(x - 2, y - 2, 4, 4); c.globalAlpha = 1;
      }
    });
    for (let y = HY + 420; y < HY + 1300; y += 90) line(c, `M${cx - 30},${y} L${cx + 30},${y + 30} M${cx + 30},${y} L${cx - 30},${y + 30}`, 2.5, mix(T.shirt, '#c9a044', 0.5), 0.8);
    for (const fx of [-250, 250]) line(c, `M${cx + fx},${HY + 650} C${cx + fx * 1.04},${HY + 850} ${cx + fx * 1.06},${HY + 1050} ${cx + fx * 1.08},${HY + 1300}`, 4, '#000000', 0.35);
    const r = rand(T.seed * 59);
    for (const sd of [-1, 1] as const) {
      const pts: [number, number][] = ([[96, 250], [200, 258], [300, 296], [350, 380], [336, 620], [256, 900], [206, 1300], [112, 1300], [112, 800], [120, 480], [102, 330]] as [number, number][])
        .map(([x, y]) => [cx + sd * (100 + (x - 100) * (T.furW ?? 1)), HY + y]);
      if (sd > 0) pts.reverse();
      furFill(c, furPath(pts, r, 12), T.fur ?? '#7a5230', r, [cx + Math.min(sd * 90, sd * 360), HY + 240, cx + Math.max(sd * 90, sd * 360), HY + 1300]);
    }
  } else if (T.top === 'cope') {
    // a cardinal in silk: a white linen shirt buttoned to the neck, crimson silk with a soft sheen, and the cope's two broad
    // gold-brocade bands (orphreys) down the front, held by a jewelled clasp
    const collar = P(`M${cx - 112},${HY + 262} C${cx - 40},${HY + 290} ${cx + 40},${HY + 290} ${cx + 112},${HY + 262} L${cx + 108},${HY + 310} C${cx + 40},${HY + 336} ${cx - 40},${HY + 336} ${cx - 108},${HY + 310} Z`);
    part(c, collar, T.shirt, { band: 10, ink: 5 });
    for (let y = HY + 350; y < HY + 560; y += 56) { c.fillStyle = '#e0dad0'; c.beginPath(); c.arc(cx, y, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
    for (const sd of [-1, 1]) soft(c, cx + sd * 260, HY + 600, 40, 200, '#ffd0d8', 0.16, 20);
    for (const sd of [-1, 1] as const) {
      const band = P(`M${cx + sd * 96},${HY + 262} C${cx + sd * 150},${HY + 268} ${cx + sd * 200},${HY + 280} ${cx + sd * 214},${HY + 300}
        L${cx + sd * 232},${HY + 1300} L${cx + sd * 120},${HY + 1300} L${cx + sd * 106},${HY + 300} Z`);
      part(c, band, '#c9a044', { band: 14, ink: 5, hi: 0.25 });
      inside(c, band, () => {
        for (let y = HY + 300; y < HY + 1300; y += 70) {
          const x = cx + sd * 165;
          line(c, `M${x},${y - 22} L${x + 22},${y} L${x},${y + 22} L${x - 22},${y} Z`, 3, '#6a4a14', 0.8);
          c.fillStyle = y % 140 < 70 ? '#8a1424' : '#1e4a8a'; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
        }
      });
    }
    const morse = P(`M${cx - 70},${HY + 600} L${cx + 70},${HY + 600} L${cx + 80},${HY + 690} L${cx},${HY + 730} L${cx - 80},${HY + 690} Z`);
    part(c, morse, '#d8b050', { band: 12, ink: 6, hi: 0.3 });
    c.fillStyle = '#8a1424'; c.beginPath(); c.ellipse(cx, HY + 660, 22, 28, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    soft(c, cx - 6, HY + 650, 6, 9, '#ffffff', 0.6, 2);
  } else if (T.top === 'mozzetta') {
    // a pope at home (Raphael's Leo X): a white damask rochet in fine pleats, and over the shoulders the red velvet
    // mozzetta, buttoned down the front, its hem and front edges trimmed in white ermine with black tail-tips
    for (let x = -110; x <= 110; x += 22) line(c, `M${cx + x},${HY + 560} L${cx + x * 1.15},${HY + 1300}`, 3, '#000000', 0.16);
    inside(c, torso, () => {
      c.globalAlpha = 0.12; c.fillStyle = '#b8a888';
      for (let y = HY + 640; y < HY + 1300; y += 64) for (let x = cx - 460; x < cx + 460; x += 64) {
        const o = ((y - HY) / 64) % 2 ? 32 : 0;
        c.beginPath(); c.ellipse(x + o, y, 10, 16, 0, 0, Math.PI * 2); c.fill(); // the damask's woven pattern
      }
      c.globalAlpha = 1;
    });
    const red = T.cloak ?? '#a8162a';
    const moz = P(`M${cx - 112},${HY + 262} C${cx - 260},${HY + 272} ${cx - 390},${HY + 320} ${cx - 450},${HY + 420}
      C${cx - 480},${HY + 480} ${cx - 486},${HY + 560} ${cx - 484},${HY + 640} C${cx - 360},${HY + 676} ${cx - 160},${HY + 676} ${cx - 20},${HY + 640}
      L${cx + 20},${HY + 640} C${cx + 160},${HY + 676} ${cx + 360},${HY + 676} ${cx + 484},${HY + 640}
      C${cx + 486},${HY + 560} ${cx + 480},${HY + 480} ${cx + 450},${HY + 420} C${cx + 390},${HY + 320} ${cx + 260},${HY + 272} ${cx + 112},${HY + 262}
      C${cx + 40},${HY + 284} ${cx - 40},${HY + 284} ${cx - 112},${HY + 262} Z`);
    part(c, moz, red, { band: 40, rim: 8, ink: 6, hi: 0.2, top: HY + 262, bottom: HY + 680 });
    for (const sd of [-1, 1]) soft(c, cx + sd * 300, HY + 400, 90, 40, '#ffc8d0', 0.2, 26); // velvet sheen on the shoulders
    for (const fx of [-330, -190, 190, 330]) line(c, `M${cx + fx},${HY + 470} C${cx + fx * 1.02},${HY + 540} ${cx + fx * 1.04},${HY + 600} ${cx + fx * 1.03},${HY + 650}`, 3, '#000000', 0.4);
    // the ermine: a band along the hem, a strip up the front opening
    const hem = P(`M${cx - 490},${HY + 626} C${cx - 360},${HY + 662} ${cx - 160},${HY + 662} ${cx - 20},${HY + 626} L${cx - 20},${HY + 670}
      C${cx - 160},${HY + 706} ${cx - 360},${HY + 706} ${cx - 490},${HY + 670} Z`);
    const hemR = P(`M${cx + 490},${HY + 626} C${cx + 360},${HY + 662} ${cx + 160},${HY + 662} ${cx + 20},${HY + 626} L${cx + 20},${HY + 670}
      C${cx + 160},${HY + 706} ${cx + 360},${HY + 706} ${cx + 490},${HY + 670} Z`);
    const front = P(`M${cx - 26},${HY + 282} L${cx + 26},${HY + 282} L${cx + 26},${HY + 670} L${cx - 26},${HY + 670} Z`);
    for (const e of [hem, hemR, front]) part(c, e, '#f4f0ea', { band: 8, ink: 5 });
    c.fillStyle = INK;
    for (let x = -430; x <= 430; x += 124) { if (Math.abs(x) < 40) continue; const y = HY + 676 - 20 * (1 - Math.abs(x) / 490); c.beginPath(); c.ellipse(cx + x, y, 5, 9, 0, 0, Math.PI * 2); c.fill(); }
    for (let y = HY + 360; y < HY + 650; y += 130) { c.beginPath(); c.ellipse(cx, y, 6, 11, 0, 0, Math.PI * 2); c.fill(); }
    const collar = P(`M${cx - 112},${HY + 262} C${cx - 40},${HY + 290} ${cx + 40},${HY + 290} ${cx + 112},${HY + 262} L${cx + 106},${HY + 300} C${cx + 40},${HY + 324} ${cx - 40},${HY + 324} ${cx - 106},${HY + 300} Z`);
    part(c, collar, T.shirt, { band: 10, ink: 5 });
  } else if (T.top === 'dominican') {
    // a Dominican friar: white wool tunic, the white scapular hanging down the front, the black cappa open over it and the
    // black capuce (hood) worn as a short shawl round the shoulders, coming to a point on the chest
    const blk = T.cloak ?? '#1e1c22';
    const scap = P(`M${cx - 124},${HY + 262} L${cx + 124},${HY + 262} L${cx + 132},${HY + 1300} L${cx - 132},${HY + 1300} Z`);
    part(c, scap, mix(T.topColor, '#ffffff', 0.25), { band: 18, ink: 4, top: HY + 300, bottom: HY + 1300 });
    for (const fx of [-60, 0, 60]) line(c, `M${cx + fx},${HY + 700} C${cx + fx * 1.05},${HY + 900} ${cx + fx * 1.1},${HY + 1100} ${cx + fx * 1.1},${HY + 1300}`, 3, '#000000', 0.18);
    for (const sd of [-1, 1] as const) {
      const cappa = P(`M${cx + sd * 150},${HY + 282} C${cx + sd * 260},${HY + 292} ${cx + sd * 380},${HY + 340} ${cx + sd * 440},${HY + 430}
        C${cx + sd * 470},${HY + 520} ${cx + sd * 480},${HY + 700} ${cx + sd * 480},${HY + 1300} L${cx + sd * 236},${HY + 1300}
        C${cx + sd * 220},${HY + 1000} ${cx + sd * 200},${HY + 700} ${cx + sd * 170},${HY + 400} Z`);
      part(c, cappa, blk, { band: 40, rim: 8, ink: 6, hi: 0.12 });
      line(c, `M${cx + sd * 330},${HY + 700} C${cx + sd * 340},${HY + 900} ${cx + sd * 350},${HY + 1100} ${cx + sd * 356},${HY + 1300}`, 4, '#000000', 0.5);
    }
    for (const sd of [-1, 1] as const) {
      // the capuce as a shawl on each shoulder, open down the middle so the white scapular shows
      const cap = P(`M${cx + sd * 118},${HY + 276} C${cx + sd * 290},${HY + 284} ${cx + sd * 410},${HY + 340} ${cx + sd * 452},${HY + 440}
        C${cx + sd * 400},${HY + 530} ${cx + sd * 260},${HY + 590} ${cx + sd * 132},${HY + 650} L${cx + sd * 112},${HY + 330} Z`);
      part(c, cap, mix(blk, '#ffffff', 0.05), { band: 40, rim: 8, ink: 6, hi: 0.14, top: HY + 270, bottom: HY + 650 });
    }
    for (const fx of [-250, -110, 110, 250]) line(c, `M${cx + fx * 0.8},${HY + 360} C${cx + fx * 0.9},${HY + 440} ${cx + fx},${HY + 500} ${cx + fx * 0.9},${HY + 580}`, 3, '#000000', 0.5);
    const roll = P(`M${cx - 190},${HY + 300} C${cx - 180},${HY + 230} ${cx - 150},${HY + 196} ${cx - 116},${HY + 196} C${cx - 100},${HY + 270} ${cx - 50},${HY + 320} ${cx},${HY + 340}
      C${cx + 50},${HY + 320} ${cx + 100},${HY + 270} ${cx + 116},${HY + 196} C${cx + 150},${HY + 196} ${cx + 180},${HY + 230} ${cx + 190},${HY + 300}
      C${cx + 130},${HY + 380} ${cx + 60},${HY + 410} ${cx},${HY + 420} C${cx - 60},${HY + 410} ${cx - 130},${HY + 380} ${cx - 190},${HY + 300} Z`);
    part(c, roll, mix(blk, '#ffffff', 0.08), { band: 22, rim: 6, ink: 6, hi: 0.18 });
  } else if (T.top === 'tee') {
    // a fitted crew-neck tee: the neck ribbing, a soft sheen on the chest, two folds from the armpits
    const rib = P(`M${cx - 130},${HY + 284} C${cx - 60},${HY + 352} ${cx + 60},${HY + 352} ${cx + 130},${HY + 284}
      L${cx + 112},${HY + 278} C${cx + 50},${HY + 330} ${cx - 50},${HY + 330} ${cx - 112},${HY + 278} Z`);
    if (T.topColor !== T.skin) part(c, rib, mix(T.topColor, '#ffffff', 0.08), { band: 6, ink: 4 }); // skin-coloured 'tee' = bare
    soft(c, cx - 150, HY + 470, 110, 50, '#ffffff', 0.08, 30);
    line(c, `M${cx - 300},${HY + 520} C${cx - 220},${HY + 600} ${cx - 160},${HY + 640} ${cx - 120},${HY + 700}`, 3, '#000000', 0.45);
    line(c, `M${cx + 300},${HY + 540} C${cx + 230},${HY + 610} ${cx + 180},${HY + 660} ${cx + 140},${HY + 720}`, 3, '#000000', 0.45);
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
  if (T.chain) {
    // a chain of office: heavy gold links hanging in a U from shoulder to shoulder
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, x = cx + (t - 0.5) * 520, y = HY + 330 + Math.sin(t * Math.PI) * 380;
      c.save(); c.translate(x, y); c.rotate(Math.cos(t * Math.PI) * 0.9 + (i % 2) * Math.PI / 2);
      c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = i % 2 ? '#c99a30' : '#e8c260'; c.lineWidth = 6; c.stroke();
      c.restore();
    }
  }
  if (T.fleece) {
    // the Golden Fleece: a black ribbon round the neck, a gold flint-link, the ram hanging by its middle
    for (const sd of [-1, 1]) line(c, `M${cx + sd * 80},${HY + 290} C${cx + sd * 60},${HY + 420} ${cx + sd * 20},${HY + 500} ${cx},${HY + 530}`, 14, '#0c0a0c');
    const gold = '#d8b050';
    part(c, P(`M${cx - 16},${HY + 522} L${cx + 16},${HY + 522} L${cx + 10},${HY + 546} L${cx - 10},${HY + 546} Z`), gold, { band: 4, ink: 4 });
    const ram = P(`M${cx - 44},${HY + 576} C${cx - 40},${HY + 556} ${cx + 30},${HY + 552} ${cx + 44},${HY + 572} C${cx + 46},${HY + 590} ${cx - 30},${HY + 600} ${cx - 44},${HY + 576} Z`);
    for (const lx of [-30, -14, 14, 30]) line(c, `M${cx + lx},${HY + 588} L${cx + lx * 1.1},${HY + 618}`, 8, INK), line(c, `M${cx + lx},${HY + 588} L${cx + lx * 1.1},${HY + 616}`, 4, gold);
    part(c, ram, gold, { band: 8, ink: 4, hi: 0.3 });
    part(c, P(`M${cx - 44},${HY + 570} C${cx - 62},${HY + 570} ${cx - 66},${HY + 596} ${cx - 50},${HY + 602} C${cx - 40},${HY + 596} ${cx - 38},${HY + 582} ${cx - 44},${HY + 570} Z`), gold, { band: 4, ink: 4 });
    for (let x = -30; x <= 30; x += 12) line(c, `M${cx + x},${HY + 566} c4 6 8 6 10 0`, 2, '#8a6a20', 0.9);
    line(c, `M${cx},${HY + 546} L${cx},${HY + 558}`, 4, gold);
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
    if (T.top !== 'habit' && T.top !== 'dominican') line(c, `M${cx},${HY + 1100} L${cx},${HY + 1290}`, 4, INK, 0.6);
    outline(c, torso, 7);
    if (T.top === 'habit') {
      // the rope cincture with its knot and hanging ends, a wooden rosary with a small cross on the other hip
      const rope = '#c8b07c';
      line(c, `M${cx - 250},${HY + 1050} C${cx - 80},${HY + 1070} ${cx + 80},${HY + 1070} ${cx + 250},${HY + 1050}`, 26, INK);
      line(c, `M${cx - 250},${HY + 1050} C${cx - 80},${HY + 1070} ${cx + 80},${HY + 1070} ${cx + 250},${HY + 1050}`, 18, rope);
      for (let x = -240; x < 250; x += 22) line(c, `M${cx + x},${HY + 1046} l12 14`, 3, '#8a7040', 0.9);
      c.fillStyle = rope; c.beginPath(); c.ellipse(cx - 120, HY + 1064, 24, 20, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      for (const dx of [-140, -104]) { line(c, `M${cx + dx},${HY + 1080} L${cx + dx - 6},${HY + 1290}`, 16, INK); line(c, `M${cx + dx},${HY + 1080} L${cx + dx - 6},${HY + 1290}`, 10, rope); }
    }
    if (T.top === 'habit' || T.top === 'dominican') {
      c.strokeStyle = INK;
      for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; const bx = cx + 130 + Math.cos(a) * 46, by = HY + 1080 + Math.sin(a) * 110; c.fillStyle = '#6a3a1e'; c.beginPath(); c.arc(bx, by, 9, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.stroke(); }
      line(c, `M${cx + 130},${HY + 1190} L${cx + 130},${HY + 1220}`, 3, '#6a3a1e');
      const cross = P(`M${cx + 124},${HY + 1220} h12 v20 h16 v12 h-16 v44 h-12 v-44 h-16 v-12 h16 Z`);
      part(c, cross, '#8a5a30', { band: 6, ink: 4 });
    }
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
  const key = T.seed + ':' + T.top + T.topColor + (T.print?.kind ?? '') + ':' + e + ':' + res + (rig ? ':rig' : ''); // outfits of one person differ only in top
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
