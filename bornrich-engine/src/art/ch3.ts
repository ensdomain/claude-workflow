// Sets and props for Chapter 3, "The First Chip": the NV1's curved patches against the industry's triangles, the
// returned boxes, the console contract, a Tokyo meeting room, the staff wall (100 to 40), the emulator cabinet,
// the benchmark race, and the word "GPU". Generic shapes and plain text only: no logos.
import * as THREE from 'three';
import { P, canvasTex, inside, line, part, soft } from './toon';

const cache = new Map<string, THREE.Texture>();
function once(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) cache.set(key, (t = make()));
  return t;
}
function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = 'center') {
  c.font = font;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.fillText(s, x, y);
}
function panel(c: CanvasRenderingContext2D, w: number, h: number, title: string, col: string) {
  part(c, P(`M20,20 L${w - 20},20 L${w - 20},${h - 20} L20,${h - 20} Z`), '#10141e', { band: 0, ink: 8 });
  text(c, title, w / 2, 80, '900 56px Inter', col);
}

/** The NV1's idea: a curved (quadratic) patch, a smooth bulging grid (1000 x 1000). */
export function quadPatch() {
  return once('quadPatch', () =>
    canvasTex(1000, 1000, (c) => {
      panel(c, 1000, 1000, 'CURVES', '#ffd24a');
      const pt = (u: number, v: number) => {
        const bulge = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
        return [180 + u * 640 + (v - 0.5) * 120 * bulge, 260 + v * 600 - 160 * bulge];
      };
      c.strokeStyle = '#ffd24a';
      c.lineWidth = 5;
      for (let i = 0; i <= 10; i++) {
        for (const dir of [0, 1]) {
          c.beginPath();
          for (let j = 0; j <= 40; j++) {
            const [x, y] = dir ? pt(i / 10, j / 40) : pt(j / 40, i / 10);
            j ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.stroke();
        }
      }
      glow(c, 500, 450, 300, 'rgba(255,210,74,0.18)');
    }),
  );
}
/** The industry's way: everything from triangles (1000 x 1000). */
export function triMesh() {
  return once('triMesh', () =>
    canvasTex(1000, 1000, (c) => {
      panel(c, 1000, 1000, 'TRIANGLES', '#46d8ff');
      c.strokeStyle = '#46d8ff';
      c.lineWidth = 5;
      const n = 8, s = 640 / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = 180 + i * s, y = 220 + j * s;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + s, y);
          c.lineTo(x, y + s);
          c.closePath();
          c.moveTo(x + s, y);
          c.lineTo(x + s, y + s);
          c.lineTo(x, y + s);
          c.stroke();
        }
      glow(c, 500, 540, 300, 'rgba(70,216,255,0.18)');
    }),
  );
}
/** A plain announcement card: the new standard (1000 x 600). */
export function standardCard(name: string) {
  return once('std:' + name, () =>
    canvasTex(1000, 600, (c) => {
      part(c, P('M20,20 L980,20 L980,580 L20,580 Z'), '#f2f0ea', { band: 0, ink: 8 });
      c.fillStyle = '#2a4a8a';
      c.fillRect(20, 20, 960, 110);
      text(c, 'NEW 3D STANDARD', 500, 76, '900 54px Inter', '#ffffff');
      text(c, name, 500, 300, '900 150px Inter', '#1a1e2a');
      text(c, 'built on triangles', 500, 470, 'italic 600 52px Georgia, serif', '#4a4a50');
    }),
  );
}

