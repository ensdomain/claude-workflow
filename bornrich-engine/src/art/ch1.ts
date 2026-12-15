// Sets and props for Chapter 1, "The Wrong School": the Tainan home, Dad's flask, Mom's dictionary and word cards,
// the 1973 airport, Tacoma in the rain, the brochure vs the real school in the mountains, the dorm at night, playing cards.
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
function label(c: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, fill: string, stroke = INK, sw = 0) {
  c.font = font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (sw) {
    c.lineWidth = sw;
    c.strokeStyle = stroke;
    c.strokeText(text, x, y);
  }
  c.fillStyle = fill;
  c.fillText(text, x, y);
}

// ---------------------------------------------------------------------------------------------- Tainan, the 1960s
/** A Tainan home in the late sixties: warm wood, a window onto tiled roofs, shelves, a radio, a calendar. */
export function homeBG() {
  return once('homeBG', () =>
    canvasTex(2048, 1152, (c) => {
      const wall = c.createLinearGradient(0, 0, 0, 1152);
      wall.addColorStop(0, '#e8cfa0');
      wall.addColorStop(1, '#c8a070');
      c.fillStyle = wall;
      c.fillRect(0, 0, 2048, 1152);
      // wood panelling below
      c.fillStyle = '#8a5a34';
      c.fillRect(0, 760, 2048, 392);
      for (let x = 0; x < 2048; x += 110) line(c, `M${x},760 L${x},1152`, 4, '#5a3a20', 0.6);
      line(c, 'M0,760 L2048,760', 10, '#5a3a20');
      // the window: afternoon light over tiled roofs and a palm
      const win = P('M1250,170 L1800,170 L1800,620 L1250,620 Z');
      part(c, win, '#fff2d0', { band: 0, ink: 10 });
      inside(c, win, () => {
        const sky = c.createLinearGradient(0, 170, 0, 620);
        sky.addColorStop(0, '#ffd890');
        sky.addColorStop(1, '#ffeec8');
        c.fillStyle = sky;
        c.fillRect(1250, 170, 550, 450);
        for (let i = 0; i < 5; i++) {
          const x = 1220 + i * 130, y = 470 + (i % 2) * 30;
          c.fillStyle = i % 2 ? '#b8563a' : '#a04a30';
          c.beginPath();
          c.moveTo(x, y + 160);
          c.lineTo(x + 20, y);
          c.lineTo(x + 140, y - 10);
          c.lineTo(x + 160, y + 160);
          c.fill();
          for (let k = 0; k < 6; k++) line(c, `M${x + 20 + k * 22},${y} L${x + 14 + k * 26},${y + 160}`, 3, '#7a3420', 0.6);
        }
        line(c, 'M1700,620 C1706,520 1714,440 1730,360', 14, '#4a5a2a');
        for (const a of [-2.7, -2.1, -1.4, -0.7, -0.1]) line(c, `M1730,360 q${Math.cos(a) * 70},${Math.sin(a) * 40 - 20} ${Math.cos(a) * 130},${Math.sin(a) * 60 + 40}`, 12, '#4a7a3a');
        glow(c, 1400, 230, 300, 'rgba(255,240,200,0.6)');
      });
      line(c, 'M1525,170 L1525,620 M1250,395 L1800,395', 14, '#7a4a28');
      part(c, P('M1230,620 L1820,620 L1820,650 L1230,650 Z'), '#8a5a34', { band: 0, ink: 7 });
      // shelves with books and a radio
      part(c, P('M180,250 L760,250 L760,270 L180,270 Z M180,450 L760,450 L760,470 L180,470 Z'), '#7a4a28', { band: 0, ink: 6 });
      const r = rng(5);
      for (const y of [250, 450])
        for (let x = 200; x < 560; x += 34 + r() * 10) {
          const h = 110 + r() * 50;
          const col = ['#a83a3a', '#3a5a8a', '#d8b84a', '#4a7a4a', '#7a4a7a'][Math.floor(r() * 5)];
          part(c, P(`M${x},${y} L${x + 28},${y} L${x + 28},${y - h} L${x},${y - h} Z`), col, { band: 6, ink: 4 });
        }
      const radio = P('M580,450 L750,450 L750,340 C750,320 740,310 720,310 L610,310 C590,310 580,320 580,340 Z');
      part(c, radio, '#b88a5a', { band: 20, ink: 6 });
      c.fillStyle = '#5a3a22';
      c.fillRect(600, 340, 80, 90);
      for (let y = 350; y < 430; y += 12) line(c, `M604,${y} L676,${y}`, 3, '#3a2214');
      soft(c, 715, 380, 18, 18, '#e8d8a8', 1, 1);
      // the calendar: a red date page
      part(c, P('M900,200 L1090,200 L1090,430 L900,430 Z'), '#fbf6ea', { band: 0, ink: 6 });
      c.fillStyle = '#c0302a';
      c.fillRect(900, 200, 190, 60);
      label(c, '1968', 995, 232, '900 40px Inter', '#ffffff');
      label(c, '5', 995, 350, '900 110px Georgia, serif', '#c0302a');
      glow(c, 1500, 380, 900, 'rgba(255,220,160,0.25)');
    }),
  );
}

