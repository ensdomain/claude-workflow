// Sets and props for Chapter 4, "The Bet Nobody Saw" (2004 to 2024): the wardrobe, the code screen, science tiles,
// charts (profits, the 2008 stock fall, market cap), the newspaper, speech bubbles, a 2012 graphics card, a Toronto
// lab, the contest leaderboard, a chat window, plain name tiles, a flat chip, the skyline, the cracking floor.
// The look from here on: flat and premium. Solid fills, clean sans type, thin rules; no glows, no halos.
import * as THREE from 'three';
import { P, canvasTex, line, part } from './toon';

const INKC = '#16161c';
const PAPER = '#e9e4d8'; // paper and light text stay below the bloom threshold
const cache = new Map<string, THREE.Texture>();
function once(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) cache.set(key, (t = make()));
  return t;
}
function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = 'center') {
  c.font = font;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.fillText(s, x, y);
}
function rect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string, r = 0) {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

/** A keynote stage: charcoal wall, tall flat panels, a thin accent rule (2048 x 1152). */
export function stageBG() {
  return once('stageBG', () =>
    canvasTex(2048, 1152, (c) => {
      rect(c, 0, 0, 2048, 1152, '#1c1d22');
      for (let i = 0; i < 9; i++) rect(c, 70 + i * 220, 120, 190, 760, i % 2 ? '#24252c' : '#22232a', 6);
      rect(c, 0, 880, 2048, 6, '#76b900');
      rect(c, 0, 886, 2048, 266, '#141418');
    }),
  );
}
/** A closet: a rail, hangers, a few jackets; flat (2048 x 1152). */
export function closetBG() {
  return once('closetBG', () =>
    canvasTex(2048, 1152, (c) => {
      rect(c, 0, 0, 2048, 1152, '#cfc6b4');
      rect(c, 200, 120, 1648, 860, '#b8ad98', 10);
      line(c, 'M240,240 L1808,240', 14, '#6a6258');
      const cols = ['#55688a', '#55688a', '#8a8478', '#55688a', '#2a2a30', '#6a5a44'];
      cols.forEach((col, i) => {
        const x = 380 + i * 250;
        line(c, `M${x},240 l0,30 M${x - 80},320 L${x},270 L${x + 80},320`, 6, '#4a443c');
        part(c, P(`M${x - 95},320 L${x + 95},320 L${x + 110},900 L${x - 110},900 Z`), col, { band: 30, ink: 6 });
        line(c, `M${x},330 L${x},900`, 4, '#00000033');
      });
      rect(c, 0, 980, 2048, 172, '#8a7a62');
    }),
  );
}

/** A flat modern monitor bezel with a hole for a live screen (1100 x 800). */
export function monitor() {
  return once('monitor', () =>
    canvasTex(1100, 800, (c) => {
      rect(c, 30, 20, 1040, 620, '#1a1a1e', 26);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      rect(c, 70, 60, 960, 540, '#000', 6);
      c.restore();
      rect(c, 480, 640, 140, 90, '#2a2a30');
      rect(c, 360, 730, 380, 26, '#2a2a30', 10);
    }),
  );
}
/** The code editor, typing (k 0-1): CUDA-style C, flat dark theme. */
export function drawCode(c: CanvasRenderingContext2D, w: number, h: number, k: number) {
  rect(c, 0, 0, w, h, '#17181d');
  rect(c, 0, 0, w, h * 0.08, '#202128');
  text(c, 'heavy_math.cu', w * 0.04, h * 0.04, `600 ${h * 0.035}px Inter`, '#9a9ca8', 'left');
  const lines: [string, string][] = [
    ['// any kind of heavy math, on a gaming chip', '#6a7a6a'],
    ['__global__ void solve(float *x, int n) {', '#c8a0e8'],
    ['  int i = blockIdx.x * blockDim.x + threadIdx.x;', '#d8dae0'],
    ['  if (i < n) x[i] = x[i] * x[i] + 1.0f;', '#d8dae0'],
    ['}', '#c8a0e8'],
    ['', ''],
    ['solve<<<4096, 256>>>(data, n);  // a million threads', '#8ac8e8'],
  ];
  const total = lines.reduce((s, l) => s + l[0].length, 0);
  let left = Math.floor(total * k);
  c.font = `500 ${h * 0.05}px "Consolas", "Courier New", monospace`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  lines.forEach(([s, col], i) => {
    const show = s.slice(0, Math.max(0, left));
    left -= s.length;
    c.fillStyle = '#4a4c58';
    c.fillText(String(i + 1).padStart(2, ' '), w * 0.03, h * (0.17 + i * 0.11));
    c.fillStyle = col;
    c.fillText(show, w * 0.09, h * (0.17 + i * 0.11));
  });
}

/** A science tile: flat icon, one word (700 x 800). */
export function scienceTile(kind: 'MEDICINE' | 'PHYSICS' | 'WEATHER') {
  return once('sci:' + kind, () =>
    canvasTex(700, 800, (c) => {
      const col = { MEDICINE: '#d8505a', PHYSICS: '#4a7ad8', WEATHER: '#3aa88a' }[kind];
      rect(c, 20, 20, 660, 760, PAPER, 30);
      rect(c, 20, 20, 660, 14, col, 6);
      c.strokeStyle = col;
      c.lineWidth = 16;
      c.lineCap = 'round';
      if (kind === 'MEDICINE') {
        for (const ph of [0, Math.PI]) {
          c.beginPath();
          for (let y = 0; y <= 360; y += 6) {
            const x = 350 + Math.sin(y / 360 * Math.PI * 2.5 + ph) * 110;
            y ? c.lineTo(x, 110 + y) : c.moveTo(x, 110 + y);
          }
          c.stroke();
        }
        c.lineWidth = 8;
        for (let y = 20; y < 360; y += 36) {
          const a = Math.sin(y / 360 * Math.PI * 2.5) * 110;
          c.beginPath();
          c.moveTo(350 + a, 110 + y);
          c.lineTo(350 - a, 110 + y);
          c.stroke();
        }
      } else if (kind === 'PHYSICS') {
        for (const r of [0, 1.05, 2.1]) {
          c.save();
          c.translate(350, 300);
          c.rotate(r);
          c.beginPath();
          c.ellipse(0, 0, 200, 70, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }
        rect(c, 325, 275, 50, 50, col, 25);
      } else {
        c.beginPath();
        c.arc(270, 290, 90, Math.PI * 0.9, Math.PI * 1.9);
        c.arc(400, 270, 110, Math.PI * 1.1, Math.PI * 0.1);
        c.lineTo(520, 360);
        c.lineTo(200, 360);
        c.closePath();
        c.stroke();
        for (let i = 0; i < 4; i++) line(c, `M${220 + i * 90},420 l-24,60`, 12, col);
      }
      text(c, kind, 350, 640, '800 70px Inter', INKC);
    }),
  );
}

/** A flat bar chart, bars growing to k (0-1). vals 0-1. */
export function drawBars(c: CanvasRenderingContext2D, w: number, h: number, title: string, labels: string[], vals: number[], k: number, cols: string[]) {
  rect(c, 0, 0, w, h, '#1a1b21');
  text(c, title, w * 0.06, h * 0.1, `800 ${h * 0.065}px Inter`, '#e2e2e6', 'left');
  rect(c, w * 0.06, h * 0.86, w * 0.88, 3, '#4a4c56');
  const n = vals.length, bw = (w * 0.8) / n;
  vals.forEach((v, i) => {
    const e = Math.min(1, Math.max(0, k * n - i));
    const bh = h * 0.62 * Math.abs(v) * e;
    const x = w * 0.1 + i * bw;
    rect(c, x, v >= 0 ? h * 0.86 - bh : h * 0.86, bw * 0.62, bh, cols[i % cols.length]);
    text(c, labels[i], x + bw * 0.31, h * 0.93, `600 ${h * 0.04}px Inter`, '#9a9ca8');
  });
}
/** A flat line chart drawn up to k (0-1); pts are [0-1 x, 0-1 y]; optional marks [x index, label]. */
export function drawLine(c: CanvasRenderingContext2D, w: number, h: number, title: string, pts: [number, number][], k: number, col: string, marks: [number, string][] = []) {
  rect(c, 0, 0, w, h, '#1a1b21');
  text(c, title, w * 0.06, h * 0.1, `800 ${h * 0.065}px Inter`, '#e2e2e6', 'left');
  for (let i = 0; i < 4; i++) rect(c, w * 0.06, h * (0.25 + i * 0.2), w * 0.88, 1.5, '#2c2e36');
  const X = (u: number) => w * 0.06 + u * w * 0.88;
  const Y = (v: number) => h * 0.86 - v * h * 0.62;
  const upto = k * (pts.length - 1);
  c.strokeStyle = col;
  c.lineWidth = h * 0.012;
  c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i <= Math.floor(upto); i++) (i ? c.lineTo : c.moveTo).call(c, X(pts[i][0]), Y(pts[i][1]));
  const j = Math.floor(upto), f = upto - j;
  let end = pts[j];
  if (j < pts.length - 1) {
    end = [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f];
    c.lineTo(X(end[0]), Y(end[1]));
  }
  c.stroke();
  rect(c, X(end[0]) - h * 0.018, Y(end[1]) - h * 0.018, h * 0.036, h * 0.036, col, h * 0.018);
  for (const [i, label] of marks) {
    if (i > upto + 0.01) continue;
    const [u, v] = pts[i];
    rect(c, X(u) - 1, Y(v) - h * 0.1, 2, h * 0.07, '#9a9ca8');
    text(c, label, X(u), Y(v) - h * 0.13, `800 ${h * 0.05}px Inter`, '#e2e2e6');
  }
}

/** A newspaper front page, 2008 (900 x 1100). */
export function newspaper() {
  return once('newspaper', () =>
    canvasTex(900, 1100, (c) => {
      rect(c, 20, 20, 860, 1060, '#dcd6c8');
      text(c, 'THE DAILY LEDGER', 450, 90, '900 64px Georgia, serif', INKC);
      rect(c, 60, 130, 780, 4, INKC);
      text(c, 'SEPTEMBER 2008', 450, 160, '600 28px Georgia, serif', '#4a4a50');
      text(c, 'MARKETS', 450, 270, '900 130px Georgia, serif', INKC);
      text(c, 'IN FREEFALL', 450, 400, '900 110px Georgia, serif', INKC);
      rect(c, 60, 470, 780, 3, INKC);
      for (let col = 0; col < 3; col++) for (let y = 510; y < 1040; y += 30) rect(c, 70 + col * 265, y, 230 - ((y * 7 + col * 13) % 60), 10, '#8a8680');
    }),
  );
}
/** A flat speech bubble (900 x 420). */
export function bubble(s: string, tailRight = false) {
  return once('bubble:' + s + tailRight, () =>
    canvasTex(900, 420, (c) => {
      rect(c, 20, 20, 860, 300, PAPER, 60);
      c.fillStyle = PAPER;
      c.beginPath();
      const x = tailRight ? 640 : 260;
      c.moveTo(x - 50, 300);
      c.lineTo(x + (tailRight ? 80 : -80), 400);
      c.lineTo(x + 50, 300);
      c.fill();
      text(c, s, 450, 170, '800 84px Inter', INKC);
    }),
  );
}

/** A 2012 graphics card, side on (1200 x 420). */
export function gpuCard() {
  return once('gpuCard', () =>
    canvasTex(1200, 420, (c) => {
      rect(c, 40, 60, 1080, 260, '#26272e', 18);
      rect(c, 40, 60, 1080, 12, '#76b900', 6);
      for (const x of [300, 760]) {
        c.fillStyle = '#16161a';
        c.beginPath();
        c.arc(x, 190, 105, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#3a3c44';
        c.lineWidth = 8;
        for (let a = 0; a < 7; a++) {
          c.beginPath();
          c.moveTo(x, 190);
          c.arc(x, 190, 95, a * 0.9, a * 0.9 + 0.4);
          c.stroke();
        }
      }
      rect(c, 140, 320, 700, 40, '#b89a3a', 4); // the gold edge connector
      for (let x = 150; x < 830; x += 22) rect(c, x, 330, 12, 30, '#8a7224');
      rect(c, 1120, 40, 40, 330, '#8a8e96', 4); // the bracket
    }),
  );
}
/** A university lab at night: a window onto a snowy city, a whiteboard with a network diagram (2048 x 1152). */
export function labBG() {
  return once('labBG', () =>
    canvasTex(2048, 1152, (c) => {
      rect(c, 0, 0, 2048, 1152, '#3a4050');
      rect(c, 120, 140, 700, 540, '#1a2438', 8);
      for (let i = 0; i < 12; i++) rect(c, 140 + i * 56, 680 - (100 + ((i * 53) % 220)), 46, 100 + ((i * 53) % 220), '#262e44');
      for (let i = 0; i < 40; i++) rect(c, 140 + ((i * 97) % 660), 160 + ((i * 61) % 480), 4, 4, '#c8d0e0');
      line(c, 'M470,140 L470,680 M120,410 L820,410', 10, '#2a2e3a');
      rect(c, 980, 160, 940, 560, '#d8dbe0', 10);
      const layers = [3, 5, 5, 2];
      const pos = layers.map((n, li) => Array.from({ length: n }, (_, i) => [1100 + li * 230, 440 + (i - (n - 1) / 2) * 90] as [number, number]));
      c.strokeStyle = '#5a6a8a';
      c.lineWidth = 3;
      for (let li = 0; li < 3; li++) for (const a of pos[li]) for (const b of pos[li + 1]) {
        c.beginPath();
        c.moveTo(a[0], a[1]);
        c.lineTo(b[0], b[1]);
        c.stroke();
      }
      pos.flat().forEach(([x, y], i) => rect(c, x - 20, y - 20, 40, 40, ['#d8505a', '#4a7ad8', '#3aa88a', '#d89a3a'][i % 4], 20));
      rect(c, 0, 900, 2048, 252, '#2a2e38');
    }),
  );
}
/** The 2012 contest leaderboard (top-5 error, lower is better), drawn to k. */
export function drawBoard(c: CanvasRenderingContext2D, w: number, h: number, k: number) {
  rect(c, 0, 0, w, h, '#1a1b21');
  text(c, 'IMAGE RECOGNITION CONTEST · 2012', w * 0.06, h * 0.1, `800 ${h * 0.058}px Inter`, '#e2e2e6', 'left');
  text(c, 'ERROR RATE (LOWER WINS)', w * 0.06, h * 0.18, `600 ${h * 0.04}px Inter`, '#8a8c98', 'left');
  const rows: [string, number, string][] = [['ALEXNET', 15.3, '#76b900'], ['2ND PLACE', 26.2, '#6a6e7a'], ['3RD PLACE', 27.0, '#6a6e7a'], ['4TH PLACE', 29.6, '#6a6e7a']];
  rows.forEach(([name, v, col], i) => {
    const y = h * (0.32 + i * 0.15);
    const e = Math.min(1, Math.max(0, k * 1.3 - i * 0.1));
    rect(c, w * 0.32, y - h * 0.045, w * 0.55 * (v / 30) * e, h * 0.09, col, 4);
    text(c, name, w * 0.06, y, `800 ${h * 0.05}px Inter`, i ? '#b8bcc6' : '#a8e05a', 'left');
    if (e >= 1) text(c, v.toFixed(1) + '%', w * 0.34 + w * 0.55 * (v / 30), y, `800 ${h * 0.05}px Inter`, '#e2e2e6', 'left');
  });
}
/** A generic chat window: a question, then an answer typing out (k 0-1). No product branding. */
export function drawChat(c: CanvasRenderingContext2D, w: number, h: number, k: number) {
  rect(c, 0, 0, w, h, '#202127');
  rect(c, 0, 0, w, h * 0.09, '#2a2b32');
  text(c, 'New chat', w * 0.5, h * 0.045, `600 ${h * 0.038}px Inter`, '#b8bac4');
  const q = 'Can you explain this to me like I am five?';
  rect(c, w * 0.42, h * 0.15, w * 0.52, h * 0.12, '#3a3c46', h * 0.04);
  text(c, q, w * 0.44, h * 0.21, `500 ${h * 0.034}px Inter`, '#e2e2e6', 'left');
  const a = 'Sure! Imagine a giant library that read every book, and now it can talk back...';
  const shown = a.slice(0, Math.floor(a.length * k));
  c.font = `500 ${h * 0.04}px Inter`;
  c.fillStyle = '#d8dae0';
  c.textAlign = 'left';
  const words = shown.split(' ');
  let ln = '', y = h * 0.4;
  for (const wd of words) {
    if (c.measureText(ln + wd).width > w * 0.82) {
      c.fillText(ln, w * 0.08, y);
      ln = '';
      y += h * 0.065;
    }
    ln += wd + ' ';
  }
  c.fillText(ln, w * 0.08, y);
  if (k < 1 && Math.floor(k * 40) % 2) rect(c, w * 0.08 + c.measureText(ln).width, y - h * 0.02, h * 0.02, h * 0.04, '#d8dae0');
  rect(c, w * 0.06, h * 0.84, w * 0.88, h * 0.1, '#2e2f37', h * 0.05);
}
/** A plain name tile: a company or a person as a name only, no logos (900 x 300). */
export function nameTile(name: string, col: string) {
  return once('tile:' + name, () =>
    canvasTex(900, 300, (c) => {
      rect(c, 10, 10, 880, 280, PAPER, 24);
      rect(c, 10, 10, 18, 280, col, 6);
      text(c, name, 470, 150, '800 92px Inter', INKC);
    }),
  );
}
/** A flat chip, no sheen (700 x 700). */
export function flatChip(label: string, col = '#2a3a2e') {
  return once('fchip:' + label + col, () =>
    canvasTex(700, 700, (c) => {
      for (let i = 0; i < 12; i++) {
        const k = 110 + i * 40;
        for (const [x, y, w, h] of [[k, 40, 16, 60], [k, 600, 16, 60], [40, k, 60, 16], [600, k, 60, 16]]) rect(c, x, y, w, h, '#a89a6a');
      }
      rect(c, 90, 90, 520, 520, '#22232a', 20);
      rect(c, 190, 190, 320, 320, col, 10);
      c.strokeStyle = '#ffffff22';
      c.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.moveTo(210 + i * 34, 210);
        c.lineTo(210 + i * 34, 490);
        c.stroke();
      }
      text(c, label, 350, 560, '800 40px Inter', '#c8cad2');
    }),
  );
}
/** A rooftop at dusk over a flat skyline (2048 x 1152). */
export function skylineBG() {
  return once('skylineBG', () =>
    canvasTex(2048, 1152, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 900);
      g.addColorStop(0, '#2a3456');
      g.addColorStop(1, '#c8866a');
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 1152);
      for (let i = 0; i < 26; i++) {
        const x = i * 80, hh = 160 + ((i * 97) % 380);
        rect(c, x, 900 - hh, 70, hh, i % 3 ? '#1e2236' : '#262a40');
        for (let y = 900 - hh + 20; y < 880; y += 34) for (let xx = x + 10; xx < x + 60; xx += 20) if ((xx * 3 + y) % 7 < 3) rect(c, xx, y, 8, 12, '#d8b878');
      }
      rect(c, 0, 900, 2048, 252, '#3a3a44');
    }),
  );
}
/** The floor, cracking (k 0-1) (1600 x 1000), seen from above. */
export function crackedFloor(k: number) {
  const step = Math.round(k * 8);
  return once('crack:' + step, () =>
    canvasTex(1600, 1000, (c) => {
      rect(c, 0, 0, 1600, 1000, '#3a3a44');
      for (let x = 0; x < 1600; x += 200) line(c, `M${x},0 L${x},1000`, 3, '#2a2a32');
      for (let y = 0; y < 1000; y += 200) line(c, `M0,${y} L1600,${y}`, 3, '#2a2a32');
      const cracks = ['M800,500 L700,380 L640,180 L560,0', 'M800,500 L930,420 L1180,400 L1600,300', 'M800,500 L880,640 L860,820 L920,1000',
        'M800,500 L620,560 L380,540 L0,640', 'M700,380 L520,330 L300,120', 'M880,640 L1100,760 L1400,1000', 'M620,560 L560,760 L420,1000', 'M930,420 L1040,200 L1060,0'];
      cracks.slice(0, step).forEach((d) => line(c, d, 14, '#0a0a0e'));
      if (step >= 6) {
        c.fillStyle = '#0a0a0e';
        c.beginPath();
        c.moveTo(700, 380);
        c.lineTo(930, 420);
        c.lineTo(880, 640);
        c.lineTo(620, 560);
        c.closePath();
        c.fill();
      }
    }),
  );
}
