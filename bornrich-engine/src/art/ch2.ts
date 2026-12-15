// Sets and props for Chapter 2, "The Denny's Booth": the Oregon classroom chalkboard, table tennis, the diner kitchen,
// order tickets, a CRT with a 1993-style 3D game, chip dies, the night desk, the napkin with the name, the 30-day calendar.
import * as THREE from 'three';
import { INK, P, band, canvasTex, inside, line, mix, part, soft } from './toon';

const cache = new Map<string, THREE.Texture>();
function once(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) cache.set(key, (t = make()));
  return t;
}
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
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

/** A 1970s classroom wall with a chalkboard: GRADE 4, 5 crossed out, an arrow to 6 (2048 x 1152). */
export function classroomBG() {
  return once('classroomBG', () =>
    canvasTex(2048, 1152, (c) => {
      c.fillStyle = '#d8c8a0';
      c.fillRect(0, 0, 2048, 1152);
      const board = P('M260,160 L1790,160 L1790,760 L260,760 Z');
      part(c, board, '#2e4a3a', { band: 0, ink: 10 });
      inside(c, board, () => {
        const r = rng(2);
        c.fillStyle = 'rgba(255,255,255,0.05)';
        for (let i = 0; i < 40; i++) c.fillRect(260 + r() * 1530, 160 + r() * 600, 120 + r() * 200, 8);
        const chalk = (s: string, x: number, y: number, size: number) => text(c, s, x, y, `700 ${size}px "Comic Sans MS", "Segoe Print", cursive`, 'rgba(250,250,240,0.92)');
        chalk('GRADE', 560, 330, 90);
        chalk('4', 820, 330, 110);
        chalk('5', 1040, 330, 110);
        chalk('6', 1290, 330, 130);
        line(c, 'M780,390 L870,270 M1000,390 L1090,270', 10, 'rgba(255,90,90,0.95)');
        line(c, 'M760,470 C900,560 1150,560 1270,440 M1240,450 L1272,436 L1262,470', 8, 'rgba(250,250,240,0.9)');
        chalk('SKIP!', 1020, 600, 80);
        chalk('2 + 2 = 4', 1560, 560, 54);
        chalk('7 × 8 = 56', 1560, 650, 54);
      });
      part(c, P('M240,760 L1810,760 L1810,800 L240,800 Z'), '#8a6a44', { band: 0, ink: 7 });
      soft(c, 400, 780, 40, 8, '#ffffff', 0.9, 1);
      // a clock and a flag
      part(c, P('M1880,120 a80,80 0 1,0 1,0 Z'), '#f8f4ea', { band: 10, ink: 7 });
      c.fillStyle = '#8a5a34';
      c.fillRect(0, 900, 2048, 252);
    }),
  );
}

/** A table-tennis table seen from the end (1400 x 700): green top, white lines, the net. */
export function pingTable() {
  return once('pingTable', () =>
    canvasTex(1400, 700, (c) => {
      part(c, P('M200,250 L1200,250 L1400,520 L0,520 Z'), '#1f6a4a', { band: 0, ink: 8, top: 250, bottom: 520, hi: 0.3 });
      line(c, 'M200,250 L1200,250 L1400,520 L0,520 Z', 8, '#f6f6f0');
      line(c, 'M700,250 L700,520', 5, '#f6f6f0');
      part(c, P('M0,520 L1400,520 L1400,560 L0,560 Z'), '#164a34', { band: 0, ink: 6 });
      line(c, 'M120,560 L100,700 M1280,560 L1300,700', 20, '#2a2a2a');
      // the net across the middle
      part(c, P('M90,330 L1310,330 L1310,390 L90,390 Z'), 'rgba(240,240,240,0.85)', { band: 0, ink: 5 });
      c.strokeStyle = 'rgba(60,60,60,0.5)';
      c.lineWidth = 2;
      for (let x = 100; x < 1310; x += 16) {
        c.beginPath();
        c.moveTo(x, 330);
        c.lineTo(x, 390);
        c.stroke();
      }
    }),
  );
}
/** A paddle (220 x 360). */
export function paddle() {
  return once('paddle', () =>
    canvasTex(220, 360, (c) => {
      part(c, P('M90,220 L130,220 L136,350 L84,350 Z'), '#c8945a', { band: 8, ink: 6 });
      part(c, P('M110,10 C190,10 210,90 210,130 C210,190 160,230 110,230 C60,230 10,190 10,130 C10,90 30,10 110,10 Z'), '#d8303a', { band: 24, ink: 7, rim: 5 });
    }),
  );
}
/** A ball (64 x 64). */
export function ball() {
  return once('ball', () =>
    canvasTex(64, 64, (c) => {
      part(c, P('M32,4 a28,28 0 1,0 1,0 Z'), '#ffffff', { band: 8, ink: 4 });
    }),
  );
}

