// The cold open's art, drawn in code in a flat 2D cartoon style (Born in Lore's look: thick dark outlines, flat
// fills, a cel-shade band, big round heads). Every drawing goes onto a canvas that becomes a texture on a flat
// "card" in the 3D scene: the 2.5D look is these cards at different depths, with the camera moving through them.
// Characters are pre-drawn per pose and expression (cached), so a frame swaps textures instead of redrawing.
import * as THREE from 'three';

export const INK = '#1c1a22';
const LW = 8; // outline width in canvas px

/** A canvas texture, drawn once. */
export function tex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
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

/** A redrawable canvas texture (screens, counters, overlays): draw() again, then set needsUpdate. */
export function liveTex(w: number, h: number) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return { cv, c: cv.getContext('2d')!, t };
}

function rrect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function fillStroke(c: CanvasRenderingContext2D, fill: string, lw = LW) {
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = lw;
  c.strokeStyle = INK;
  c.stroke();
}
function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, lw = LW) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  fillStroke(c, fill, lw);
}
function shade(hex: string, k: number) {
  return '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
}

// ---------------------------------------------------------------------------------------------------- characters
export type Face = 'neutral' | 'smile' | 'worried' | 'shock' | 'sad' | 'smug' | 'talk' | 'angry' | 'blink' | 'none';
export type Arms = 'down' | 'up' | 'forward' | 'box' | 'brush' | 'table' | 'point';
export type Hair = 'jensen' | 'bowl' | 'tuft' | 'bald' | 'bob' | 'side' | 'curly';
export interface Look {
  skin?: string;
  hair: Hair;
  hairColor: string;
  jacket: string;
  shirt: string;
  pants?: string;
  tie?: string;
  apron?: string;
  leather?: boolean; // a black leather jacket: shine strokes and a zip
  baby?: boolean; // swaddled in a blanket instead of a body
  big?: boolean; // oversized clothes (the 1970s kid)
  blush?: boolean;
}
export interface Pose {
  face: Face;
  arms: Arms;
  look?: number; // pupils, -1..1
  back?: boolean; // seen from behind
  sweat?: boolean;
}

/** Canvas layout: 600 x 820, feet at the bottom centre. The card is CH_W x CH_H metres for an adult. */
export const CH_W = 1.32;
export const CH_H = 1.8;

function drawHair(c: CanvasRenderingContext2D, L: Look, hx: number, hy: number, r: number, back: boolean) {
  const col = L.hairColor;
  c.save();
  if (back) {
    // the whole back of the head is hair, with a neck gap at the bottom
    c.beginPath();
    c.arc(hx, hy, r, Math.PI * 0.82, Math.PI * 2.18);
    c.closePath();
    fillStroke(c, col);
    c.restore();
    return;
  }
  switch (L.hair) {
    case 'jensen': {
      // a full, swept-back cut with a side part and a silver sheen
      c.beginPath();
      c.moveTo(hx - r * 0.98, hy + r * 0.05);
      c.bezierCurveTo(hx - r * 1.05, hy - r * 1.05, hx + r * 0.9, hy - r * 1.25, hx + r * 1.0, hy - r * 0.05);
      c.bezierCurveTo(hx + r * 0.75, hy - r * 0.45, hx + r * 0.1, hy - r * 0.55, hx - r * 0.25, hy - r * 0.62);
      c.bezierCurveTo(hx - r * 0.55, hy - r * 0.45, hx - r * 0.8, hy - r * 0.25, hx - r * 0.98, hy + r * 0.05);
      fillStroke(c, col);
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.lineWidth = 7;
      for (const k of [0, 1, 2]) {
        c.beginPath();
        c.moveTo(hx - r * (0.55 - k * 0.3), hy - r * (0.82 - k * 0.05));
        c.quadraticCurveTo(hx - r * (0.2 - k * 0.3), hy - r * 0.98, hx + r * (0.15 + k * 0.28), hy - r * (0.85 - k * 0.08));
        c.stroke();
      }
      break;
    }
    case 'bowl':
      c.beginPath();
      c.moveTo(hx - r * 1.0, hy + r * 0.1);
      c.bezierCurveTo(hx - r * 1.05, hy - r * 1.2, hx + r * 1.05, hy - r * 1.2, hx + r * 1.0, hy + r * 0.1);
      c.lineTo(hx + r * 0.85, hy - r * 0.3);
      c.lineTo(hx - r * 0.85, hy - r * 0.3);
      c.closePath();
      fillStroke(c, col);
      break;
    case 'tuft':
      c.beginPath();
      c.moveTo(hx - 20, hy - r * 0.97);
      c.quadraticCurveTo(hx + 10, hy - r * 1.35, hx + 30, hy - r * 1.05);
      c.quadraticCurveTo(hx + 5, hy - r * 1.15, hx + 8, hy - r * 0.97);
      fillStroke(c, col, 6);
      break;
    case 'bald':
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(hx + s * r * 0.9, hy - r * 0.05, r * 0.18, r * 0.35, 0, 0, Math.PI * 2);
        fillStroke(c, col, 6);
      }
      break;
    case 'side':
      c.beginPath();
      c.moveTo(hx - r * 0.98, hy);
      c.bezierCurveTo(hx - r * 1.0, hy - r * 1.15, hx + r * 1.0, hy - r * 1.15, hx + r * 0.98, hy);
      c.quadraticCurveTo(hx + r * 0.3, hy - r * 0.75, hx - r * 0.98, hy);
      fillStroke(c, col);
      break;
    case 'bob':
      c.beginPath();
      c.moveTo(hx - r * 1.08, hy + r * 0.55);
      c.bezierCurveTo(hx - r * 1.25, hy - r * 1.3, hx + r * 1.25, hy - r * 1.3, hx + r * 1.08, hy + r * 0.55);
      c.lineTo(hx + r * 0.78, hy + r * 0.5);
      c.quadraticCurveTo(hx + r * 0.6, hy - r * 0.55, hx, hy - r * 0.62);
      c.quadraticCurveTo(hx - r * 0.6, hy - r * 0.55, hx - r * 0.78, hy + r * 0.5);
      c.closePath();
      fillStroke(c, col);
      break;
    case 'curly':
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.05 + (i / 8) * 0.9);
        circle(c, hx + Math.cos(a) * r * 0.92, hy + Math.sin(a) * r * 0.92, r * 0.26, col, 6);
      }
      break;
  }
  c.restore();
}