/** A retail graphics-card box (600 x 700), optionally stamped RETURNED. */
export function cardBox(name: string, stamp = false) {
  return once('box:' + name + stamp, () =>
    canvasTex(600, 700, (c) => {
      const b = P('M40,40 L560,40 L560,660 L40,660 Z');
      part(c, b, '#2a2a3a', { band: 40, ink: 8, top: 40, bottom: 660, hi: 0.3, rim: 6 });
      inside(c, b, () => {
        const g = c.createLinearGradient(40, 200, 560, 500);
        g.addColorStop(0, '#46a86a');
        g.addColorStop(1, '#1a4a3a');
        c.fillStyle = g;
        c.fillRect(40, 200, 520, 280);
        line(c, 'M60,460 C200,260 380,420 540,220', 10, '#ffd24a', 0.9);
      });
      text(c, name, 300, 120, `900 ${name.length > 4 ? 84 : 110}px Inter`, '#ffffff');
      text(c, '3D ACCELERATOR', 300, 560, '800 30px Inter', '#c8c8d0');
      if (stamp) {
        c.save();
        c.translate(300, 360);
        c.rotate(-0.35);
        c.strokeStyle = '#e8303a';
        c.lineWidth = 14;
        c.strokeRect(-250, -70, 500, 140);
        text(c, 'RETURNED', 0, 4, '900 92px Inter', '#e8303a');
        c.restore();
      }
    }),
  );
}

/** The console contract (800 x 1000): 'open', 'void' (cancel, crossed) or 'paid' (a stamp). */
export function contract(state: 'open' | 'void' | 'paid') {
  return once('contract:' + state, () =>
    canvasTex(800, 1000, (c) => {
      part(c, P('M40,30 L760,30 L760,970 L40,970 Z'), '#e2dccb', { band: 0, ink: 7 });
      text(c, 'CONTRACT', 400, 110, '900 72px Georgia, serif', '#1a1e2a');
      text(c, 'Graphics chip · next console', 400, 180, 'italic 500 36px Georgia, serif', '#4a4a50');
      for (let y = 260; y < 800; y += 44) line(c, `M100,${y} L${y % 3 ? 700 : 560},${y}`, 4, '#6a6a70', 0.6);
      line(c, 'M120,880 C180,840 220,900 300,860', 5, '#1a2a6a');
      line(c, 'M480,880 C540,850 600,900 680,860', 5, '#1a2a6a');
      if (state === 'void') line(c, 'M80,240 L720,900 M720,240 L80,900', 22, '#e8303a', 0.9);
      if (state === 'paid') {
        c.save();
        c.translate(400, 560);
        c.rotate(-0.25);
        c.strokeStyle = '#1e9a4a';
        c.lineWidth = 14;
        c.strokeRect(-300, -100, 600, 200);
        text(c, 'PAID', 0, -20, '900 110px Inter', '#1e9a4a');
        text(c, '$5,000,000', 0, 60, '900 54px Inter', '#1e9a4a');
        c.restore();
      }
    }),
  );
}

/** A Tokyo meeting room (2048 x 1152): paper screens, a city at dusk through the glass, a long table's far end. */
export function tokyoRoomBG() {
  return once('tokyoRoomBG', () =>
    canvasTex(2048, 1152, (c) => {
      c.fillStyle = '#d8ccb0';
      c.fillRect(0, 0, 2048, 1152);
      const win = P('M560,140 L1488,140 L1488,640 L560,640 Z');
      part(c, win, '#2a2a4a', { band: 0, ink: 10 });
      inside(c, win, () => {
        const g = c.createLinearGradient(0, 140, 0, 640);
        g.addColorStop(0, '#3a3a7a');
        g.addColorStop(1, '#e88a5a');
        c.fillStyle = g;
        c.fillRect(560, 140, 928, 500);
        for (let i = 0; i < 18; i++) {
          const x = 560 + i * 54, h = 120 + ((i * 73) % 260);
          c.fillStyle = '#1a1a30';
          c.fillRect(x, 640 - h, 44, h);
          for (let y = 640 - h + 14; y < 630; y += 26) soft(c, x + 12 + ((y * 7) % 20), y, 4, 3, '#ffe08a', 0.8, 0);
        }
      });
      line(c, 'M1024,140 L1024,640', 10);
      // paper screens either side
      for (const x0 of [60, 1560]) {
        part(c, P(`M${x0},120 L${x0 + 430},120 L${x0 + 430},900 L${x0},900 Z`), '#f0e6cc', { band: 0, ink: 8 });
        for (let x = x0 + 86; x < x0 + 430; x += 86) line(c, `M${x},120 L${x},900`, 6, '#5a4026');
        for (let y = 250; y < 900; y += 130) line(c, `M${x0},${y} L${x0 + 430},${y}`, 6, '#5a4026');
      }
      c.fillStyle = '#5a4026';
      c.fillRect(0, 900, 2048, 252);
    }),
  );
}

