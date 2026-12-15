// Sets and props for Chapter 5, "Under Oath" (late 2026): the data centre, the Capitol, wire headlines, front pages,
// case files (people in the news appear only as silhouettes with names: no likenesses), a phone feed, the 33-year
// timeline, the resignation letter, the boardroom and the empty chair, the $1 paycheck, the day counter.
// Flat and premium, like ch4: solid fills, clean sans type, thin rules; no glows.
import * as THREE from 'three';
import { P, canvasTex, line, part } from './toon';

const INKC = '#16161c';
const PAPER = '#e9e4d8';
const RED = '#c8303a';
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
function wrap(c: CanvasRenderingContext2D, s: string, x: number, y: number, maxW: number, lh: number) {
  let ln = '';
  for (const w of s.split(' ')) {
    if (c.measureText(ln + w).width > maxW && ln) {
      c.fillText(ln.trim(), x, y);
      ln = '';
      y += lh;
    }
    ln += w + ' ';
  }
  c.fillText(ln.trim(), x, y);
  return y;
}
/** A head-and-shoulders silhouette: the way people in the news are shown (no faces). */
function silhouette(c: CanvasRenderingContext2D, x: number, y: number, s: number, col: string, hair: 'long' | 'short') {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, 62 * s, 76 * s, 0, 0, Math.PI * 2);
  c.fill();
  if (hair === 'long') {
    c.beginPath();
    c.moveTo(x - 70 * s, y - 20 * s);
    c.quadraticCurveTo(x - 90 * s, y + 110 * s, x - 60 * s, y + 140 * s);
    c.lineTo(x + 60 * s, y + 140 * s);
    c.quadraticCurveTo(x + 90 * s, y + 110 * s, x + 70 * s, y - 20 * s);
    c.fill();
  }
  c.beginPath();
  c.moveTo(x - 150 * s, y + 230 * s);
  c.quadraticCurveTo(x - 140 * s, y + 100 * s, x, y + 95 * s);
  c.quadraticCurveTo(x + 140 * s, y + 100 * s, x + 150 * s, y + 230 * s);
  c.fill();
}