/** Dad's lab flask: green and bubbling (300 x 420). */
export function flask() {
  return once('flask', () =>
    canvasTex(300, 420, (c) => {
      const glass = P('M120,20 L180,20 L180,160 L280,380 C290,400 280,410 260,410 L40,410 C20,410 10,400 20,380 L120,160 Z');
      c.fillStyle = 'rgba(220,240,255,0.55)';
      c.fill(glass);
      inside(c, glass, () => {
        c.fillStyle = '#4ae08a';
        c.fillRect(0, 270, 300, 150);
        soft(c, 150, 300, 120, 30, '#b8ffd0', 0.8, 10);
        for (const [x, y, r] of [[110, 330, 10], [160, 300, 7], [190, 360, 12], [140, 240, 6], [150, 200, 5]]) {
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3;
          c.beginPath();
          c.arc(x, y, r, 0, Math.PI * 2);
          c.stroke();
        }
      });
      band(c, glass, -10, 0, 'rgba(255,255,255,0.7)', 2);
      c.strokeStyle = INK;
      c.lineWidth = 6;
      c.stroke(glass);
      line(c, 'M110,20 L190,20', 10);
    }),
  );
}

/** Mom's English dictionary, open, a word underlined (700 x 460). */
export function dictionary() {
  return once('dictionary', () =>
    canvasTex(700, 460, (c) => {
      part(c, P('M20,60 L350,90 L680,60 L680,430 L350,450 L20,430 Z'), '#7a2a2a', { band: 20, ink: 7 }); // the cover
      part(c, P('M40,50 C200,30 300,50 350,80 L350,420 C300,400 200,390 40,410 Z'), '#fbf4e2', { band: 0, ink: 5 });
      part(c, P('M660,50 C500,30 400,50 350,80 L350,420 C400,400 500,390 660,410 Z'), '#f6eed8', { band: 0, ink: 5 });
      const r = rng(8);
      for (const [x0, x1] of [[70, 320], [380, 630]])
        for (let y = 110; y < 380; y += 18) line(c, `M${x0},${y} L${x0 + (x1 - x0) * (0.6 + r() * 0.4)},${y}`, 4, '#8a8070', 0.55);
      c.fillStyle = 'rgba(255,220,60,0.6)';
      c.fillRect(380, 190, 150, 22);
      label(c, 'courage', 455, 200, 'italic 800 24px Georgia, serif', '#2a2a2a');
      line(c, 'M350,80 L350,420', 4, '#8a7a60');
    }),
  );
}

/** An index card with one English word in Mom's hand (520 x 300). */
export function wordCard(word: string) {
  return once('word:' + word, () =>
    canvasTex(520, 300, (c) => {
      part(c, P('M20,20 L500,20 L500,280 L20,280 Z'), '#fffdf4', { band: 0, ink: 6 });
      c.fillStyle = '#e04a4a';
      c.fillRect(20, 70, 480, 4);
      for (let y = 120; y < 270; y += 40) line(c, `M20,${y} L500,${y}`, 2, '#9ac0e0', 0.8);
      label(c, word, 260, 170, 'italic 800 72px Georgia, serif', '#1e2a6a');
    }),
  );
}

