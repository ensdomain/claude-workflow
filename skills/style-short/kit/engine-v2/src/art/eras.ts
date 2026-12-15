// Sets and props for the rewind (a 1993 diner booth, the same diner in 1978, a 1963 Tainan nursery) and the race
// (a broadcast-style arena: lanes, start lights, the swimmers, the egg). Same hand as toon.ts: cel bands, ink, rim.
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
function glowDot(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

// ---------------------------------------------------------------------------------------------- the diner
/** The diner's back wall at night: a window band onto the parking lot and its neon, pendant lamps, booths. */
export function dinerBG() {
  return once('dinerBG', () =>
    canvasTex(2048, 1152, (c) => {
      const wall = c.createLinearGradient(0, 0, 0, 1152);
      wall.addColorStop(0, '#d9b98a');
      wall.addColorStop(1, '#b88a5a');
      c.fillStyle = wall;
      c.fillRect(0, 0, 2048, 1152);
      // the window band: night outside, a lamp-lit lot, the roadside sign glowing
      const sky = c.createLinearGradient(0, 180, 0, 600);
      sky.addColorStop(0, '#141a3a');
      sky.addColorStop(1, '#3a3050');
      c.fillStyle = sky;
      c.fillRect(0, 180, 2048, 420);
      c.fillStyle = '#20182a';
      for (let i = 0; i < 7; i++) {
        const x = 80 + i * 290;
        c.beginPath();
        c.roundRect(x, 500, 190, 70, 30);
        c.fill(); // parked cars
        glowDot(c, x + 20, 535, 18, 'rgba(255,90,60,0.9)', 0.8);
      }
      for (const x of [300, 1050, 1750]) {
        line(c, `M${x},600 L${x},300 L${x + 60},300`, 8, '#0c0a14');
        glowDot(c, x + 60, 310, 140, 'rgba(255,220,150,0.55)');
      }
      // the sign: a glowing red-and-yellow roadside sign, a made-up shape and no logo
      glowDot(c, 1530, 300, 260, 'rgba(255,80,60,0.55)');
      c.save();
      c.translate(1530, 300); // between the mullions at 1360 and 1700
      c.fillStyle = '#ffd84a';
      c.beginPath();
      c.roundRect(-150, -70, 300, 140, 24);
      c.fill();
      c.lineWidth = 10;
      c.strokeStyle = '#d8402a';
      c.stroke();
      c.fillStyle = '#d8402a';
      c.font = '900 64px Inter';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('DINER', 0, -8);
      c.font = '800 24px Inter';
      c.fillText('OPEN 24 HOURS', 0, 44);
      c.restore();
      // reflections on the glass
      c.save();
      c.globalAlpha = 0.12;
      c.fillStyle = '#ffffff';
      for (let x = -200; x < 2048; x += 300) {
        c.beginPath();
        c.moveTo(x, 180);
        c.lineTo(x + 120, 180);
        c.lineTo(x + 20, 600);
        c.lineTo(x - 100, 600);
        c.fill();
      }
      c.restore();
      // mullions and sill
      for (let x = 0; x <= 2048; x += 340) part(c, P(`M${x - 14},170 L${x + 14},170 L${x + 14},610 L${x - 14},610 Z`), '#b8b8bc', { band: 8, ink: 5 });
      part(c, P('M0,600 L2048,600 L2048,640 L0,640 Z'), '#c8c8cc', { band: 0, ink: 6 });
      part(c, P('M0,160 L2048,160 L2048,182 L0,182 Z'), '#c8c8cc', { band: 0, ink: 6 });
      // wood wainscot under the window
      const wood = c.createLinearGradient(0, 640, 0, 1152);
      wood.addColorStop(0, '#7a3e22');
      wood.addColorStop(1, '#4a2414');
      c.fillStyle = wood;
      c.fillRect(0, 640, 2048, 512);
      for (let x = 0; x < 2048; x += 128) line(c, `M${x},640 L${x},1152`, 3, '#3a1a0c', 0.5);
      // a row of red booth backs along the wall
      for (let x = 40; x < 2048; x += 520) {
        const b = P(`M${x},700 C${x},670 ${x + 440},670 ${x + 440},700 L${x + 440},1000 L${x},1000 Z`);
        part(c, b, '#b8262a', { band: 40, ink: 7, top: 680, bottom: 1000, hi: 0.3, rim: 6 });
        for (let k = 1; k < 5; k++) line(c, `M${x + k * 88},695 L${x + k * 88},990`, 4, '#7a1418', 0.7);
      }
      // pendant lamps
      for (const x of [520, 1530]) {
        line(c, `M${x},0 L${x},90`, 5, '#2a2020');
        part(c, P(`M${x - 70},150 C${x - 60},90 ${x + 60},90 ${x + 70},150 Z`), '#2f6a4a', { band: 20, ink: 6 });
        glowDot(c, x, 170, 320, 'rgba(255,214,150,0.55)');
        soft(c, x, 152, 40, 10, '#fff4d0', 1, 2);
      }
    }),
  );
}

/** The red tufted vinyl back of their booth (1200 x 560). */
export function boothBack() {
  return once('boothBack', () =>
    canvasTex(1200, 560, (c) => {
      const b = P('M20,80 C20,20 1180,20 1180,80 L1180,560 L20,560 Z');
      part(c, b, '#c42a2e', { band: 60, ink: 9, top: 20, bottom: 560, hi: 0.35, rim: 8 });
      inside(c, b, () => {
        for (let x = 140; x < 1180; x += 160) {
          line(c, `M${x},60 C${x - 10},200 ${x - 10},400 ${x},560`, 6, '#7a1418', 0.75);
          soft(c, x + 40, 240, 20, 120, '#ff8a80', 0.25, 10);
        }
      });
      part(c, P('M10,60 C10,0 1190,0 1190,60 L1190,84 C1190,40 10,40 10,84 Z'), '#d8d8dc', { band: 6, ink: 6 }); // chrome trim
    }),
  );
}

/** The booth table from the aisle (1800 x 900, the front edge at y 430): mugs, the napkin sketch, pie, sugar. */
export function dinerTable(withSketch = true) {
  return once('dinerTable' + withSketch, () =>
    canvasTex(1800, 900, (c) => {
      const top = P('M140,300 L1660,300 L1800,430 L0,430 Z');
      part(c, top, '#eadcbc', { band: 0, ink: 7, top: 300, bottom: 430, hi: 0.4 });
      inside(c, top, () => {
        // a fifties boomerang print on the laminate
        const r = rng(4);
        for (let i = 0; i < 60; i++) {
          const x = r() * 1800, y = 300 + r() * 130;
          line(c, `M${x},${y} q20,-8 40,4`, 4, r() < 0.5 ? '#d89a6a' : '#7ab0a8', 0.45);
        }
      });
      part(c, P('M0,430 L1800,430 L1800,462 L0,462 Z'), '#d0d4d8', { band: 0, ink: 6, top: 430, bottom: 462, hi: 0.6 }); // chrome edge
      const under = c.createLinearGradient(0, 462, 0, 900);
      under.addColorStop(0, '#3a1810');
      under.addColorStop(1, '#1a0a06');
      c.fillStyle = under;
      c.fillRect(0, 462, 1800, 438);
      line(c, 'M0,462 L1800,462', 6);
      // the sugar shaker
      part(c, P('M250,250 L330,250 L336,350 L244,350 Z'), '#e8f0f0', { band: 14, ink: 5 });
      c.fillStyle = 'rgba(255,255,255,0.8)';
      c.fillRect(252, 290, 80, 58);
      part(c, P('M246,214 C246,190 334,190 334,214 L334,252 L246,252 Z'), '#c8ccd0', { band: 10, ink: 5, hi: 0.6, top: 190, bottom: 252 });
      // the mugs, steaming
      for (const [x, y] of [[520, 330], [1280, 330]]) {
        const m = P(`M${x - 60},${y - 110} L${x + 60},${y - 110} L${x + 54},${y + 8} C${x + 54},${y + 22} ${x - 54},${y + 22} ${x - 54},${y + 8} Z`);
        part(c, m, '#f6f2ea', { band: 20, ink: 6, top: y - 110, bottom: y + 20, hi: 0.3, rim: 4 });
        c.fillStyle = '#4a2a18';
        c.beginPath();
        c.ellipse(x, y - 108, 56, 12, 0, 0, Math.PI * 2);
        c.fill();
        line(c, `M${x + 58},${y - 90} C${x + 104},${y - 90} ${x + 104},${y - 20} ${x + 56},${y - 20}`, 14);
        line(c, `M${x + 58},${y - 90} C${x + 96},${y - 90} ${x + 96},${y - 20} ${x + 56},${y - 20}`, 6, '#f6f2ea');
        line(c, `M${x - 20},${y - 130} c-20,-30 20,-50 0,-90 M${x + 20},${y - 128} c-18,-30 18,-46 0,-80`, 6, '#ffffff', 0.45);
      }
      // the pie
      part(c, P('M1400,378 C1400,350 1620,350 1620,378 C1620,400 1400,400 1400,378 Z'), '#f4f4f0', { band: 0, ink: 5 });
      part(c, P('M1460,372 L1580,350 L1560,384 Z'), '#e8a850', { band: 8, ink: 5 });
      // the napkin, with the idea sketched on it: a chip, pins, an arrow, a question mark
      if (withSketch) {
        const n = P('M780,340 L1060,330 L1090,420 L770,428 Z');
        part(c, n, '#ffffff', { band: 0, ink: 5 });
        c.save();
        c.translate(925, 378);
        c.scale(1, 0.5);
        line(c, 'M-60,-60 L60,-60 L60,60 L-60,60 Z', 5, '#2a3a8a');
        for (let k = -45; k <= 45; k += 22) line(c, `M${k},-60 l0,-18 M${k},60 l0,18 M-60,${k} l-18,0 M60,${k} l18,0`, 4, '#2a3a8a');
        line(c, 'M-30,-20 L0,20 L30,-20', 5, '#2a3a8a');
        c.restore();
        c.fillStyle = '#2a3a8a';
        c.font = 'italic 700 28px Georgia, serif';
        c.fillText('3D?', 1010, 372);
        part(c, P('M1100,400 L1210,368 L1214,378 L1104,410 Z'), '#2a2a30', { band: 0, ink: 3 }); // the pen
      }
    }),
  );
}

/** A grey bus tub full of dirty dishes (520 x 300). */
export function dishTub() {
  return once('dishTub', () =>
    canvasTex(520, 300, (c) => {
      // plates and a glass sticking up out of it
      part(c, P('M90,40 C90,10 250,10 250,40 L250,150 L90,150 Z'), '#f2f2ee', { band: 18, ink: 6 });
      part(c, P('M230,30 C230,0 400,0 400,30 L400,150 L230,150 Z'), '#e8ece8', { band: 18, ink: 6 });
      part(c, P('M330,10 L400,10 L392,140 L338,140 Z'), '#cfe6ee', { band: 10, ink: 5, hi: 0.6, top: 10, bottom: 140 });
      line(c, 'M140,60 L190,30 M180,70 L240,40', 8, '#b8bcc0');
      soft(c, 300, 60, 30, 12, '#c89a4a', 0.6, 4); // a smear of syrup
      const tub = P('M30,110 L490,110 L460,290 L60,290 Z');
      part(c, tub, '#8a8e94', { band: 50, ink: 8, top: 110, bottom: 290, hi: 0.3, rim: 5 });
      line(c, 'M30,110 L490,110', 12, '#6a6e74');
    }),
  );
}

// ---------------------------------------------------------------------------------------------- the nursery
/** A 1963 hospital nursery at night: mint walls, a window with a crescent moon, a calendar, bassinets behind. */
export function nurseryBG() {
  return once('nurseryBG', () =>
    canvasTex(2048, 1152, (c) => {
      const wall = c.createLinearGradient(0, 0, 0, 1152);
      wall.addColorStop(0, '#a8c8b8');
      wall.addColorStop(1, '#88a898');
      c.fillStyle = wall;
      c.fillRect(0, 0, 2048, 1152);
      c.fillStyle = '#e8ecd8';
      c.fillRect(0, 700, 2048, 452);
      line(c, 'M0,700 L2048,700', 10, '#6a8a7a');
      // the window: night over low tiled roofs and a palm, a crescent moon
      const win = P('M1180,140 L1720,140 L1720,560 L1180,560 Z');
      part(c, win, '#1c2a4a', { band: 0, ink: 9 });
      inside(c, win, () => {
        const sky = c.createLinearGradient(0, 140, 0, 560);
        sky.addColorStop(0, '#101a38');
        sky.addColorStop(1, '#3a4a6a');
        c.fillStyle = sky;
        c.fillRect(1180, 140, 540, 420);
        glowDot(c, 1580, 240, 120, 'rgba(255,250,220,0.5)');
        c.fillStyle = '#fff8d8';
        c.beginPath();
        c.arc(1580, 240, 40, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#16223f';
        c.beginPath();
        c.arc(1598, 228, 38, 0, Math.PI * 2);
        c.fill();
        const r = rng(9);
        c.fillStyle = '#fff';
        for (let i = 0; i < 30; i++) c.fillRect(1180 + r() * 540, 140 + r() * 220, 3, 3);
        c.fillStyle = '#0c1226';
        c.beginPath();
        c.moveTo(1180, 560);
        for (let x = 1180; x <= 1720; x += 90) c.lineTo(x, 470 - (x % 180) * 0.2), c.lineTo(x + 45, 440 - (x % 180) * 0.2), c.lineTo(x + 90, 470 - (x % 180) * 0.2);
        c.lineTo(1720, 560);
        c.fill();
        line(c, 'M1290,560 C1296,470 1300,420 1312,360', 10, '#0c1226');
        for (const a of [-2.6, -2.0, -1.2, -0.5, 0.1]) line(c, `M1312,360 q${Math.cos(a) * 60},${Math.sin(a) * 40 - 20} ${Math.cos(a) * 110},${Math.sin(a) * 60 + 30}`, 8, '#0c1226');
        for (let x = 1330; x < 1700; x += 120) c.fillStyle = 'rgba(255,200,120,0.9)', c.fillRect(x, 500, 14, 16);
      });
      line(c, 'M1450,140 L1450,560 M1180,350 L1720,350', 12, '#e8ecd8');
      // the wall calendar: FEB 1963, the 17th circled
      part(c, P('M300,170 L560,170 L560,520 L300,520 Z'), '#f6f2e6', { band: 0, ink: 7 });
      c.fillStyle = '#c0302a';
      c.fillRect(300, 170, 260, 80);
      c.fillStyle = '#fff';
      c.font = '900 44px Inter';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('FEB 1963', 430, 212);
      c.fillStyle = '#3a3a3a';
      c.font = '700 22px Inter';
      for (let d = 1; d <= 28; d++) {
        const i = d + 4, x = 322 + ((i - 1) % 7) * 36, y = 280 + Math.floor((i - 1) / 7) * 48;
        c.fillText(String(d), x + 8, y);
        if (d === 17) line(c, `M${x + 8 - 22},${y} a22,20 0 1,0 44,0 a22,20 0 1,0 -44,0`, 4, '#c0302a');
      }
      // the clock
      part(c, P('M840,250 a90,90 0 1,0 180,0 a90,90 0 1,0 -180,0 Z'), '#f8f6ee', { band: 14, ink: 8 });
      line(c, 'M930,250 L930,188 M930,250 L976,276', 8);
      // bassinets in a row behind, soft
      for (let x = 120; x < 2048; x += 300) {
        part(c, P(`M${x},780 L${x + 220},780 L${x + 200},900 L${x + 20},900 Z`), '#f4f4f0', { band: 30, ink: 6 });
        line(c, `M${x + 30},900 L${x + 30},1060 M${x + 190},900 L${x + 190},1060`, 8, '#9aa0a0');
        soft(c, x + 110, 790, 70, 16, '#a8d0e8', 0.9, 3);
      }
      glowDot(c, 1024, 0, 900, 'rgba(255,250,230,0.35)');
    }),
  );
}

/** His bassinet, from the front: an enamel basket on a stand, a blanket, and the name card left blank (900 x 760). */
export function bassinet(name = '') {
  return once('bassinet:' + name, () =>
    canvasTex(900, 760, (c) => {
      // the blanket edge folded over the rim (the baby card sits behind this)
      const blanket = P('M70,150 C200,110 700,110 830,150 L830,230 L70,230 Z');
      part(c, blanket, '#9ad0f0', { band: 40, ink: 7, top: 110, bottom: 230, hi: 0.3 });
      const basket = P('M40,200 L860,200 L800,470 L100,470 Z');
      part(c, basket, '#f6f4ee', { band: 70, ink: 9, top: 200, bottom: 470, hi: 0.35, rim: 6 });
      line(c, 'M40,200 L860,200', 16, '#d8dcd8');
      line(c, 'M40,200 L860,200', 4, INK);
      // the stand
      line(c, 'M160,470 L140,700 M740,470 L760,700 M150,620 L750,620', 16, '#8a9090');
      for (const x of [140, 760]) part(c, P(`M${x - 26},700 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0 Z`), '#3a3a3a', { band: 6, ink: 5 });
      // the name card: everything filled in but the name
      part(c, P('M290,260 L610,260 L610,420 L290,420 Z'), '#fffef6', { band: 0, ink: 6 });
      c.fillStyle = '#3a6a9a';
      c.fillRect(290, 260, 320, 34);
      c.fillStyle = '#ffffff';
      c.font = '800 24px Inter';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('BOY', 450, 278);
      c.fillStyle = '#2a2a2a';
      c.textAlign = 'left';
      c.font = '700 26px "Courier New", monospace';
      c.fillText('NAME:', 310, 330);
      line(c, 'M400,342 L590,342', 3, '#2a2a2a');
      if (name) {
        c.fillStyle = '#1e2a6a';
        c.font = 'italic 800 30px Georgia, serif';
        c.fillText(name, 404, 326);
      }
      c.fillText('FEB 17 1963', 310, 390);
    }),
  );
}

// ---------------------------------------------------------------------------------------------- the race
export type SwimKind = 'hero' | 'a' | 'b' | 'c';
/** A swimmer, heading right (640 x 256): a pearly head with cartoon eyes, a tapering tail at one of six phases. */
export function swimmer(kind: SwimKind, phase: number) {
  return once(`sw:${kind}:${phase}`, () =>
    canvasTex(640, 256, (c) => {
      const ph = (phase / 6) * Math.PI * 2;
      const pts: [number, number][] = [];
      for (let i = 0; i <= 40; i++) {
        const k = i / 40; // 0 at the head, 1 at the tip
        const x = 470 - k * 440;
        const y = 128 + Math.sin(k * 7 - ph) * (6 + 46 * k);
        pts.push([x, y]);
      }
      const body = kind === 'hero' ? '#fff8f2' : kind === 'a' ? '#f0eef8' : kind === 'b' ? '#eef4f6' : '#f6f0f2';
      for (const pass of [0, 1]) {
        for (let i = 0; i < 40; i++) {
          const w = 24 * (1 - i / 40) + 4;
          c.strokeStyle = pass === 0 ? INK : body;
          c.lineWidth = pass === 0 ? w + 9 : w;
          c.beginPath();
          c.moveTo(pts[i][0], pts[i][1]);
          c.lineTo(pts[i + 1][0], pts[i + 1][1]);
          c.stroke();
        }
      }
      // the head
      const hx = 540, hy = 128;
      const head = P(`M${hx - 80},${hy} C${hx - 80},${hy - 70} ${hx + 84},${hy - 76} ${hx + 84},${hy} C${hx + 84},${hy + 76} ${hx - 80},${hy + 70} ${hx - 80},${hy} Z`);
      part(c, head, body, { band: 0, ink: 0 });
      band(c, head, 0, -18, mix(body, '#8a70b0', 0.35), 2, 0.9); // shade under
      band(c, head, -10, 12, '#ffb0c8', 2, 0.9); // a pink rim on top
      c.strokeStyle = INK;
      c.lineWidth = 8;
      c.stroke(head);
      soft(c, hx + 10, hy - 40, 34, 12, '#ffffff', 0.9, 3);
      // the eyes, looking ahead
      const eyes: [number, number][] = [[hx + 18, hy - 8], [hx + 56, hy - 6]];
      for (const [ex, ey] of eyes) {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.ellipse(ex, ey, 17, 22, 0, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 4;
        c.strokeStyle = INK;
        c.stroke();
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(ex + 6, ey + 2, 9, 12, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fff';
        c.fillRect(ex + 7, ey - 6, 4, 4);
        if (kind === 'b') {
          c.fillStyle = body; // sleepy: the lids half down
          c.fillRect(ex - 19, ey - 24, 38, 20);
          line(c, `M${ex - 18},${ey - 4} L${ex + 18},${ey - 4}`, 4);
        }
      }
      // brows: the hero determined, the others eager or worried
      if (kind === 'hero') line(c, `M${hx + 2},${hy - 44} L${hx + 34},${hy - 30} M${hx + 44},${hy - 32} L${hx + 72},${hy - 42}`, 7);
      else if (kind === 'a') line(c, `M${hx + 2},${hy - 38} q16,-10 32,-4 M${hx + 44},${hy - 36} q16,-8 28,0`, 5);
      else if (kind === 'c') line(c, `M${hx + 2},${hy - 32} L${hx + 34},${hy - 42} M${hx + 44},${hy - 42} L${hx + 72},${hy - 32}`, 5);
      // the mouth
      if (kind === 'hero') line(c, `M${hx + 30},${hy + 32} q14,6 28,-2`, 5);
      else line(c, `M${hx + 32},${hy + 30} q12,8 22,0`, 4);
      // the hero's red headband, its ties flapping behind
      if (kind === 'hero') {
        inside(c, head, () => {
          c.fillStyle = '#e8283a';
          c.beginPath();
          c.moveTo(hx - 90, hy - 58);
          c.lineTo(hx + 90, hy - 62);
          c.lineTo(hx + 90, hy - 38);
          c.lineTo(hx - 90, hy - 30);
          c.fill();
          line(c, `M${hx - 90},${hy - 58} L${hx + 90},${hy - 62} M${hx - 90},${hy - 30} L${hx + 90},${hy - 38}`, 4);
        });
        const f = Math.sin(ph) * 14;
        part(c, P(`M${hx - 70},${hy - 46} C${hx - 110},${hy - 70 + f} ${hx - 140},${hy - 60 - f} ${hx - 170},${hy - 78 + f} L${hx - 160},${hy - 50 + f} C${hx - 130},${hy - 40 - f} ${hx - 110},${hy - 44 + f} ${hx - 72},${hy - 34} Z`), '#e8283a', { band: 6, ink: 5 });
        part(c, P(`M${hx - 70},${hy - 40} C${hx - 104},${hy - 30 - f} ${hx - 130},${hy - 20 + f} ${hx - 158},${hy - 26 - f} L${hx - 150},${hy - 4 - f} C${hx - 124},${hy - 4 + f} ${hx - 100},${hy - 18 - f} ${hx - 70},${hy - 30} Z`), '#c41e30', { band: 6, ink: 5 });
      }
    }),
  );
}

/** The lanes, as seen from above (repeats along x): dark violet water, glowing lane ropes (256 x 1024; 18 lanes). */
export function laneFloor() {
  return once('laneFloor', () => {
    const t = canvasTex(256, 1024, (c) => {
      c.fillStyle = '#1a0a2a';
      c.fillRect(0, 0, 256, 1024);
      const L = 1024 / 18;
      for (let i = 0; i < 18; i++) {
        c.fillStyle = i % 2 ? 'rgba(90,40,120,0.35)' : 'rgba(60,20,90,0.35)';
        c.fillRect(0, i * L, 256, L);
      }
      for (let i = 0; i <= 18; i++) {
        const y = i * L;
        c.fillStyle = 'rgba(255,90,200,0.35)';
        c.fillRect(0, y - 6, 256, 12);
        for (let x = 0; x < 256; x += 32) {
          c.fillStyle = (x / 32) % 2 ? '#ff7ad8' : '#7ae8ff';
          c.beginPath();
          c.ellipse(x + 16, y, 12, 4, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
      // distance marks every repeat
      c.fillStyle = 'rgba(255,255,255,0.08)';
      c.fillRect(0, 0, 6, 1024);
    });
    t.wrapS = THREE.RepeatWrapping;
    return t;
  });
}

/** The start line, a checkered strip seen from above (64 x 1024). */
export function startLine() {
  return once('startLine', () =>
    canvasTex(64, 1024, (c) => {
      for (let y = 0; y < 1024; y += 32)
        for (let x = 0; x < 64; x += 32) {
          c.fillStyle = ((x + y) / 32) % 2 ? '#ffffff' : '#18101e';
          c.fillRect(x, y, 32, 32);
        }
    }),
  );
}

/** The far wall of the arena: a magenta murk with bokeh orbs and light shafts (repeats along x; 1024 x 512). */
export function arenaWall() {
  return once('arenaWall', () => {
    const t = canvasTex(1024, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#0e0418');
      g.addColorStop(0.6, '#3a0c40');
      g.addColorStop(1, '#5a1a50');
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 512);
      const r = rng(3);
      for (let i = 0; i < 46; i++) glowDot(c, r() * 1024, 100 + r() * 380, 10 + r() * 46, r() < 0.5 ? 'rgba(255,120,200,0.6)' : 'rgba(140,200,255,0.5)', 0.5 + r() * 0.5);
      c.save();
      c.globalAlpha = 0.12;
      c.fillStyle = '#ffd0f0';
      for (let x = 60; x < 1024; x += 220) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 60, 0);
        c.lineTo(x + 160, 512);
        c.lineTo(x + 40, 512);
        c.fill();
      }
      c.restore();
    });
    t.wrapS = THREE.RepeatWrapping;
    return t;
  });
}

/** The start gantry: five lamps, n lit red, or all green for GO (1024 x 300). */
export function startLights(n: number, go: boolean) {
  return once(`lights:${n}:${go}`, () =>
    canvasTex(1024, 300, (c) => {
      line(c, 'M120,150 L120,300 M904,150 L904,300', 22, '#2a2a30');
      part(c, P('M40,30 L984,30 C1000,30 1004,40 1004,50 L1004,200 C1004,212 996,220 984,220 L40,220 C28,220 20,212 20,200 L20,50 C20,40 28,30 40,30 Z'), '#24222a', { band: 20, ink: 9, top: 30, bottom: 220, hi: 0.2 });
      for (let i = 0; i < 5; i++) {
        const x = 152 + i * 180;
        for (const y of [88, 162]) {
          const on = go || i < n;
          const col = go ? '#46ff6a' : '#ff2a2a';
          if (on) glowDot(c, x, y, 70, go ? 'rgba(70,255,106,0.7)' : 'rgba(255,40,40,0.7)');
          c.fillStyle = on ? col : '#3a1416';
          c.beginPath();
          c.arc(x, y, 30, 0, Math.PI * 2);
          c.fill();
          c.lineWidth = 6;
          c.strokeStyle = INK;
          c.stroke();
          if (on) soft(c, x - 8, y - 10, 10, 6, '#ffffff', 0.9, 2);
        }
      }
    }),
  );
}

/** The egg: a huge golden sphere with a soft membrane and sparkles (1024 x 1024). */
export function egg() {
  return once('egg', () =>
    canvasTex(1024, 1024, (c) => {
      glowDot(c, 512, 512, 512, 'rgba(255,200,120,0.55)');
      const g = c.createRadialGradient(420, 400, 40, 512, 512, 380);
      g.addColorStop(0, '#fff6d8');
      g.addColorStop(0.5, '#ffc870');
      g.addColorStop(1, '#e07a40');
      c.fillStyle = g;
      c.beginPath();
      c.arc(512, 512, 380, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 26;
      c.strokeStyle = 'rgba(255,240,200,0.6)';
      c.beginPath();
      c.arc(512, 512, 400, 0, Math.PI * 2);
      c.stroke();
      c.lineWidth = 10;
      c.strokeStyle = INK;
      c.beginPath();
      c.arc(512, 512, 380, 0, Math.PI * 2);
      c.stroke();
      const r = rng(7);
      for (let i = 0; i < 24; i++) {
        const a = r() * Math.PI * 2, d = 200 + r() * 160;
        soft(c, 512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 14, 14, '#fff8e0', 0.5, 6);
      }
      soft(c, 400, 380, 110, 60, '#ffffff', 0.55, 30);
    }),
  );
}

/** A diner's black-and-white checker floor, worn and warm (512 x 512, repeats). */
export function checkerFloor() {
  return once('checkerFloor', () => {
    const t = canvasTex(512, 512, (c) => {
      for (let y = 0; y < 512; y += 128)
        for (let x = 0; x < 512; x += 128) {
          c.fillStyle = ((x + y) / 128) % 2 ? '#2a2224' : '#efe4cc';
          c.fillRect(x, y, 128, 128);
        }
      c.strokeStyle = 'rgba(40,20,10,0.25)';
      c.lineWidth = 3;
      for (let k = 0; k <= 512; k += 128) {
        c.beginPath();
        c.moveTo(k, 0);
        c.lineTo(k, 512);
        c.moveTo(0, k);
        c.lineTo(512, k);
        c.stroke();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