/** The diner kitchen in the rush: steel, steam, a pass with heat lamps, tickets (2048 x 1152). */
export function kitchenBG() {
  return once('kitchenBG', () =>
    canvasTex(2048, 1152, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 1152);
      g.addColorStop(0, '#8a8e94');
      g.addColorStop(1, '#5a5e64');
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 1152);
      for (let x = 0; x < 2048; x += 120) line(c, `M${x},0 L${x},700`, 3, '#6a6e74', 0.7);
      // the pass: a steel shelf, heat lamps glowing orange, plates waiting
      part(c, P('M120,520 L1928,520 L1928,560 L120,560 Z'), '#c8ccd0', { band: 0, ink: 7, top: 520, bottom: 560, hi: 0.5 });
      for (let x = 300; x < 1900; x += 400) {
        line(c, `M${x},0 L${x},300`, 6, '#3a3a3a');
        part(c, P(`M${x - 90},380 C${x - 80},300 ${x + 80},300 ${x + 90},380 Z`), '#3a3a40', { band: 16, ink: 6 });
        glow(c, x, 420, 260, 'rgba(255,140,40,0.55)');
        for (let k = -1; k <= 1; k += 2) part(c, P(`M${x + k * 70 - 60},510 C${x + k * 70 - 60},494 ${x + k * 70 + 60},494 ${x + k * 70 + 60},510 Z`), '#f6f4ee', { band: 0, ink: 4 });
      }
      // a ticket rail full of orders
      line(c, 'M140,190 L1900,190', 10, '#c8ccd0');
      const r = rng(9);
      for (let x = 180; x < 1880; x += 110 + r() * 30) {
        part(c, P(`M${x},180 L${x + 80},180 L${x + 76},${300 + r() * 40} L${x + 4},${300 + r() * 40} Z`), '#fffbe8', { band: 0, ink: 4 });
        for (let y = 210; y < 290; y += 16) line(c, `M${x + 12},${y} L${x + 50 + r() * 20},${y}`, 3, '#4a4a4a', 0.6);
      }
      // the dish pit: a sink, a tower of plates, steam
      part(c, P('M100,760 L900,760 L900,1152 L100,1152 Z'), '#b8bcc0', { band: 40, ink: 8, top: 760, bottom: 1152, hi: 0.4 });
      for (let i = 0; i < 9; i++) part(c, P(`M${560 - i * 2},${740 - i * 22} C${560 - i * 2},${724 - i * 22} ${760 + i * 2},${724 - i * 22} ${760 + i * 2},${740 - i * 22} L${760 + i * 2},${752 - i * 22} L${560 - i * 2},${752 - i * 22} Z`), '#f6f4ee', { band: 0, ink: 4 });
      for (let i = 0; i < 6; i++) soft(c, 300 + i * 90, 700 - i * 30, 70, 50, '#ffffff', 0.25, 24);
      part(c, P('M1000,800 L1950,800 L1950,1152 L1000,1152 Z'), '#3a3a40', { band: 30, ink: 8 }); // the line
      glow(c, 1400, 820, 400, 'rgba(255,90,30,0.5)');
    }),
  );
}
/** An order ticket, flying (240 x 340). */
export function ticket(seed: number) {
  return once('ticket:' + seed, () =>
    canvasTex(240, 340, (c) => {
      part(c, P('M20,10 L220,10 L220,320 L200,330 L180,320 L160,330 L140,320 L120,330 L100,320 L80,330 L60,320 L40,330 L20,320 Z'), '#e2d6b8', { band: 0, ink: 5 });
      text(c, 'ORDER #' + (40 + seed * 7), 120, 50, '800 26px "Courier New", monospace', '#2a2a2a');
      const r = rng(seed);
      for (let y = 100; y < 300; y += 30) line(c, `M40,${y} L${100 + r() * 90},${y}`, 4, '#4a4a4a', 0.7);
    }),
  );
}