// ---------------------------------------------------------------------------------------------- leaving
/** A 1973 departure gate: tall windows onto the apron, a jet, rows of seats, a flip board. */
export function airportBG() {
  return once('airportBG', () =>
    canvasTex(2048, 1152, (c) => {
      c.fillStyle = '#d8d4c8';
      c.fillRect(0, 0, 2048, 1152);
      // the windows: an overcast sky, a jet on the apron
      const win = P('M80,120 L1968,120 L1968,760 L80,760 Z');
      inside(c, win, () => {
        const sky = c.createLinearGradient(0, 120, 0, 760);
        sky.addColorStop(0, '#9ab0c4');
        sky.addColorStop(1, '#d8dee0');
        c.fillStyle = sky;
        c.fillRect(80, 120, 1888, 640);
        c.fillStyle = '#7a7e80';
        c.fillRect(80, 640, 1888, 120);
        // the jet, side on
        const body = P('M520,470 C520,430 560,410 620,410 L1500,410 C1580,410 1640,440 1660,470 C1640,500 1580,520 1500,520 L620,520 C560,520 520,500 520,470 Z');
        part(c, body, '#f2f2f0', { band: 30, ink: 8, top: 410, bottom: 520, hi: 0.3 });
        part(c, P('M560,420 L500,250 L580,250 L700,420 Z'), '#e8e8e6', { band: 10, ink: 7 });
        part(c, P('M1000,500 L860,640 L960,640 L1180,500 Z'), '#e0e0de', { band: 12, ink: 7 });
        c.fillStyle = '#c0302a';
        c.fillRect(640, 440, 860, 16);
        for (let x = 700; x < 1460; x += 44) {
          c.fillStyle = '#4a5a6a';
          c.beginPath();
          c.roundRect(x, 466, 22, 20, 6);
          c.fill();
        }
        part(c, P('M1170,560 C1170,540 1300,540 1300,560 L1300,590 C1300,610 1170,610 1170,590 Z'), '#c8c8c6', { band: 10, ink: 6 });
      });
      c.strokeStyle = INK;
      c.lineWidth = 8;
      c.stroke(win);
      for (let x = 80; x <= 1968; x += 236) line(c, `M${x},120 L${x},760`, 16, '#6a6a6a');
      line(c, 'M80,440 L1968,440', 10, '#6a6a6a');
      // the flip board
      part(c, P('M1500,30 L1960,30 L1960,110 L1500,110 Z'), '#1a1a1c', { band: 0, ink: 6 });
      label(c, 'BANGKOK → SEATTLE', 1730, 70, '700 34px "Courier New", monospace', '#ffd24a');
      // the floor and rows of seats
      c.fillStyle = '#a8a090';
      c.fillRect(0, 760, 2048, 392);
      for (let x = 100; x < 2000; x += 120) {
        part(c, P(`M${x},840 L${x + 100},840 L${x + 100},920 L${x},920 Z`), '#d8742a', { band: 16, ink: 5 });
        part(c, P(`M${x},920 L${x + 100},920 L${x + 96},960 L${x + 4},960 Z`), '#c8642a', { band: 8, ink: 5 });
      }
    }),
  );
}

/** A small hard suitcase, two tone (420 x 320). */
export function suitcase(col = '#3a6aa8') {
  return once('suitcase:' + col, () =>
    canvasTex(420, 320, (c) => {
      line(c, 'M150,70 C150,20 270,20 270,70', 18);
      line(c, 'M150,70 C150,30 270,30 270,70', 8, '#6a4a2a');
      const b = P('M20,80 C20,64 34,56 50,56 L370,56 C386,56 400,64 400,80 L400,290 C400,304 386,312 370,312 L50,312 C34,312 20,304 20,290 Z');
      part(c, b, col, { band: 40, ink: 8, top: 56, bottom: 312, hi: 0.3, rim: 6 });
      line(c, 'M20,150 L400,150', 8, mix(col, '#000000', 0.4));
      for (const x of [90, 330]) part(c, P(`M${x - 18},140 L${x + 18},140 L${x + 18},162 L${x - 18},162 Z`), '#d8c070', { band: 4, ink: 4 });
      part(c, P('M250,200 L360,200 L360,260 L250,260 Z'), '#f2ead0', { band: 0, ink: 4 }); // a luggage tag
      label(c, 'USA', 305, 230, '900 26px Inter', '#c0302a');
    }),
  );
}