function drawFace(c: CanvasRenderingContext2D, P: Pose, L: Look, hx: number, hy: number, r: number) {
  const f = P.face;
  if (f === 'none') return;
  const ex = r * 0.37;
  const ey = hy + r * 0.12;
  const lk = (P.look ?? 0) * 10;
  // eyes
  for (const s of [-1, 1]) {
    const x = hx + s * ex;
    if (f === 'blink' || f === 'smile') {
      c.beginPath();
      if (f === 'smile') c.arc(x, ey + 8, 22, Math.PI * 1.1, Math.PI * 1.9);
      else c.arc(x, ey - 4, 22, Math.PI * 0.1, Math.PI * 0.9);
      c.lineWidth = 8;
      c.strokeStyle = INK;
      c.stroke();
      continue;
    }
    c.beginPath();
    c.ellipse(x, ey, 30, 36, 0, 0, Math.PI * 2);
    fillStroke(c, '#ffffff', 6);
    const pr = f === 'shock' ? 9 : 15;
    circle(c, x + lk, ey + 4, pr, INK, 0.01);
    c.beginPath();
    c.arc(x + lk - 5, ey - 3, 4.5, 0, Math.PI * 2);
    c.fillStyle = '#fff';
    c.fill();
    if (f === 'sad' || f === 'smug') {
      // heavy lids
      c.beginPath();
      c.ellipse(x, ey, 31, 37, 0, Math.PI, Math.PI * 2);
      c.lineTo(x + 31, ey - 2);
      c.fillStyle = L.skin ?? '#f4d2b0';
      c.fill();
      c.beginPath();
      c.moveTo(x - 31, ey - 2);
      c.lineTo(x + 31, ey - 2);
      c.lineWidth = 7;
      c.strokeStyle = INK;
      c.stroke();
    }
  }
  // brows
  c.lineWidth = 9;
  c.strokeStyle = INK;
  for (const s of [-1, 1]) {
    const x = hx + s * ex;
    const by = ey - 58;
    c.beginPath();
    if (f === 'worried' || f === 'sad') {
      c.moveTo(x - s * 26, by - 12);
      c.lineTo(x + s * 22, by + 6);
    } else if (f === 'angry') {
      c.moveTo(x - s * 26, by + 10);
      c.lineTo(x + s * 22, by - 6);
    } else if (f === 'shock') {
      c.moveTo(x - 24, by - 14);
      c.quadraticCurveTo(x, by - 26, x + 24, by - 14);
    } else if (f === 'smug' && s > 0) {
      c.moveTo(x - 24, by - 14);
      c.lineTo(x + 24, by - 4);
    } else {
      c.moveTo(x - 24, by);
      c.quadraticCurveTo(x, by - 8, x + 24, by);
    }
    c.stroke();
  }
  // mouth
  const my = hy + r * 0.55;
  c.beginPath();
  switch (f) {
    case 'smile':
      c.moveTo(hx - 42, my - 10);
      c.quadraticCurveTo(hx, my + 50, hx + 42, my - 10);
      c.closePath();
      fillStroke(c, '#8a2a3a', 7);
      break;
    case 'shock':
    case 'talk':
      c.ellipse(hx, my + 6, f === 'shock' ? 17 : 22, f === 'shock' ? 22 : 16, 0, 0, Math.PI * 2);
      fillStroke(c, '#8a2a3a', 7);
      break;
    case 'worried':
      c.moveTo(hx - 26, my + 6);
      c.quadraticCurveTo(hx - 13, my - 4, hx, my + 4);
      c.quadraticCurveTo(hx + 13, my + 12, hx + 26, my + 2);
      c.lineWidth = 7;
      c.stroke();
      break;
    case 'sad':
    case 'angry':
      c.moveTo(hx - 24, my + 12);
      c.quadraticCurveTo(hx, my - 8, hx + 24, my + 12);
      c.lineWidth = 7;
      c.stroke();
      break;
    case 'smug':
      c.moveTo(hx - 22, my + 4);
      c.quadraticCurveTo(hx + 8, my + 16, hx + 30, my - 6);
      c.lineWidth = 7;
      c.stroke();
      break;
    default:
      c.moveTo(hx - 24, my);
      c.quadraticCurveTo(hx, my + 18, hx + 24, my);
      c.lineWidth = 7;
      c.stroke();
  }
  if (L.blush) {
    c.fillStyle = 'rgba(255,120,140,0.45)';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(hx + s * r * 0.62, hy + r * 0.42, 24, 13, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (P.sweat) {
    c.beginPath();
    const sx = hx + r * 0.82;
    const sy = hy - r * 0.35;
    c.moveTo(sx, sy - 30);
    c.quadraticCurveTo(sx + 22, sy + 6, sx, sy + 14);
    c.quadraticCurveTo(sx - 22, sy + 6, sx, sy - 30);
    fillStroke(c, '#8fd3ff', 5);
  }
}

function arm(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, col: string, skin: string) {
  c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = 50;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.strokeStyle = col;
  c.lineWidth = 36;
  c.stroke();
  circle(c, x1, y1, 22, skin, 7);
}

/** One character in one pose, as a 600x820 texture (cached by look and pose). */
const cache = new Map<string, THREE.Texture>();
export function character(L: Look, P: Pose): THREE.Texture {
  const key = JSON.stringify([L, P]);
  const hit = cache.get(key);
  if (hit) return hit;
  const skin = L.skin ?? '#f4d2b0';
  const t = tex(600, 820, (c) => {
    const hx = 300;
    const hy = L.baby ? 430 : 270;
    const r = L.baby ? 150 : 170;
    const cx = 300;
    if (L.baby) {
      // swaddled: a rounded blanket bundle with stars, the head on top
      c.beginPath();
      c.ellipse(cx, 640, 175, 165, 0, 0, Math.PI * 2);
      fillStroke(c, '#9ad0f0');
      c.fillStyle = '#ffffff';
      for (const [x, y] of [[230, 600], [360, 660], [300, 730], [400, 580], [210, 700]]) {
        c.beginPath();
        c.arc(x, y, 9, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      c.moveTo(150, 560);
      c.quadraticCurveTo(cx, 520, 450, 560);
      c.lineWidth = 8;
      c.strokeStyle = INK;
      c.stroke();
    } else {
      const big = L.big ? 1.12 : 1;
      const top = 450;
      const bot = 680;
      const half = 112 * big;
      // legs
      for (const s of [-1, 1]) {
        rrect(c, cx + s * 46 - 24, bot - 20, 48, 120, 20);
        fillStroke(c, L.pants ?? '#2a2a33');
        rrect(c, cx + s * 46 - 30 + s * 6, 790, 60, 26, 13);
        fillStroke(c, '#16141a', 6);
      }
      // arms behind the body for some poses go first
      const jacket = L.jacket;
      const sl = L.leather ? '#22222a' : jacket;
      const armsBehind = P.arms === 'down' || P.arms === 'brush';
      const drawArms = () => {
        const sy = top + 40;
        switch (P.arms) {
          case 'down':
            arm(c, cx - half + 14, sy, cx - half - 18, sy + 150, sl, skin);
            arm(c, cx + half - 14, sy, cx + half + 18, sy + 150, sl, skin);
            break;
          case 'up':
            arm(c, cx - half + 14, sy, cx - half - 60, sy - 170, sl, skin);
            arm(c, cx + half - 14, sy, cx + half + 60, sy - 170, sl, skin);
            break;
          case 'point':
            arm(c, cx - half + 14, sy, cx - half - 18, sy + 150, sl, skin);
            arm(c, cx + half - 14, sy, cx + half + 120, sy - 40, sl, skin);
            break;
          case 'forward':
          case 'table':
            arm(c, cx - half + 14, sy, cx - 46, sy + (P.arms === 'table' ? 150 : 120), sl, skin);
            arm(c, cx + half - 14, sy, cx + 46, sy + (P.arms === 'table' ? 150 : 120), sl, skin);
            break;
          case 'box':
            rrect(c, cx - 130, sy + 40, 260, 150, 10);
            fillStroke(c, '#c79a5b');
            c.beginPath();
            c.moveTo(cx - 130, sy + 80);
            c.lineTo(cx + 130, sy + 80);
            c.lineWidth = 6;
            c.stroke();
            arm(c, cx - half + 14, sy, cx - 120, sy + 110, sl, skin);
            arm(c, cx + half - 14, sy, cx + 120, sy + 110, sl, skin);
            break;
          case 'brush':
            arm(c, cx - half + 14, sy, cx - half - 18, sy + 150, sl, skin);
            c.lineWidth = 12;
            c.strokeStyle = INK;
            c.beginPath();
            c.moveTo(cx + half + 30, sy + 130);
            c.lineTo(cx + half + 95, sy + 330);
            c.stroke();
            c.beginPath();
            c.ellipse(cx + half + 100, sy + 345, 34, 22, 0.3, 0, Math.PI * 2);
            fillStroke(c, '#5fb0e6', 6);
            arm(c, cx + half - 14, sy, cx + half + 30, sy + 140, sl, skin);
            break;
        }
      };
      if (armsBehind) drawArms();
      // body: a rounded jacket with a cel-shade band on the right
      rrect(c, cx - half, top, half * 2, bot - top, 48);
      fillStroke(c, jacket);
      c.save();
      rrect(c, cx - half, top, half * 2, bot - top, 48);
      c.clip();
      c.fillStyle = shade(jacket, 0.78);
      c.fillRect(cx + half * 0.45, top, half, bot - top);
      if (L.leather) {
        c.strokeStyle = 'rgba(255,255,255,0.28)';
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(cx - half + 30, top + 40);
        c.lineTo(cx - half + 30, bot - 50);
        c.stroke();
      }
      c.restore();
      // shirt V and collar
      c.beginPath();
      c.moveTo(cx - 46, top + 2);
      c.lineTo(cx + 46, top + 2);
      c.lineTo(cx, top + 82);
      c.closePath();
      fillStroke(c, L.shirt, 6);
      if (L.tie) {
        c.beginPath();
        c.moveTo(cx - 14, top + 12);
        c.lineTo(cx + 14, top + 12);
        c.lineTo(cx + 10, top + 74);
        c.lineTo(cx, top + 86);
        c.lineTo(cx - 10, top + 74);
        c.closePath();
        fillStroke(c, L.tie, 5);
      }
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(cx + s * 46, top + 2);
        c.lineTo(cx + s * 86, top + 8);
        c.lineTo(cx + s * 20, top + 96);
        c.closePath();
        fillStroke(c, L.leather ? '#2c2c36' : shade(jacket, 1.12), 6);
      }
      if (L.leather) {
        c.beginPath();
        c.moveTo(cx + 22, top + 96);
        c.lineTo(cx + 22, bot - 8);
        c.lineWidth = 5;
        c.strokeStyle = '#9a9aa8';
        c.stroke();
      }
      if (L.apron) {
        rrect(c, cx - half + 22, top + 70, half * 2 - 44, bot - top - 60, 20);
        fillStroke(c, L.apron, 6);
      }
      if (!armsBehind) drawArms();
    }
    // head: ears, face disc, hair, features
    if (!P.back) for (const s of [-1, 1]) circle(c, hx + s * r * 0.98, hy + r * 0.12, r * 0.18, skin, 7);
    circle(c, hx, hy, r, skin);
    drawHair(c, L, hx, hy, r, !!P.back);
    if (!P.back) drawFace(c, P, L, hx, hy, r);
  });
  cache.set(key, t);
  return t;
}

// ---------------------------------------------------------------------------------------------------- the cast
export const JENSEN: Look = { hair: 'jensen', hairColor: '#3c3c46', jacket: '#1d1d24', shirt: '#2c2c34', pants: '#22222a', leather: true };
export const JENSEN_SHIRT: Look = { hair: 'jensen', hairColor: '#3c3c46', jacket: '#e9e6e0', shirt: '#d6d2ca', pants: '#22222a' };
export const TEEN: Look = { hair: 'bowl', hairColor: '#16141a', jacket: '#3a6aa8', shirt: '#ffffff', apron: '#f1efe8', pants: '#2a2a33' };
export const KID: Look = { hair: 'bowl', hairColor: '#16141a', jacket: '#b5652e', shirt: '#f0d66a', pants: '#5a4a3a', big: true, blush: true };
export const KID_KY: Look = { hair: 'bowl', hairColor: '#16141a', jacket: '#4a86c8', shirt: '#ffffff', pants: '#3a3a48', blush: true };
export const BABY: Look = { hair: 'tuft', hairColor: '#16141a', jacket: '#9ad0f0', shirt: '#ffffff', baby: true, blush: true };
/** Generic senators: invented people, not likenesses. */
export const SENATORS: Look[] = [
  { hair: 'side', hairColor: '#d8d8dc', jacket: '#2b3550', shirt: '#ffffff', tie: '#b2283a' },
  { hair: 'bob', hairColor: '#7a4a2a', jacket: '#4a2b40', shirt: '#f2e6e0', skin: '#e8b994' },
  { hair: 'bald', hairColor: '#9a9aa0', jacket: '#2f3a2f', shirt: '#ffffff', tie: '#2a4ab2', skin: '#c98e62' },
  { hair: 'curly', hairColor: '#2a1e18', jacket: '#2b3550', shirt: '#ffffff', tie: '#d0a020', skin: '#8d5a3a' },
  { hair: 'bob', hairColor: '#e0d8c8', jacket: '#36404a', shirt: '#ffffff' },
];

// ---------------------------------------------------------------------------------------------------- sets
/** The Senate hearing room's back wall: marble above, wood panels below, a seal and two flags (generic). */
export function senateWall() {
  return tex(1920, 1080, (c) => {
    c.fillStyle = '#e9dcc0';
    c.fillRect(0, 0, 1920, 1080);
    // columns
    for (let x = 60; x < 1920; x += 300) {
      c.fillStyle = '#d9c9a6';
      c.fillRect(x, 0, 70, 700);
      c.strokeStyle = 'rgba(0,0,0,0.12)';
      c.lineWidth = 4;
      for (let k = 12; k < 70; k += 18) {
        c.beginPath();
        c.moveTo(x + k, 0);
        c.lineTo(x + k, 700);
        c.stroke();
      }
    }
    // wood panelling
    c.fillStyle = '#7a4a2e';
    c.fillRect(0, 640, 1920, 440);
    c.strokeStyle = '#5a3420';
    c.lineWidth = 6;
    for (let x = 0; x < 1920; x += 160) {
      c.strokeRect(x + 14, 670, 132, 380);
    }
    c.fillStyle = '#9a6038';
    c.fillRect(0, 630, 1920, 22);
    // the seal
    c.beginPath();
    c.arc(960, 330, 170, 0, Math.PI * 2);
    fillStroke(c, '#2a3a6a', 10);
    c.beginPath();
    c.arc(960, 330, 140, 0, Math.PI * 2);
    c.lineWidth = 10;
    c.strokeStyle = '#d9b04a';
    c.stroke();
    c.fillStyle = '#d9b04a';
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2;
      c.beginPath();
      c.arc(960 + Math.cos(a) * 112, 330 + Math.sin(a) * 112, 9, 0, Math.PI * 2);
      c.fill();
    }
    c.font = '900 44px Inter';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('U.S. SENATE', 960, 330);
    // two flags on poles
    for (const fx of [560, 1260]) {
      c.fillStyle = '#c8a040';
      c.fillRect(fx + 98, 120, 10, 520);
      for (let k = 0; k < 7; k++) {
        c.fillStyle = k % 2 ? '#f4f0e6' : '#b23040';
        c.fillRect(fx, 150 + k * 30, 100, 30);
      }
      c.fillStyle = '#2a3a7a';
      c.fillRect(fx, 150, 46, 90);
      c.strokeStyle = INK;
      c.lineWidth = 6;
      c.strokeRect(fx, 150, 100, 210);
    }
  });
}

/** The senators' raised bench, front panel, with nameplates. */
export function dais() {
  return tex(2400, 420, (c) => {
    c.beginPath();
    c.moveTo(0, 60);
    c.quadraticCurveTo(1200, 0, 2400, 60);
    c.lineTo(2400, 420);
    c.lineTo(0, 420);
    c.closePath();
    fillStroke(c, '#8a5634', 10);
    c.fillStyle = '#a8703f';
    c.beginPath();
    c.moveTo(0, 60);
    c.quadraticCurveTo(1200, 0, 2400, 60);
    c.lineTo(2400, 92);
    c.quadraticCurveTo(1200, 32, 0, 92);
    c.fill();
    c.strokeStyle = '#6a3e24';
    c.lineWidth = 6;
    for (let x = 60; x < 2400; x += 240) c.strokeRect(x, 130, 200, 250);
    for (let i = 0; i < 5; i++) {
      const x = 330 + i * 435;
      rrect(c, x - 70, 70, 140, 34, 6);
      fillStroke(c, '#f3eee2', 4);
      c.fillStyle = INK;
      c.font = '700 20px Inter';
      c.textAlign = 'center';
      c.fillText('SEN.', x, 94);
    }
  });
}

/** The witness table seen from the senators' side (front panel), with the nameplate. */
export function witnessTable(front: boolean) {
  return tex(1600, 380, (c) => {
    rrect(c, 10, 30, 1580, 340, 16);
    fillStroke(c, '#6e4128', 10);
    c.fillStyle = '#8a5634';
    c.fillRect(16, 34, 1568, 36);
    c.strokeStyle = '#55301c';
    c.lineWidth = 5;
    for (let x = 60; x < 1560; x += 300) c.strokeRect(x, 100, 240, 240);
    if (front) {
      rrect(c, 640, 0, 320, 70, 8);
      fillStroke(c, '#f3eee2', 6);
      c.fillStyle = INK;
      c.font = '800 34px Inter';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('MR. HUANG', 800, 36);
    }
  });
}

/** A cluster of hearing microphones on short stands. */
export function mics() {
  return tex(800, 400, (c) => {
    const spots = [[170, 0.95], [290, 0.82], [400, 1], [510, 0.85], [630, 0.92]] as const;
    for (const [x, s] of spots) {
      c.save();
      c.translate(x, 400);
      c.scale(s, s);
      c.rotate((x - 400) / 1600);
      rrect(c, -40, -40, 80, 40, 8);
      fillStroke(c, '#3a3a44', 6);
      c.lineWidth = 10;
      c.strokeStyle = INK;
      c.beginPath();
      c.moveTo(0, -40);
      c.quadraticCurveTo(10, -200, 0, -260);
      c.stroke();
      c.beginPath();
      c.ellipse(0, -290, 24, 40, 0, 0, Math.PI * 2);
      fillStroke(c, '#5a5a68', 6);
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.fillRect(-8, -318, 6, 50);
      c.restore();
    }
  });
}

/** A pair of tall wooden doors (one leaf; flip for the other). */
export function doorLeaf() {
  return tex(600, 1200, (c) => {
    rrect(c, 8, 8, 584, 1184, 10);
    fillStroke(c, '#6a3c22', 12);
    c.strokeStyle = '#4a2814';
    c.lineWidth = 8;
    c.strokeRect(70, 80, 460, 460);
    c.strokeRect(70, 640, 460, 480);
    c.fillStyle = 'rgba(255,255,255,0.08)';
    c.fillRect(80, 90, 440, 40);
    circle(c, 520, 620, 22, '#d9b04a', 6);
  });
}

/** A carpet for the floor plane (tiles: repeat it). */
export function carpet() {
  const t = tex(256, 256, (c) => {
    c.fillStyle = '#2a3460';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#c9a24a';
    for (const [x, y] of [[64, 64], [192, 192]]) {
      c.beginPath();
      c.arc(x, y, 10, 0, Math.PI * 2);
      c.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  return t;
}

/** The public gallery behind the witness: rows of seated silhouettes. */
export function gallery() {
  return tex(1920, 700, (c) => {
    for (let row = 0; row < 3; row++) {
      const y = 260 + row * 150;
      for (let x = 40 + (row % 2) * 70; x < 1920; x += 140) {
        const col = ['#3a3346', '#433a52', '#2e2a3a'][row];
        c.beginPath();
        c.arc(x, y, 44, 0, Math.PI * 2);
        fillStroke(c, col, 6);
        rrect(c, x - 60, y + 36, 120, 140, 30);
        fillStroke(c, col, 6);
      }
      c.fillStyle = '#5a3420';
      c.fillRect(0, y + 110, 1920, 60);
    }
  });
}

/** A press photographer, a dark silhouette with a camera (foreground). */
export function photographer(flip: boolean) {
  return tex(500, 600, (c) => {
    c.translate(flip ? 500 : 0, 0);
    c.scale(flip ? -1 : 1, 1);
    c.fillStyle = '#121018';
    c.beginPath();
    c.arc(250, 200, 110, 0, Math.PI * 2);
    c.fill();
    rrect(c, 110, 280, 280, 330, 70);
    c.fill();
    rrect(c, 300, 150, 170, 110, 16);
    c.fill();
    c.beginPath();
    c.arc(400, 205, 46, 0, Math.PI * 2);
    c.fillStyle = '#2a2836';
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = '#4a4860';
    c.stroke();
  });
}

/** A camera flash: a white star burst with a soft glow (additive). */
export function flashBurst() {
  return tex(512, 512, (c) => {
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.15, 'rgba(255,255,240,0.9)');
    g.addColorStop(0.5, 'rgba(255,250,220,0.25)');
    g.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(256, 256);
      c.rotate((i / 8) * Math.PI);
      c.fillRect(-240, -3, 480, 6);
      c.restore();
    }
  });
}

/** Keynote stage: dark backdrop with light beams and the stage lip. */
export function stageBack() {
  return tex(1920, 1080, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1080);
    g.addColorStop(0, '#05070c');
    g.addColorStop(1, '#0c1a14');
    c.fillStyle = g;
    c.fillRect(0, 0, 1920, 1080);
    for (const [x, a] of [[300, 0.35], [700, 0.18], [1220, 0.18], [1620, 0.35]] as const) {
      const bg = c.createLinearGradient(x, 0, 960, 1080);
      bg.addColorStop(0, `rgba(118,255,140,${a})`);
      bg.addColorStop(1, 'rgba(118,255,140,0)');
      c.fillStyle = bg;
      c.beginPath();
      c.moveTo(x - 30, 0);
      c.lineTo(x + 30, 0);
      c.lineTo(960 + (x - 960) * 0.2 + 160, 1080);
      c.lineTo(960 + (x - 960) * 0.2 - 160, 1080);
      c.fill();
    }
  });
}
export function stageLip() {
  return tex(1920, 300, (c) => {
    rrect(c, -20, 40, 1960, 300, 10);
    fillStroke(c, '#14161c', 10);
    c.fillStyle = '#76ff8c';
    c.fillRect(0, 40, 1920, 12);
  });
}
/** The crowd in the dark: heads and shoulders, some holding phones up. */
export function crowd() {
  return tex(1920, 520, (c) => {
    for (let row = 0; row < 2; row++) {
      for (let x = 20 + row * 60; x < 1960; x += 120) {
        const y = 230 + row * 170;
        const col = row ? '#07080c' : '#0e1018';
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, 56, 0, Math.PI * 2);
        c.fill();
        rrect(c, x - 80, y + 40, 160, 260, 60);
        c.fill();
        if ((x * 7 + row * 3) % 5 === 0) {
          c.fillStyle = '#e8fff0';
          rrect(c, x + 40, y - 130, 40, 70, 6);
          c.fill();
          c.fillStyle = col;
          c.fillRect(x + 50, y - 60, 16, 80);
        }
      }
    }
  });
}