/** The staff wall: 100 small figures, `n` of them still lit (1400 x 1000). */
export function staffGrid(n: number) {
  return once('staff:' + n, () =>
    canvasTex(1400, 1000, (c) => {
      c.fillStyle = '#141824';
      c.fillRect(0, 0, 1400, 1000);
      for (let i = 0; i < 100; i++) {
        const x = 160 + (i % 10) * 120, y = 120 + Math.floor(i / 10) * 86;
        const on = i < n;
        const col = on ? ['#ffd24a', '#46d8ff', '#ff8a5a', '#9aff8a'][i % 4] : '#2e3240';
        soft(c, x, y - 14, 15, 15, col, 1, 0); // head
        c.fillStyle = col;
        c.beginPath();
        c.roundRect(x - 22, y + 4, 44, 36, 14);
        c.fill(); // shoulders
      }
    }),
  );
}

/** A late-90s emulation cabinet (900 x 1300): racks, blinking lights (`t` moves them), a label. */
export function emulator(t: number) {
  const step = Math.floor(t * 6) % 8;
  return once('emu:' + step, () =>
    canvasTex(900, 1300, (c) => {
      part(c, P('M60,40 L840,40 L840,1260 L60,1260 Z'), '#3a3e48', { band: 60, ink: 9, top: 40, bottom: 1260, hi: 0.3, rim: 6 });
      text(c, 'CHIP EMULATOR', 450, 110, '900 54px Inter', '#d8dce4');
      for (let r = 0; r < 8; r++) {
        const y = 180 + r * 130;
        part(c, P(`M110,${y} L790,${y} L790,${y + 100} L110,${y + 100} Z`), '#20232a', { band: 0, ink: 5 });
        for (let k = 0; k < 16; k++) {
          const on = (k * 7 + r * 3 + step) % 5 < 2;
          soft(c, 150 + k * 40, y + 50, 7, 7, on ? (r % 3 ? '#46ff8a' : '#ffb04a') : '#2a3a2e', 1, on ? 4 : 0);
        }
      }
    }),
  );
}

/** A benchmark race, drawn live: bars grow, ours wins at k = 1. */
export function drawBench(c: CanvasRenderingContext2D, w: number, h: number, k: number) {
  c.fillStyle = '#10141e';
  c.fillRect(0, 0, w, h);
  c.font = `900 ${h * 0.07}px Inter`;
  c.fillStyle = '#d8dce4';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('3D SPEED, 1997', w * 0.05, h * 0.1);
  const rows: [string, number, string][] = [['CHIP A', 0.52, '#6a6e7a'], ['CHIP B', 0.61, '#6a6e7a'], ['CHIP C', 0.7, '#6a6e7a'], ['RIVA 128', 0.95, '#46ff8a']];
  rows.forEach(([name, v, col], i) => {
    const y = h * (0.26 + i * 0.18);
    const e = Math.min(1, k * (1.4 - i * 0.1));
    c.fillStyle = col;
    c.fillRect(w * 0.3, y - h * 0.05, w * 0.62 * v * e, h * 0.1);
    c.fillStyle = i === 3 ? '#46ff8a' : '#c8ccd4';
    c.font = `800 ${h * 0.055}px Inter`;
    c.fillText(name, w * 0.05, y);
  });
}

/** The word, big: GPU (1600 x 700). */
export function gpuWord() {
  return once('gpuWord', () =>
    canvasTex(1600, 700, (c) => {
      glow(c, 800, 350, 700, 'rgba(70,255,138,0.35)');
      c.font = '900 380px Inter';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 22;
      c.strokeStyle = '#0c1a10';
      c.strokeText('GPU', 800, 360);
      c.fillStyle = '#eafff0';
      c.fillText('GPU', 800, 360);
    }),
  );
}