/** Tacoma through the window: rain on the glass, firs, the mountain (2048 x 1152). */
export function tacomaBG() {
  return once('tacomaBG', () =>
    canvasTex(2048, 1152, (c) => {
      c.fillStyle = '#c8b898';
      c.fillRect(0, 0, 2048, 1152);
      const win = P('M300,120 L1750,120 L1750,820 L300,820 Z');
      inside(c, win, () => {
        const sky = c.createLinearGradient(0, 120, 0, 820);
        sky.addColorStop(0, '#7a8a98');
        sky.addColorStop(1, '#b8c4c8');
        c.fillStyle = sky;
        c.fillRect(300, 120, 1450, 700);
        c.fillStyle = '#d8e0e4';
        c.beginPath();
        c.moveTo(700, 560);
        c.lineTo(1050, 300);
        c.lineTo(1120, 330);
        c.lineTo(1400, 560);
        c.fill(); // the mountain, snow-capped
        c.fillStyle = '#9aa8b0';
        c.beginPath();
        c.moveTo(700, 560);
        c.lineTo(960, 400);
        c.lineTo(1050, 430);
        c.lineTo(1140, 400);
        c.lineTo(1400, 560);
        c.fill();
        const r = rng(4);
        for (let x = 280; x < 1780; x += 60) {
          const h = 180 + r() * 160;
          c.fillStyle = r() < 0.5 ? '#2a4a3a' : '#355a44';
          c.beginPath();
          c.moveTo(x - 50, 820);
          c.lineTo(x, 820 - h);
          c.lineTo(x + 50, 820);
          c.fill();
        }
        c.strokeStyle = 'rgba(230,240,255,0.5)';
        c.lineWidth = 2;
        for (let i = 0; i < 260; i++) {
          const x = 300 + r() * 1450, y = 120 + r() * 700;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x - 6, y + 26);
          c.stroke();
        }
        for (let i = 0; i < 50; i++) soft(c, 300 + r() * 1450, 120 + r() * 700, 6, 9, '#ffffff', 0.5, 1);
      });
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.stroke(win);
      line(c, 'M1025,120 L1025,820 M300,470 L1750,470', 18, '#e8e0d0');
      part(c, P('M260,820 L1790,820 L1790,860 L260,860 Z'), '#e8e0d0', { band: 0, ink: 7 });
    }),
  );
}

// ---------------------------------------------------------------------------------------------- Kentucky
/** The brochure: glossy, a grand campus, a crest, "A FINE CHRISTIAN EDUCATION" (900 x 1200). */
export function brochure() {
  return once('brochure', () =>
    canvasTex(900, 1200, (c) => {
      part(c, P('M20,20 L880,20 L880,1180 L20,1180 Z'), '#f8f2e2', { band: 0, ink: 8 });
      c.fillStyle = '#1e3a6a';
      c.fillRect(20, 20, 860, 220);
      label(c, 'ONEIDA', 450, 90, '900 92px Georgia, serif', '#f2d27a');
      label(c, 'BAPTIST INSTITUTE', 450, 180, '700 52px Georgia, serif', '#f8f2e2');
      // the campus, painted grand: columns, a lawn, a blue sky
      const pic = P('M80,300 L820,300 L820,800 L80,800 Z');
      inside(c, pic, () => {
        const sky = c.createLinearGradient(0, 300, 0, 800);
        sky.addColorStop(0, '#6aa8e8');
        sky.addColorStop(1, '#c8e4f8');
        c.fillStyle = sky;
        c.fillRect(80, 300, 740, 500);
        c.fillStyle = '#5aa84a';
        c.fillRect(80, 680, 740, 120);
        part(c, P('M220,680 L220,470 L450,380 L680,470 L680,680 Z'), '#f4ece0', { band: 30, ink: 6 });
        for (let x = 250; x < 660; x += 70) part(c, P(`M${x},680 L${x},500 L${x + 26},500 L${x + 26},680 Z`), '#ffffff', { band: 8, ink: 4 });
        part(c, P('M200,470 L450,370 L700,470 Z'), '#e8dcc8', { band: 10, ink: 6 });
        glow(c, 700, 360, 160, 'rgba(255,250,220,0.8)');
      });
      c.strokeStyle = '#b8902a';
      c.lineWidth = 10;
      c.stroke(pic);
      // the crest
      part(c, P('M450,840 L540,870 L530,960 C520,1010 480,1040 450,1050 C420,1040 380,1010 370,960 L360,870 Z'), '#1e3a6a', { band: 14, ink: 6 });
      label(c, '★', 450, 945, '900 60px Inter', '#f2d27a');
      label(c, 'A FINE CHRISTIAN EDUCATION', 450, 1100, '800 40px Georgia, serif', '#1e3a6a');
      c.fillStyle = 'rgba(255,255,255,0.25)'; // gloss
      c.beginPath();
      c.moveTo(20, 20);
      c.lineTo(500, 20);
      c.lineTo(20, 600);
      c.fill();
    }),
  );
}