/** A newspaper front page with a big headline (fictional paper, cartoon layout). */
export function newspaper(headline: string, sub: string, seed: number) {
  return tex(900, 1150, (c) => {
    c.fillStyle = '#f2ecdc';
    c.fillRect(0, 0, 900, 1150);
    c.strokeStyle = INK;
    c.lineWidth = 10;
    c.strokeRect(5, 5, 890, 1140);
    c.fillStyle = INK;
    c.font = '900 64px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('THE DAILY LEDGER', 450, 100);
    c.fillRect(40, 125, 820, 6);
    c.font = '600 22px Inter';
    c.fillText('NOVEMBER 2026', 450, 160);
    c.fillRect(40, 175, 820, 3);
    c.font = '900 104px Inter';
    const words = headline.split(' ');
    let line = '';
    let y = 290;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > 800) {
        c.fillText(line, 450, y);
        y += 110;
        line = w;
      } else line = test;
    }
    c.fillText(line, 450, y);
    c.font = '700 34px Inter';
    c.fillText(sub, 450, y + 70);
    // a photo box and columns of grey lines
    c.fillStyle = '#c9c2b0';
    c.fillRect(50, y + 110, 400, 300);
    c.fillStyle = '#9a927e';
    c.beginPath();
    c.arc(250, y + 230, 70, 0, Math.PI * 2);
    c.fill();
    c.fillRect(170, y + 290, 160, 120);
    c.fillStyle = '#8a8478';
    for (let k = 0; k < 14; k++) {
      c.fillRect(480, y + 115 + k * 22, 370 - ((k * seed) % 5) * 30, 9);
    }
    for (let k = 0; k < 8; k++) c.fillRect(50, y + 440 + k * 22, 800 - ((k * (seed + 2)) % 4) * 60, 9);
  });
}
/** A wooden desk top, seen from above. */
export function desk() {
  return tex(1920, 1080, (c) => {
    c.fillStyle = '#7a4c2c';
    c.fillRect(0, 0, 1920, 1080);
    c.strokeStyle = 'rgba(40,20,8,0.35)';
    c.lineWidth = 4;
    for (let y = 30; y < 1080; y += 70) {
      c.beginPath();
      c.moveTo(0, y);
      for (let x = 0; x <= 1920; x += 160) c.lineTo(x, y + Math.sin(x * 0.01 + y) * 10);
      c.stroke();
    }
    const v = c.createRadialGradient(960, 540, 300, 960, 540, 1100);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.55)');
    c.fillStyle = v;
    c.fillRect(0, 0, 1920, 1080);
  });
}