/** A 1990s CRT monitor (1000 x 860); its screen is a separate live card. */
export function crt() {
  return once('crt', () =>
    canvasTex(1000, 860, (c) => {
      part(c, P('M60,40 C60,20 80,10 100,10 L900,10 C920,10 940,20 940,40 L940,700 C940,720 920,730 900,730 L100,730 C80,730 60,720 60,700 Z'), '#d8d2c0', { band: 60, ink: 9, top: 10, bottom: 730, hi: 0.3, rim: 6 });
      c.save();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      c.roundRect(140, 90, 720, 540, 30);
      c.fill(); // a hole: the live screen shows through
      c.restore();
      line(c, 'M140,120 C140,100 150,90 170,90 L830,90 C850,90 860,100 860,120 L860,600 C860,620 850,630 830,630 L170,630 C150,630 140,620 140,600 Z', 8);
      part(c, P('M400,730 L600,730 L640,850 L360,850 Z'), '#c8c2b0', { band: 20, ink: 7 });
      soft(c, 820, 690, 10, 10, '#46ff8a', 1, 2);
    }),
  );
}
/** Draw one frame of an early-90s 3D game onto a live screen: flat-shaded polygons, a horizon, a stutter. */
export function drawGame(c: CanvasRenderingContext2D, w: number, h: number, t: number, stutter: number) {
  const tt = stutter > 0 ? Math.floor(t * (12 - 10 * stutter)) / (12 - 10 * stutter) : t; // a choking frame rate
  const sky = c.createLinearGradient(0, 0, 0, h * 0.5);
  sky.addColorStop(0, '#1a1050');
  sky.addColorStop(1, '#a04aa0');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h * 0.5);
  c.fillStyle = '#20103a';
  c.fillRect(0, h * 0.5, w, h * 0.5);
  // a grid floor rushing toward us
  c.strokeStyle = '#46ff8a';
  c.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const z = ((i + (tt * 3) % 1) / 14) ** 2;
    const y = h * 0.5 + z * h * 0.5;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  for (let k = -8; k <= 8; k++) {
    c.beginPath();
    c.moveTo(w / 2 + k * 8, h * 0.5);
    c.lineTo(w / 2 + k * w * 0.18, h);
    c.stroke();
  }
  // a spinning flat-shaded pyramid
  const a = tt * 1.6;
  const cx = w / 2, cy = h * 0.42, s = h * 0.22;
  const pts = [0, 1, 2, 3].map((i) => [cx + Math.cos(a + (i * Math.PI) / 2) * s, cy + s * 0.5 + Math.sin(a + (i * Math.PI) / 2) * s * 0.3]);
  const top = [cx, cy - s * 0.8];
  const cols = ['#ff6a3a', '#ffd24a', '#3ab0ff', '#d84aff'];
  for (let i = 0; i < 4; i++) {
    const p = pts[i], q = pts[(i + 1) % 4];
    if (Math.sin(a + (i * Math.PI) / 2 + Math.PI / 4) < 0) continue;
    c.fillStyle = cols[i];
    c.beginPath();
    c.moveTo(top[0], top[1]);
    c.lineTo(p[0], p[1]);
    c.lineTo(q[0], q[1]);
    c.fill();
  }
  // scanlines
  c.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2);
  if (stutter > 0.5) {
    c.fillStyle = '#ff3a3a';
    c.font = `900 ${h * 0.09}px "Courier New", monospace`;
    c.textAlign = 'center';
    c.fillText('FPS: 3', w / 2, h * 0.9);
  }
}

/** A chip die, top down (700 x 700): a package, pins, a die with circuitry, a maker's name stamped. */
export function chipDie(name: string, col = '#2a6a4a') {
  return once('chip:' + name + col, () =>
    canvasTex(700, 700, (c) => {
      for (let i = 0; i < 12; i++) {
        const k = 110 + i * 40;
        for (const [x, y, w, h] of [[k, 40, 16, 60], [k, 600, 16, 60], [40, k, 60, 16], [600, k, 60, 16]]) part(c, P(`M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`), '#d8c070', { band: 4, ink: 3 });
      }
      part(c, P('M90,90 L610,90 L610,610 L90,610 Z'), '#2a2a30', { band: 40, ink: 8, top: 90, bottom: 610, hi: 0.3, rim: 6 });
      const die = P('M200,200 L500,200 L500,500 L200,500 Z');
      part(c, die, col, { band: 20, ink: 5 });
      inside(c, die, () => {
        const r = rng(name.length * 7);
        c.strokeStyle = mix(col, '#ffffff', 0.5);
        c.lineWidth = 3;
        for (let i = 0; i < 40; i++) {
          const x = 200 + r() * 300, y = 200 + r() * 300;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (r() < 0.5 ? 60 : 0), y + (r() < 0.5 ? 0 : 60));
          c.stroke();
        }
        glow(c, 350, 350, 160, 'rgba(255,255,255,0.25)');
      });
      text(c, name, 350, 560, '900 44px Inter', '#d8d8dc');
    }),
  );
}