/** The real place: a worn brick dormitory under the Appalachian ridges at dusk, a chain-link fence (2048 x 1152). */
export function schoolBG() {
  return once('schoolBG', () =>
    canvasTex(2048, 1152, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 700);
      sky.addColorStop(0, '#3a3450');
      sky.addColorStop(1, '#c87a5a');
      c.fillStyle = sky;
      c.fillRect(0, 0, 2048, 1152);
      // the ridges, layered
      const ridges: [string, number, number][] = [['#5a4a60', 420, 0.012], ['#3e3a4a', 520, 0.018], ['#2a2a36', 620, 0.009]];
      for (const [col, base, f] of ridges) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, 1152);
        for (let x = 0; x <= 2048; x += 16) c.lineTo(x, base - Math.sin(x * f) * 60 - Math.sin(x * f * 2.7) * 30);
        c.lineTo(2048, 1152);
        c.fill();
      }
      // the dorm: brick, three floors, a few lit windows, a sagging gutter
      const dorm = P('M520,860 L520,470 L1520,470 L1520,860 Z');
      part(c, dorm, '#8a4a34', { band: 40, ink: 8, top: 470, bottom: 860, hi: 0.15 });
      inside(c, dorm, () => {
        for (let y = 480; y < 860; y += 18) line(c, `M520,${y} L1520,${y}`, 2, '#5a2a1a', 0.4);
      });
      part(c, P('M500,470 L1540,470 L1500,430 L540,430 Z'), '#3a3036', { band: 6, ink: 7 });
      const r = rng(6);
      for (let y = 510; y < 820; y += 110)
        for (let x = 580; x < 1480; x += 120) {
          const lit = r() < 0.3;
          part(c, P(`M${x},${y} L${x + 70},${y} L${x + 70},${y + 70} L${x},${y + 70} Z`), lit ? '#ffd890' : '#2a2a36', { band: 0, ink: 5 });
          line(c, `M${x + 35},${y} L${x + 35},${y + 70} M${x},${y + 35} L${x + 70},${y + 35}`, 3, INK, 0.7);
          if (lit) glow(c, x + 35, y + 35, 70, 'rgba(255,210,140,0.35)');
        }
      line(c, 'M500,436 C800,450 1100,446 1540,440', 6, '#4a4a4a');
      // the yard and a chain-link fence
      c.fillStyle = '#4a4a3a';
      c.fillRect(0, 860, 2048, 292);
      c.strokeStyle = 'rgba(200,200,190,0.45)';
      c.lineWidth = 2;
      for (let x = -400; x < 2048; x += 28) {
        c.beginPath();
        c.moveTo(x, 900);
        c.lineTo(x + 180, 1080);
        c.moveTo(x + 180, 900);
        c.lineTo(x, 1080);
        c.stroke();
      }
      for (let x = 0; x < 2048; x += 300) line(c, `M${x},890 L${x},1090`, 10, '#6a6a66');
      line(c, 'M0,900 L2048,900', 8, '#6a6a66');
    }),
  );
}

/** The dorm room at night: cinderblock, a bunk, one bare bulb, a small window with the moon (2048 x 1152). */
export function dormBG() {
  return once('dormBG', () =>
    canvasTex(2048, 1152, (c) => {
      c.fillStyle = '#5a6470';
      c.fillRect(0, 0, 2048, 1152);
      for (let y = 0; y < 1152; y += 70) {
        line(c, `M0,${y} L2048,${y}`, 3, '#3a424c', 0.6);
        for (let x = (y / 70) % 2 ? 0 : 75; x < 2048; x += 150) line(c, `M${x},${y} L${x},${y + 70}`, 3, '#3a424c', 0.6);
      }
      // the window
      const win = P('M1450,200 L1750,200 L1750,440 L1450,440 Z');
      part(c, win, '#141c34', { band: 0, ink: 9 });
      inside(c, win, () => {
        glow(c, 1650, 270, 120, 'rgba(255,250,220,0.5)');
        c.fillStyle = '#fff8dc';
        c.beginPath();
        c.arc(1650, 270, 30, 0, Math.PI * 2);
        c.fill();
      });
      line(c, 'M1600,200 L1600,440 M1450,320 L1750,320', 10, '#8a8a8a');
      // the bare bulb and its pool of light
      line(c, 'M780,0 L780,150', 4, '#2a2a2a');
      glow(c, 780, 170, 700, 'rgba(255,210,140,0.45)');
      soft(c, 780, 170, 28, 34, '#fff4d0', 1, 2);
      // the bunk, its frame and a grey blanket
      line(c, 'M240,300 L240,1100 M900,300 L900,1100', 22, '#4a4a50');
      part(c, P('M220,560 L920,560 L920,640 L220,640 Z'), '#8a8a94', { band: 16, ink: 7 });
      part(c, P('M220,940 L920,940 L920,1020 L220,1020 Z'), '#7a8a7a', { band: 16, ink: 7 });
      line(c, 'M240,420 L900,420', 14, '#4a4a50');
      // a footlocker
      part(c, P('M1100,900 L1500,900 L1500,1080 L1100,1080 Z'), '#4a5a3a', { band: 30, ink: 7 });
      c.fillStyle = 'rgba(0,0,10,0.3)';
      c.fillRect(0, 0, 2048, 1152);
    }),
  );
}