/** Headquarters: a glass office front with the company name. */
export function hqFront() {
  return tex(1920, 1080, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 1080);
    sky.addColorStop(0, '#6a8ab8');
    sky.addColorStop(1, '#c8d6e8');
    c.fillStyle = sky;
    c.fillRect(0, 0, 1920, 1080);
    rrect(c, 200, 120, 1520, 900, 6);
    fillStroke(c, '#3e5a6a', 12);
    for (let x = 230; x < 1700; x += 120)
      for (let y = 240; y < 760; y += 110) {
        c.fillStyle = (x + y) % 3 ? '#6fa0b4' : '#89b8c8';
        c.fillRect(x, y, 100, 90);
        c.fillStyle = 'rgba(255,255,255,0.25)';
        c.fillRect(x + 8, y + 8, 18, 74);
      }
    c.fillStyle = '#1c2228';
    c.fillRect(200, 120, 1520, 100);
    c.fillStyle = '#76d900';
    c.font = '900 76px Inter';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('NVIDIA', 960, 172);
    // the entrance
    rrect(c, 760, 780, 400, 240, 6);
    fillStroke(c, '#9cc8d6', 10);
    c.beginPath();
    c.moveTo(960, 780);
    c.lineTo(960, 1020);
    c.lineWidth = 8;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = '#8a8a90';
    c.fillRect(0, 1010, 1920, 70);
  });
}