/** A data hall: rows of racks running to a vanishing point, status lights (2048 x 1152). */
export function datacenterBG() {
  return once('datacenterBG', () =>
    canvasTex(2048, 1152, (c) => {
      rect(c, 0, 0, 2048, 1152, '#14171e');
      rect(c, 0, 760, 2048, 392, '#1c2028');
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const k = i / 9, k2 = (i + 1) / 9;
          const x0 = 1024 + side * (980 - 820 * k), x1 = 1024 + side * (980 - 820 * k2);
          const top0 = 120 + 300 * k, top1 = 120 + 300 * k2, bot0 = 900 - 300 * k, bot1 = 900 - 300 * k2;
          part(c, P(`M${x0},${top0} L${x1},${top1} L${x1},${bot1} L${x0},${bot0} Z`), i % 2 ? '#22262f' : '#262b35', { band: 0, ink: 3 });
          for (let r = 0; r < 10; r++) {
            const y = top0 + (bot0 - top0) * (0.08 + r * 0.09);
            const on = (i * 7 + r * 3) % 4;
            rect(c, Math.min(x0, x1) + Math.abs(x1 - x0) * 0.2, y, Math.max(3, Math.abs(x1 - x0) * 0.12), Math.max(2, (bot0 - top0) * 0.012), on ? '#5ac878' : '#d8a03a');
          }
        }
      }
      for (let i = 0; i < 6; i++) line(c, `M${1024 - 160 + i * 64},600 L${1024 - 900 + i * 360},1152`, 2, '#2a303a');
    }),
  );
}
/** The Capitol at dusk: a flat dome silhouette, columns, steps (2048 x 1152). */
export function capitolBG() {
  return once('capitolBG', () =>
    canvasTex(2048, 1152, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 900);
      g.addColorStop(0, '#2a3048');
      g.addColorStop(1, '#8a6a68');
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 1152);
      const col = '#d8d2c4', sh = '#b8b2a4';
      rect(c, 300, 620, 1448, 260, col);
      for (let x = 340; x < 1720; x += 70) rect(c, x, 650, 26, 210, sh);
      rect(c, 760, 470, 528, 160, col);
      for (let x = 790; x < 1270; x += 48) rect(c, x, 495, 18, 120, sh);
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(1024, 470, 250, 220, 0, Math.PI, 0);
      c.fill();
      rect(c, 1000, 210, 48, 50, col);
      line(c, 'M1024,210 L1024,150', 10, col);
      for (let i = 0; i < 6; i++) rect(c, 260 - i * 20, 880 + i * 24, 1528 + i * 40, 24, i % 2 ? '#c8c2b4' : '#bcb6a8');
      rect(c, 0, 1024, 2048, 128, '#3a3a42');
    }),
  );
}
/** A wire-service headline card (1200 x 520): outlet strip, a date, the headline. Generic, no real outlet. */
export function headline(kicker: string, head: string, date: string) {
  return once('head:' + head, () =>
    canvasTex(1200, 520, (c) => {
      rect(c, 10, 10, 1180, 500, PAPER, 18);
      rect(c, 10, 10, 1180, 70, INKC, 18);
      rect(c, 10, 60, 1180, 20, INKC);
      text(c, 'THE WIRE', 50, 46, '900 34px Inter', PAPER, 'left');
      text(c, date, 1150, 46, '600 26px Inter', '#a8a6a0', 'right');
      text(c, kicker, 50, 125, '800 28px Inter', RED, 'left');
      c.font = '800 54px Georgia, serif';
      c.fillStyle = INKC;
      c.textAlign = 'left';
      wrap(c, head, 50, 210, 1100, 66);
    }),
  );
}
/** A front page with a given headline (900 x 1100). */
export function frontPage(head: string, sub: string) {
  return once('front:' + head, () =>
    canvasTex(900, 1100, (c) => {
      rect(c, 20, 20, 860, 1060, '#dcd6c8');
      text(c, 'THE DAILY LEDGER', 450, 90, '900 64px Georgia, serif', INKC);
      rect(c, 60, 130, 780, 4, INKC);
      text(c, 'NOVEMBER 2026', 450, 160, '600 28px Georgia, serif', '#4a4a50');
      c.font = '900 96px Georgia, serif';
      c.fillStyle = INKC;
      c.textAlign = 'center';
      const y = wrap(c, head, 450, 270, 780, 104);
      text(c, sub, 450, y + 90, 'italic 500 36px Georgia, serif', '#3a3a40');
      rect(c, 60, y + 140, 780, 3, INKC);
      for (let col = 0; col < 3; col++) for (let yy = y + 180; yy < 1040; yy += 30) rect(c, 70 + col * 265, yy, 230 - ((yy * 7 + col * 13) % 60), 10, '#8a8680');
    }),
  );
}
/** A case file (1000 x 1300): a silhouette, a name, fields; an optional stamp. */
export function caseFile(o: { title: string; name: string; fields: [string, string][]; hair: 'long' | 'short'; stamp?: string; stampCol?: string }) {
  return once('case:' + o.title + o.name + (o.stamp ?? ''), () =>
    canvasTex(1000, 1300, (c) => {
      part(c, P('M40,90 L360,90 L400,40 L960,40 L960,1260 L40,1260 Z'), '#c8b07a', { band: 0, ink: 6 }); // the folder
      rect(c, 80, 120, 840, 1100, PAPER, 6);
      text(c, o.title, 120, 190, '900 40px Inter', INKC, 'left');
      rect(c, 120, 225, 760, 3, INKC);
      rect(c, 120, 270, 300, 360, '#cfc8b8', 4);
      silhouette(c, 270, 400, 1, '#5a5650', o.hair);
      text(c, 'NAME', 470, 300, '700 26px Inter', '#6a6a70', 'left');
      text(c, o.name, 470, 350, '900 52px Inter', INKC, 'left');
      o.fields.forEach(([k, v], i) => {
        text(c, k, 470, 430 + i * 90, '700 24px Inter', '#6a6a70', 'left');
        c.font = '700 32px Inter';
        c.fillStyle = INKC;
        c.textAlign = 'left';
        wrap(c, v, 470, 468 + i * 90, 400, 34);
      });
      for (let y = 760; y < 1180; y += 36) rect(c, 120, y, 600 + ((y * 13) % 160), 12, '#b8b4aa');
      if (o.stamp) {
        c.save();
        c.translate(500, 900);
        c.rotate(-0.22);
        c.strokeStyle = o.stampCol ?? RED;
        c.lineWidth = 12;
        c.strokeRect(-400, -90, 800, 180);
        c.font = '900 56px Inter';
        c.fillStyle = o.stampCol ?? RED;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        wrap(c, o.stamp, 0, o.stamp.length > 22 ? -30 : 0, 740, 62);
        c.restore();
      }
    }),
  );
}
/** A phone feed (live): notifications sliding in, newest on top. */
export function drawFeed(c: CanvasRenderingContext2D, w: number, h: number, k: number, items: [string, string][]) {
  rect(c, 0, 0, w, h, '#15161b');
  text(c, '9:41', w * 0.08, h * 0.04, `700 ${h * 0.028}px Inter`, '#c8cad2', 'left');
  const n = Math.min(items.length, Math.floor(k * items.length + 0.999));
  for (let i = 0; i < n; i++) {
    const j = n - 1 - i;
    const slide = i === 0 ? Math.min(1, (k * items.length - (n - 1)) * 3) : 1;
    const y = h * 0.09 + i * h * 0.155 - (1 - slide) * h * 0.1;
    rect(c, w * 0.05, y, w * 0.9, h * 0.14, '#262830', h * 0.025);
    rect(c, w * 0.09, y + h * 0.03, h * 0.05, h * 0.05, RED, h * 0.012);
    text(c, items[j][0], w * 0.09 + h * 0.07, y + h * 0.045, `800 ${h * 0.026}px Inter`, '#e0505a', 'left');
    c.font = `600 ${h * 0.03}px Inter`;
    c.fillStyle = '#e2e2e6';
    c.textAlign = 'left';
    wrap(c, items[j][1], w * 0.09, y + h * 0.095, w * 0.8, h * 0.034);
  }
}
/** A flat phone body with a hole for the live feed (600 x 1200). */
export function phone() {
  return once('phone', () =>
    canvasTex(600, 1200, (c) => {
      rect(c, 10, 10, 580, 1180, '#1a1a1e', 70);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      rect(c, 40, 40, 520, 1120, '#000', 46);
      c.restore();
    }),
  );
}
/** The 33-year timeline, 1993 to 2026, drawn out to k. */
export function drawTimeline(c: CanvasRenderingContext2D, w: number, h: number, k: number) {
  rect(c, 0, 0, w, h, '#1a1b21');
  text(c, 'ONE CEO · 33 YEARS', w * 0.06, h * 0.12, `800 ${h * 0.065}px Inter`, '#e2e2e6', 'left');
  const x0 = w * 0.08, x1 = w * 0.92, y = h * 0.55;
  const X = (yr: number) => x0 + ((yr - 1993) / 33) * (x1 - x0);
  rect(c, x0, y - 3, x1 - x0, 6, '#3a3c46');
  rect(c, x0, y - 3, (x1 - x0) * k, 6, '#76b900');
  const marks: [number, string, string][] = [[1993, '1993', 'FOUNDED'], [1997, '1997', 'RIVA 128'], [1999, '1999', 'THE GPU'], [2006, '2006', 'CUDA'], [2012, '2012', 'ALEXNET'],
    [2022, '2022', 'CHATGPT'], [2026, 'NOV 11', 'RESIGNS']];
  marks.forEach(([yr, a, b], i) => {
    if ((yr - 1993) / 33 > k + 0.001) return;
    const x = X(yr), up = i % 2 === 0;
    const last = i === marks.length - 1;
    rect(c, x - h * 0.018, y - h * 0.018, h * 0.036, h * 0.036, last ? RED : '#e2e2e6', h * 0.018);
    rect(c, x - 1, up ? y - h * 0.16 : y + h * 0.02, 2, h * 0.14, '#5a5c66');
    text(c, a, x, up ? y - h * 0.22 : y + h * 0.2, `800 ${h * 0.045}px Inter`, last ? '#e0505a' : '#e2e2e6');
    text(c, b, x, up ? y - h * 0.28 : y + h * 0.26, `600 ${h * 0.034}px Inter`, '#9a9ca8');
  });
}
/** The resignation letter (900 x 1100); k writes the signature. */
export function letter(k: number) {
  const step = Math.round(k * 10);
  return once('letter:' + step, () =>
    canvasTex(900, 1100, (c) => {
      rect(c, 30, 30, 840, 1040, PAPER);
      text(c, 'November 11, 2026', 90, 120, '500 30px Georgia, serif', '#3a3a40', 'left');
      text(c, 'To the Board of Directors,', 90, 210, '500 34px Georgia, serif', INKC, 'left');
      text(c, 'I hereby resign as', 90, 290, '500 34px Georgia, serif', INKC, 'left');
      text(c, 'Chief Executive Officer.', 90, 340, '700 34px Georgia, serif', INKC, 'left');
      for (let y = 420; y < 780; y += 44) rect(c, 90, y, 640 - ((y * 11) % 140), 10, '#bcb8ae');
      line(c, 'M90,960 L560,960', 3, '#6a6a70');
      if (step > 0) {
        c.save();
        c.beginPath();
        c.rect(90, 820, 470 * (step / 10), 140);
        c.clip();
        line(c, 'M100,920 C140,850 170,960 210,900 C240,860 260,940 300,910 C330,880 350,930 390,905 C430,880 470,930 540,890', 7, '#1a2a6a');
        c.restore();
      }
    }),
  );
}
/** The boardroom: a glass wall onto the city, a long table's far end (2048 x 1152). */
export function boardroomBG() {
  return once('boardroomBG', () =>
    canvasTex(2048, 1152, (c) => {
      rect(c, 0, 0, 2048, 1152, '#2a2e38');
      const g = c.createLinearGradient(0, 120, 0, 760);
      g.addColorStop(0, '#5a6a8a');
      g.addColorStop(1, '#c8a88a');
      c.fillStyle = g;
      c.fillRect(160, 120, 1728, 640);
      for (let i = 0; i < 24; i++) {
        const x = 170 + i * 72, hh = 120 + ((i * 89) % 300);
        rect(c, x, 760 - hh, 60, hh, '#3a4258');
      }
      for (let x = 160; x <= 1888; x += 288) rect(c, x - 6, 120, 12, 640, '#1e222a');
      rect(c, 0, 760, 2048, 392, '#22252e');
    }),
  );
}
/** A high-backed executive chair, front on (700 x 1100). */
export function chair() {
  return once('chair', () =>
    canvasTex(700, 1100, (c) => {
      rect(c, 130, 40, 440, 560, '#1e1e24', 70);
      rect(c, 170, 80, 360, 480, '#2a2a32', 50);
      rect(c, 100, 560, 500, 120, '#1e1e24', 30);
      rect(c, 80, 470, 70, 200, '#26262c', 20);
      rect(c, 550, 470, 70, 200, '#26262c', 20);
      rect(c, 330, 680, 40, 260, '#5a5c64');
      for (const a of [-1, -0.4, 0.4, 1]) line(c, `M350,940 L${350 + a * 260},${1010 + Math.abs(a) * 10}`, 22, '#4a4c54');
    }),
  );
}
/** A paycheck (1400 x 600): one dollar. */
export function paycheck() {
  return once('paycheck', () =>
    canvasTex(1400, 600, (c) => {
      rect(c, 10, 10, 1380, 580, '#d8e2d4', 16);
      rect(c, 10, 10, 1380, 90, '#4a6a5a', 16);
      rect(c, 10, 80, 1380, 20, '#4a6a5a');
      text(c, 'ANNUAL SALARY', 60, 56, '800 40px Inter', '#e8f0e8', 'left');
      text(c, 'FY2027 – FY2028', 1340, 56, '600 32px Inter', '#c8d8c8', 'right');
      text(c, 'PAY TO THE ORDER OF', 60, 180, '600 28px Inter', '#4a5a50', 'left');
      text(c, 'Jen-Hsun Huang', 60, 240, 'italic 700 58px Georgia, serif', INKC, 'left');
      rect(c, 980, 170, 360, 110, PAPER, 8);
      text(c, '$1.00', 1160, 226, '900 72px Inter', INKC);
      text(c, 'One and 00/100 dollars', 60, 350, 'italic 500 40px Georgia, serif', INKC, 'left');
      rect(c, 60, 380, 860, 3, '#6a7a70');
      text(c, 'BONUS: NONE', 60, 480, '800 40px Inter', RED, 'left');
      line(c, 'M960,500 C1020,450 1060,520 1120,470 C1160,440 1200,500 1300,460', 6, '#1a2a6a');
    }),
  );
}
/** A day counter tile (600 x 600). */
export function dayTile(n: number) {
  return once('day:' + n, () =>
    canvasTex(600, 600, (c) => {
      rect(c, 20, 20, 560, 560, PAPER, 24);
      rect(c, 20, 20, 560, 120, INKC, 24);
      rect(c, 20, 110, 560, 30, INKC);
      text(c, 'DAY', 300, 82, '900 64px Inter', PAPER);
      text(c, String(n), 300, 360, '900 280px Inter', n >= 11 ? '#3a8a4a' : INKC);
    }),
  );
}
/** The world as flat dots of light: the engine everything runs on (2048 x 1024), drawn to k. */
export function drawEngineWorld(c: CanvasRenderingContext2D, w: number, h: number, k: number, proj: (lon: number, lat: number) => [number, number]) {
  c.clearRect(0, 0, w, h);
  const r = (s: number) => ((s * 9301 + 49297) % 233280) / 233280;
  const n = Math.floor(160 * k);
  for (let i = 0; i < n; i++) {
    // cluster around big metros
    const hubs: [number, number][] = [[-122, 37.5], [-74, 40.7], [-87.6, 41.9], [-97, 32.8], [-0.1, 51.5], [8.7, 50.1], [2.3, 48.9], [139.7, 35.7], [127, 37.5], [103.8, 1.3], [77.6, 13], [121.5, 31.2], [-46.6, -23.5], [151.2, -33.9], [55.3, 25.2]];
    const [lo, la] = hubs[i % hubs.length];
    const [u, v] = proj(lo + (r(i * 3 + 1) - 0.5) * 14, la + (r(i * 7 + 2) - 0.5) * 8);
    rect(c, u * w - 11, v * h - 11, 22, 22, '#76b900', 11);
  }
}