/** A playing card (360 x 500): rank and suit, or the back. */
export function playingCard(rank: string, suit: '♠' | '♥' | '♦' | '♣' | 'back') {
  return once(`card:${rank}:${suit}`, () =>
    canvasTex(360, 500, (c) => {
      const b = P('M30,10 L330,10 C346,10 350,14 350,30 L350,470 C350,486 346,490 330,490 L30,490 C14,490 10,486 10,470 L10,30 C10,14 14,10 30,10 Z');
      if (suit === 'back') {
        part(c, b, '#2a4a8a', { band: 0, ink: 7 });
        inside(c, b, () => {
          c.strokeStyle = 'rgba(255,255,255,0.35)';
          c.lineWidth = 3;
          for (let k = -500; k < 500; k += 24) {
            c.beginPath();
            c.moveTo(k, 0);
            c.lineTo(k + 500, 500);
            c.moveTo(k + 500, 0);
            c.lineTo(k, 500);
            c.stroke();
          }
        });
        line(c, 'M40,40 L320,40 L320,460 L40,460 Z', 6, '#ffffff', 0.8);
        return;
      }
      part(c, b, '#fffdf6', { band: 0, ink: 7 });
      const red = suit === '♥' || suit === '♦';
      const col = red ? '#c8202a' : '#1a1a1e';
      c.textAlign = 'left';
      c.fillStyle = col;
      c.font = '900 64px Georgia, serif';
      c.fillText(rank, 32, 78);
      c.font = '700 56px Georgia, serif';
      c.fillText(suit, 34, 136);
      label(c, suit, 180, 270, '700 200px Georgia, serif', col);
    }),
  );
}

/** Raised scars on a shoulder, for a quick glimpse (400 x 300): skin, three healed lines with stitch marks. */
export function scars(skin: string) {
  return once('scars:' + skin, () =>
    canvasTex(400, 300, (c) => {
      const s = P('M20,40 C120,10 300,10 380,50 L380,280 L20,280 Z');
      part(c, s, skin, { band: 30, ink: 0 });
      for (const [x, y, a] of [[120, 120, 0.4], [220, 170, -0.3], [280, 100, 0.2]]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        line(c, 'M-70,0 L70,0', 10, mix(skin, '#8a2a3a', 0.55));
        for (let k = -60; k <= 60; k += 20) line(c, `M${k},-10 L${k},10`, 3, mix(skin, '#6a1a2a', 0.6));
        c.restore();
      }
    }),
  );
}

/** A plain wooden table seen from the front, its top a thin band (2000 x 600; the top edge at y 120). */
export function woodTable(col = '#8a5a34') {
  return once('woodTable:' + col, () =>
    canvasTex(2000, 600, (c) => {
      part(c, P('M60,40 L1940,40 L2000,120 L0,120 Z'), mix(col, '#ffffff', 0.18), { band: 0, ink: 7, top: 40, bottom: 120, hi: 0.3 });
      part(c, P('M0,120 L2000,120 L2000,600 L0,600 Z'), col, { band: 60, ink: 7, top: 120, bottom: 600, hi: 0.15 });
      for (let y = 160; y < 600; y += 46) line(c, `M0,${y} C600,${y + 10} 1400,${y - 10} 2000,${y}`, 3, mix(col, '#000000', 0.35), 0.5);
    }),
  );
}

/** Green card-table felt, seen from above (1024 x 1024). */
export function felt() {
  return once('felt', () =>
    canvasTex(1024, 1024, (c) => {
      const g = c.createRadialGradient(512, 512, 60, 512, 512, 720);
      g.addColorStop(0, '#2a7a4a');
      g.addColorStop(1, '#0e2a1a');
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 1024);
      const r = rng(3);
      for (let i = 0; i < 3000; i++) {
        c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)';
        c.fillRect(r() * 1024, r() * 1024, 2, 2);
      }
    }),
  );
}