/** A school bathroom: mint tiles, stalls and a row of toilets. */
export function bathroom() {
  return tex(1920, 1080, (c) => {
    c.fillStyle = '#d8efe6';
    c.fillRect(0, 0, 1920, 1080);
    c.strokeStyle = '#b4d4c8';
    c.lineWidth = 3;
    for (let x = 0; x < 1920; x += 60) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 1080);
      c.stroke();
    }
    for (let y = 0; y < 1080; y += 60) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(1920, y);
      c.stroke();
    }
    c.fillStyle = '#9ab8ae';
    c.fillRect(0, 900, 1920, 180);
    for (let i = 0; i < 5; i++) {
      const x = 120 + i * 380;
      // stall divider
      rrect(c, x - 40, 260, 26, 700, 6);
      fillStroke(c, '#6a8a9a', 6);
      // toilet: tank, bowl, base
      rrect(c, x + 90, 560, 170, 120, 14);
      fillStroke(c, '#ffffff');
      c.beginPath();
      c.ellipse(x + 175, 730, 110, 50, 0, 0, Math.PI * 2);
      fillStroke(c, '#ffffff');
      rrect(c, x + 120, 740, 110, 170, 30);
      fillStroke(c, '#f2f2f2');
      c.beginPath();
      c.ellipse(x + 175, 725, 80, 30, 0, 0, Math.PI * 2);
      fillStroke(c, '#cfe6f0', 5);
    }
    // a little grime and a flickering-lamp mood
    c.fillStyle = 'rgba(90,80,40,0.08)';
    c.fillRect(0, 0, 1920, 1080);
  });
}