/** A desk at 2 a.m.: a lamp's pool, books, a coffee, a clock (2048 x 1152). */
export function nightDeskBG() {
  return once('nightDeskBG', () =>
    canvasTex(2048, 1152, (c) => {
      c.fillStyle = '#1e2234';
      c.fillRect(0, 0, 2048, 1152);
      glow(c, 700, 500, 900, 'rgba(255,200,120,0.4)');
      // a bookshelf in the dark, a window with night
      part(c, P('M1400,140 L1900,140 L1900,620 L1400,620 Z'), '#0e1430', { band: 0, ink: 8 });
      for (let i = 0; i < 20; i++) soft(c, 1420 + ((i * 97) % 460), 160 + ((i * 53) % 300), 3, 3, '#ffffff', 0.8, 0);
      text(c, '2:07', 1650, 760, '900 90px "Courier New", monospace', '#ff4a3a');
      glow(c, 1650, 760, 140, 'rgba(255,60,40,0.3)');
      part(c, P('M1500,700 L1800,700 L1800,820 L1500,820 Z'), 'rgba(20,20,24,0.6)', { band: 0, ink: 6 });
    }),
  );
}
/** A stack of engineering textbooks and a mug (900 x 500). */
export function books() {
  return once('books', () =>
    canvasTex(900, 500, (c) => {
      const cols = ['#3a5a8a', '#8a3a3a', '#d8b84a', '#3a7a5a'];
      cols.forEach((col, i) => {
        const y = 420 - i * 80;
        part(c, P(`M${80 + i * 14},${y} L${560 - i * 10},${y} L${560 - i * 10},${y + 76} L${80 + i * 14},${y + 76} Z`), col, { band: 20, ink: 6 });
      });
      text(c, 'VLSI DESIGN', 320, 158, '800 30px Inter', '#ffffff');
      part(c, P('M640,300 L800,300 L790,470 L650,470 Z'), '#f2ece0', { band: 20, ink: 6 });
      line(c, 'M800,330 C860,330 860,420 795,420', 12);
      line(c, 'M690,270 c-20,-30 20,-50 0,-90 M740,270 c-18,-30 18,-46 0,-80', 6, '#ffffff', 0.5);
    }),
  );
}

/** The napkin with the name written on it in pen (1000 x 600); `k` 0-1 writes it out. */
export function napkinName(k: number) {
  const step = Math.round(k * 12);
  return once('napkin:' + step, () =>
    canvasTex(1000, 600, (c) => {
      part(c, P('M40,60 L940,30 L970,560 L20,580 Z'), '#d8ceb6', { band: 0, ink: 6 });
      for (let y = 90; y < 560; y += 60) line(c, `M40,${y} L960,${y - 20}`, 2, '#e8e0d0', 0.8);
      const name = 'NVIDIA'.slice(0, Math.ceil((step / 12) * 6));
      c.save();
      c.translate(500, 300);
      c.rotate(-0.04);
      text(c, name, 0, 0, 'italic 900 190px Georgia, serif', '#1e2a6a');
      if (step >= 12) line(c, 'M-360,90 C-120,130 140,120 380,80', 10, '#1e2a6a');
      c.restore();
    }),
  );
}

/** A wall calendar torn down to 30 days, red (700 x 820); `n` days left. */
export function daysLeft(n: number) {
  return once('days:' + n, () =>
    canvasTex(700, 820, (c) => {
      part(c, P('M40,40 L660,40 L660,780 L40,780 Z'), '#d6cdbb', { band: 0, ink: 8 });
      c.fillStyle = '#c0202a';
      c.fillRect(40, 40, 620, 150);
      text(c, 'CASH LEFT', 350, 115, '900 74px Inter', '#ffffff');
      text(c, String(n), 350, 460, '900 330px Inter', '#c0202a');
      text(c, 'DAYS', 350, 690, '900 90px Inter', '#2a2a2a');
      for (const x of [140, 560]) part(c, P(`M${x - 18},20 L${x + 18},20 L${x + 18},70 L${x - 18},70 Z`), '#8a8a90', { band: 0, ink: 5 });
    }),
  );
}