/** A Born in Lore style label: white rounded card, bold dark text, a small pointer. */
export function label(text: string, sub?: string) {
  return tex(640, sub ? 200 : 150, (c) => {
    const h = sub ? 160 : 110;
    rrect(c, 10, 10, 620, h, 26);
    fillStroke(c, '#ffffff', 8);
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 58px Inter';
    c.fillText(text, 320, sub ? 70 : 65);
    if (sub) {
      c.font = '700 34px Inter';
      c.fillText(sub, 320, 128);
    }
  });
}

/** Space with stars, for the globe shot. */
export function stars() {
  return tex(1920, 1080, (c) => {
    const g = c.createRadialGradient(960, 540, 100, 960, 540, 1100);
    g.addColorStop(0, '#0e1a2e');
    g.addColorStop(1, '#03050a');
    c.fillStyle = g;
    c.fillRect(0, 0, 1920, 1080);
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 260; i++) {
      c.globalAlpha = 0.3 + r() * 0.7;
      c.beginPath();
      c.arc(r() * 1920, r() * 1080, r() * 2.4 + 0.5, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  });
}

/** The AI economy as a globe of circuitry: green continents of chips on dark glass. */
export function circuitGlobe(cracked: boolean) {
  return tex(1024, 512, (c) => {
    c.fillStyle = '#0a2a1c';
    c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = '#38ff7a';
    c.lineWidth = 4;
    let s = 3;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) {
      let x = r() * 1024;
      let y = r() * 512;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        if (r() < 0.5) x += (r() - 0.5) * 140;
        else y += (r() - 0.5) * 90;
        c.lineTo(x, y);
      }
      c.stroke();
      c.fillStyle = '#9dffbc';
      c.fillRect(x - 6, y - 6, 12, 12);
    }
    if (cracked) {
      c.strokeStyle = '#ff3040';
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(512, 0);
      for (const [x, y] of [[470, 90], [560, 170], [480, 260], [590, 350], [520, 440], [560, 512]]) c.lineTo(x, y);
      c.stroke();
    }
  });
}

/** A green circuit board, the race's backdrop. */
export function circuitBoard() {
  return tex(2048, 1152, (c) => {
    c.fillStyle = '#073a22';
    c.fillRect(0, 0, 2048, 1152);
    let s = 11;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    c.lineWidth = 6;
    for (let i = 0; i < 160; i++) {
      let x = r() * 2048;
      let y = r() * 1152;
      c.strokeStyle = r() < 0.3 ? '#d9b04a' : '#1f8a4c';
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        if (k % 2) x += (r() - 0.5) * 300;
        else y += (r() - 0.5) * 200;
        c.lineTo(x, y);
      }
      c.stroke();
      c.fillStyle = '#d9b04a';
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 14; i++) {
      const x = r() * 1900;
      const y = r() * 1050;
      rrect(c, x, y, 120, 120, 8);
      fillStroke(c, '#12161a', 6);
      c.fillStyle = '#d9b04a';
      for (let k = 0; k < 5; k++) {
        c.fillRect(x + 14 + k * 22, y - 14, 8, 14);
        c.fillRect(x + 14 + k * 22, y + 120, 8, 14);
      }
    }
    const v = c.createRadialGradient(1024, 576, 200, 1024, 576, 1200);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = v;
    c.fillRect(0, 0, 2048, 1152);
  });
}

/** A swimmer, side view, facing right: a glowing head and a wavy tail at one of 4 phases. The hero wears tiny round
 *  glasses and a miniature black leather jacket; rivals carry a label. A clean mascot, no anatomy. */
const swimCache = new Map<string, THREE.Texture>();
export function swimmer(kind: 'hero' | string, phase: number): THREE.Texture {
  const key = kind + phase;
  const hit = swimCache.get(key);
  if (hit) return hit;
  const hero = kind === 'hero';
  const t = tex(900, 360, (c) => {
    const body = hero ? '#46ff8a' : '#e4e8f0';
    // tail
    c.lineCap = 'round';
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const x = 560 - i * 13;
      const y = 180 + Math.sin(phase * (Math.PI / 2) + i * 0.35) * (6 + i * 1.6);
      pts.push([x, y]);
    }
    for (const [w, col] of [[30, INK], [18, body]] as const) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
    // head
    c.beginPath();
    c.ellipse(660, 180, 130, 100, 0, 0, Math.PI * 2);
    fillStroke(c, body, 10);
    c.beginPath();
    c.ellipse(700, 150, 50, 26, -0.4, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fill();
    if (hero) {
      // the jacket: a black collar band round the back of the head with a zip
      c.save();
      c.beginPath();
      c.ellipse(660, 180, 130, 100, 0, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#16161c';
      c.fillRect(520, 60, 70, 240);
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.fillRect(534, 70, 8, 220);
      c.restore();
      // the eye and the tiny round glasses
      circle(c, 735, 160, 20, '#ffffff', 5);
      circle(c, 740, 162, 9, INK, 0.01);
      c.beginPath();
      c.arc(735, 160, 34, 0, Math.PI * 2);
      c.lineWidth = 8;
      c.strokeStyle = INK;
      c.stroke();
      c.beginPath();
      c.moveTo(701, 160);
      c.lineTo(640, 150);
      c.stroke();
      // a confident smile
      c.beginPath();
      c.arc(735, 205, 26, 0.2, Math.PI - 0.6);
      c.lineWidth = 7;
      c.stroke();
    } else {
      circle(c, 735, 160, 18, '#ffffff', 5);
      circle(c, 738, 163, 8, INK, 0.01);
      // the label on the body
      rrect(c, 580, 150, 160, 64, 30);
      fillStroke(c, '#20222c', 6);
      c.fillStyle = '#ffffff';
      c.font = '900 40px Inter';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(kind, 660, 184);
    }
  });
  swimCache.set(key, t);
  return t;
}

/** The golden silicon-wafer egg: a gold disc of square dies with a shine. */
export function waferEgg() {
  return tex(1024, 1024, (c) => {
    const g = c.createRadialGradient(420, 380, 60, 512, 512, 500);
    g.addColorStop(0, '#fff2b0');
    g.addColorStop(0.5, '#e8b83c');
    g.addColorStop(1, '#a8741c');
    c.beginPath();
    c.arc(512, 512, 480, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(90,60,10,0.45)';
    c.lineWidth = 4;
    for (let x = 32; x < 1024; x += 64) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 1024);
      c.stroke();
      c.beginPath();
      c.moveTo(0, x);
      c.lineTo(1024, x);
      c.stroke();
    }
    c.restore();
    c.beginPath();
    c.arc(512, 512, 480, 0, Math.PI * 2);
    c.lineWidth = 14;
    c.strokeStyle = INK;
    c.stroke();
  });
}

/** A soft round glow (additive), for the globe, the egg and the hero. */
export function glow(color: string) {
  return tex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    const col = new THREE.Color(color);
    const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
    g.addColorStop(0, `rgba(${rgb},0.9)`);
    g.addColorStop(0.4, `rgba(${rgb},0.35)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

/** A $1 bill (cartoon, no real design copied). */
export function dollarBill() {
  return tex(640, 272, (c) => {
    c.fillStyle = '#e4ecd2';
    c.fillRect(0, 0, 640, 272);
    c.strokeStyle = '#2e6b3a';
    c.lineWidth = 14;
    c.strokeRect(10, 10, 620, 252);
    c.lineWidth = 3;
    c.strokeRect(30, 30, 580, 212);
    c.fillStyle = '#2e6b3a';
    c.font = '900 120px Inter';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('$1', 320, 128);
    c.font = '900 34px Inter';
    c.fillText('ONE DOLLAR', 320, 218);
    for (const x of [80, 560]) {
      c.beginPath();
      c.arc(x, 136, 44, 0, Math.PI * 2);
      c.stroke();
      c.font = '900 56px Inter';
      c.fillText('1', x, 140);
    }
  });
}
