// Venice, 1473: the monastery cloister where 14-year-old Jakob is sent, opening onto the Rialto quay where he learns
// double-entry bookkeeping. Built in depth, like the reference's layout (our own drawing, our own details):
//   far   - the Grand Canal at sunset: palazzi with ogee windows and funnel chimneys, Byzantine domes and a campanile,
//           the WOODEN Rialto of 1473 (a lifting middle span, little shops along its ramps), a merchant ship at anchor
//   water - a real flat canal surface below the quay, the sun's streak on it, painted gondola and mooring poles on it
//   mid   - the paved quay (masegni), market stalls (silk, spices), barrels and sacks, Jakob's banco with the ledger
//   left  - the cloister: an arcade of round arches on marble columns (turned to run along the quay, so it has real
//           perspective), the walk behind it in cool blue shade, its inner wall with a door and a faded fresco
//   near  - a dark stone arch framing the wide shot, an iron lantern hanging in it
// Light: a low warm sun down the canal, cool blue shade under the cloister. No glow: lit glass is a flat warm fill.
import React from 'react';
import { INK, o } from '../kit';
import { ANCHORS as A } from '../anchors';
import { rnd } from '../lib/room';

const STONE = '#b09c7e', ISTRIA = '#e4d9c4', SHADE = '#4a5272';
const WOOD = '#7a5236', WOOD_D = '#4e321e', WOOD_L = '#9a6c48';
const CRIM = '#9a2430', OCHRE = '#c88a30', CREAM = '#eadcb8', BRASS = '#c9a044', BRASS_D = '#8a6a24';
/** the far bank's card: metres per px, and the water level below the quay (m) */
export const BG_U = 0.03, WATER_DROP = 0.35;
/** where the sun sits in the far card (px), so the water's streak can line up under it */
export const SUN = { x: 1090, y: 520 };

// ------------------------------------------------------------------------------------------------ far: the Grand Canal
/** an ogee-headed Venetian Gothic window: sill at y, w wide, h tall to its point */
const ogee = (x: number, y: number, w: number, h: number) => {
  const s = y - h + w * 0.7;
  return `M${x} ${y} L${x} ${s} C${x} ${s - w * 0.4} ${x + w * 0.5} ${s - w * 0.3} ${x + w * 0.5} ${s - w * 0.7} C${x + w * 0.5} ${s - w * 0.3} ${x + w} ${s - w * 0.4} ${x + w} ${s} L${x + w} ${y} Z`;
};

/** a palazzo facade on the canal: a water gate, a piano nobile with a balcony, ogee windows (a few lit at dusk),
 *  funnel chimneys on the roof. s scales the details (smaller = farther down the canal) */
function Palazzo({ x, base, w, h, c, s, seed, shade = 0 }: { x: number; base: number; w: number; h: number; c: string; s: number; seed: number; shade?: number }) {
  const r = rnd(seed), top = base - h, lw = Math.max(1.2, 2.4 * s);
  const n = Math.max(2, Math.floor(h / (92 * s))), fh = (h - 16 * s) / n, ww = 15 * s;
  const cols = Math.max(2, Math.floor((w - 16 * s) / (32 * s))), gap = (w - cols * ww) / (cols + 1);
  const wins: React.ReactElement[] = [];
  for (let k = 1; k < n; k++) {
    const sill = base - k * fh - 8 * s, wh = fh * 0.6;
    for (let i = 0; i < cols; i++) {
      const wx = x + gap + i * (ww + gap), lit = r() < 0.13;
      wins.push(<path key={`${k}-${i}`} d={ogee(wx, sill, ww, wh)} fill={lit ? '#f2c878' : '#3c2c38'} stroke={INK} strokeWidth={lw * 0.7} />);
    }
    if (k === 1) wins.push(<rect key={`b${k}`} x={x + gap * 0.5} y={sill - 2 * s} width={w - gap} height={6 * s} fill="#ece2d0" stroke={INK} strokeWidth={lw * 0.6} />);
  }
  const gw = Math.min(w * 0.3, 46 * s), gx = x + (w - gw) / 2, gh = fh * 0.78;
  const chim = [0.18, 0.52, 0.84].slice(0, 1 + (seed % 3));
  return (
    <g>
      {chim.map((f) => {
        const cx = x + w * f;
        return (
          <g key={f}>
            <rect x={cx - 3.5 * s} y={top - 28 * s} width={7 * s} height={28 * s} fill="#8a5a48" stroke={INK} strokeWidth={lw * 0.7} />
            <path d={`M${cx - 4 * s} ${top - 28 * s} L${cx - 12 * s} ${top - 44 * s} L${cx + 12 * s} ${top - 44 * s} L${cx + 4 * s} ${top - 28 * s} Z`} fill="#9a6a52" stroke={INK} strokeWidth={lw * 0.7} />
          </g>
        );
      })}
      <rect x={x} y={top} width={w} height={h} fill={c} stroke={INK} strokeWidth={lw} />
      <rect x={x - 3 * s} y={top - 6 * s} width={w + 6 * s} height={8 * s} fill="#ece2d0" stroke={INK} strokeWidth={lw * 0.7} />
      {wins}
      <path d={`M${gx} ${base} L${gx} ${base - gh + gw / 2} A${gw / 2} ${gw / 2} 0 0 1 ${gx + gw} ${base - gh + gw / 2} L${gx + gw} ${base} Z`} fill="#2e2430" stroke={INK} strokeWidth={lw * 0.8} />
      <rect x={x} y={base - 7 * s} width={w} height={7 * s} fill="#e6dccb" stroke={INK} strokeWidth={lw * 0.6} />
      {shade ? <rect x={x - 4 * s} y={top - 46 * s} width={w + 8 * s} height={h + 46 * s} fill="#2a2850" opacity={shade} /> : <rect x={x + w - 7 * s} y={top} width={7 * s} height={h} fill="#ffcc90" opacity={0.5} />}
    </g>
  );
}

/** a Byzantine dome on its drum (y = the drum's foot), lit on the sun side, a lantern and cross on top */
function Dome({ x, y, r }: { x: number; y: number; r: number }) {
  const y0 = y - r * 0.5, t = y - r * 1.4;
  return (
    <g>
      <rect x={x - r * 0.82} y={y0} width={r * 1.64} height={r * 0.5} fill="#b89a86" stroke={INK} strokeWidth={2} />
      {[-0.5, -0.17, 0.17, 0.5].map((f) => <path key={f} d={`M${x + f * r - 4} ${y - r * 0.08} L${x + f * r - 4} ${y0 + r * 0.16} A4 4 0 0 1 ${x + f * r + 4} ${y0 + r * 0.16} L${x + f * r + 4} ${y - r * 0.08} Z`} fill="#3c2c38" />)}
      <path d={`M${x - r} ${y0} C${x - r} ${y0 - r * 1.2} ${x + r} ${y0 - r * 1.2} ${x + r} ${y0} Z`} fill="#7c849c" stroke={INK} strokeWidth={2} />
      <path d={`M${x + r * 0.2} ${t + 1} C${x + r * 0.8} ${t + r * 0.1} ${x + r} ${y0 - r * 0.5} ${x + r} ${y0} L${x + r * 0.45} ${y0} C${x + r * 0.5} ${y0 - r * 0.5} ${x + r * 0.4} ${t + r * 0.2} ${x + r * 0.2} ${t + 1} Z`} fill="#e0bca4" opacity={0.6} />
      {[-0.55, 0, 0.55].map((f) => <path key={f} d={`M${x + f * r} ${y0} C${x + f * r * 0.9} ${y0 - r * 0.6} ${x + f * r * 0.5} ${t + r * 0.2} ${x} ${t}`} fill="none" stroke="#5a6078" strokeWidth={1.5} />)}
      <rect x={x - r * 0.12} y={t - r * 0.34} width={r * 0.24} height={r * 0.34} fill="#b89a86" stroke={INK} strokeWidth={1.6} />
      <circle cx={x} cy={t - r * 0.42} r={r * 0.1} fill="#7c849c" stroke={INK} strokeWidth={1.4} />
      <path d={`M${x} ${t - r * 0.5} L${x} ${t - r * 0.78} M${x - r * 0.08} ${t - r * 0.68} L${x + r * 0.08} ${t - r * 0.68}`} stroke={BRASS} strokeWidth={2.4} />
    </g>
  );
}

/** a cloud bank lit from below by the low sun: a warm rim under a dusky body */
function Cloud({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) {
  const r = rnd(seed), n = 5;
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) {
    const a = x + (w * i) / n, b = x + (w * (i + 1)) / n, hh = h * (0.55 + r() * 0.6);
    d += ` C${a} ${y - hh} ${b} ${y - hh} ${b} ${y}`;
  }
  d += ' Z';
  return (
    <g>
      <path d={d} fill="#f2b080" transform="translate(4 7)" />
      <path d={d} fill="#93698a" stroke={INK} strokeWidth={2} strokeOpacity={0.45} />
    </g>
  );
}

/** the wooden Rialto of 1473: ramps on timber piles, a lifting middle span between two hoist frames, little shops
 *  along both ramps; backlit by the sun, so dark wood with a warm top edge */
function Rialto() {
  const L = 860, R = 1300, C = 1080, base = 696;
  const uy = (x: number) => (x < C - 40 ? 682 - ((x - L) / (C - 40 - L)) * 60 : x > C + 40 ? 622 + ((x - C - 40) / (R - C - 40)) * 60 : 622);
  const piles: number[] = [];
  for (let x = L + 10; x < R - 6; x += 20) if (Math.abs(x - C) > 50) piles.push(x);
  const shops: number[] = [];
  for (let x = L + 24; x < C - 56; x += 28) shops.push(x);
  for (let x = C + 60; x < R - 20; x += 28) shops.push(x);
  const sc = ['#8a5c3e', '#7a4e36', '#9a6a46', '#84563a'];
  return (
    <g>
      {piles.map((x) => <line key={x} x1={x} y1={base + 2} x2={x} y2={uy(x)} stroke="#4a3228" strokeWidth={5} />)}
      {piles.slice(0, -1).map((x, i) => <path key={`x${x}`} d={`M${x} ${base - 2} L${piles[i + 1]} ${(uy(x) + base) / 2} M${piles[i + 1]} ${base - 2} L${x} ${(uy(x) + base) / 2}`} stroke="#4a3228" strokeWidth={2.5} fill="none" />)}
      {[C - 46, C - 40, C + 40, C + 46].map((x) => <line key={x} x1={x} y1={base + 2} x2={x} y2={622} stroke="#4a3228" strokeWidth={7} />)}
      {shops.map((x, i) => {
        const y = uy(x + 12) - 14;
        return (
          <g key={`s${x}`}>
            <rect x={x} y={y - 24} width={24} height={24} fill={sc[i % 4]} stroke={INK} strokeWidth={1.6} />
            <path d={`M${x - 3} ${y - 24} L${x + 12} ${y - 35} L${x + 27} ${y - 24} Z`} fill="#a4523a" stroke={INK} strokeWidth={1.6} />
            <rect x={x + 8} y={y - 14} width={8} height={14} fill="#2e2226" />
          </g>
        );
      })}
      <path d={`M${L - 10} 684 L${C - 40} ${uy(C - 40) - 14} L${C + 40} ${uy(C + 40) - 14} L${R + 10} 684 L${R + 10} 698 L${C + 40} ${uy(C + 40)} L${C - 40} ${uy(C - 40)} L${L - 10} 698 Z`} fill="#6a4632" stroke={INK} strokeWidth={2} />
      <path d={`M${L - 10} 684 L${C - 40} ${uy(C - 40) - 14} L${C + 40} ${uy(C + 40) - 14} L${R + 10} 684`} fill="none" stroke="#f0a868" strokeWidth={2} />
      {/* the hoist frames over the lifting span, with their chains */}
      {[C - 44, C + 44].map((x) => <rect key={x} x={x - 4} y={548} width={8} height={60} fill="#4a3228" stroke={INK} strokeWidth={1.6} />)}
      <rect x={C - 56} y={544} width={112} height={8} fill="#4a3228" stroke={INK} strokeWidth={1.6} />
      <path d={`M${C - 50} 552 L${C - 12} 606 M${C + 50} 552 L${C + 12} 606`} stroke="#2a1e18" strokeWidth={1.6} />
    </g>
  );
}

/** a merchant ship riding at anchor: high stern castle, furled sails on the yards, a lateen mizzen, a red pennant */
function Ship() {
  return (
    <g>
      {[[1630, 708, 400], [1545, 700, 470], [1745, 652, 500]].map(([x, b, t]) => <line key={x} x1={x} y1={b} x2={x} y2={t} stroke="#3a2a20" strokeWidth={6} />)}
      <path d="M1630 404 L1496 690 M1630 404 L1792 652 M1545 474 L1498 690 M1630 420 L1600 706 M1630 420 L1616 706 M1630 420 L1648 708 M1630 420 L1664 708" stroke="#2e2420" strokeWidth={1.3} fill="none" />
      <path d="M1698 606 L1806 468" stroke="#3a2a20" strokeWidth={4} />
      <path d="M1704 598 C1730 560 1770 520 1800 476 C1790 540 1760 590 1720 606 Z" fill="#e6d4b2" stroke={INK} strokeWidth={1.8} />
      {[[1566, 1694, 452], [1590, 1670, 414], [1506, 1584, 502]].map(([a, b, y]) => <rect key={y} x={a} y={y - 6} width={b - a} height={12} rx={6} fill="#e4d6b8" stroke={INK} strokeWidth={1.8} />)}
      <path d="M1630 400 L1682 408 L1630 416 Z" fill="#a8162a" stroke={INK} strokeWidth={1.2} />
      <path d="M1494 688 C1518 712 1530 738 1560 742 L1760 742 C1780 730 1790 700 1794 650 L1730 650 L1730 700 L1580 706 C1550 704 1520 698 1494 688 Z" fill="#4a3022" stroke={INK} strokeWidth={2.4} />
      <path d="M1506 700 C1560 714 1660 716 1786 708" stroke="#b8862e" strokeWidth={4} fill="none" />
      <path d="M1520 716 C1580 726 1680 726 1784 720" stroke="#8a2026" strokeWidth={4} fill="none" />
      {[1742, 1758, 1774].map((x) => <rect key={x} x={x} y={664} width={9} height={11} fill="#f2c878" stroke={INK} strokeWidth={1.2} />)}
      <path d="M1496 690 C1520 712 1530 736 1556 742" stroke="#f0a868" strokeWidth={2} fill="none" />
    </g>
  );
}

/** the far card: the Grand Canal at sunset, looking down the water to the Rialto. Its waterline (HORIZON_Y) meets
 *  the real water surface, so the film stands it at the water level */
export function VeniceView() {
  const W = A.W, WL = A.HORIZON_Y;
  const left = [
    { x: -10, w: 236, h: 440, c: '#c98e72', s: 1, base: 744 },
    { x: 226, w: 180, h: 366, c: '#d8b080', s: 0.9, base: 735 },
    { x: 406, w: 150, h: 300, c: '#b97a68', s: 0.8, base: 726 },
    { x: 556, w: 128, h: 250, c: '#dcc0a0', s: 0.7, base: 716 },
    { x: 684, w: 106, h: 200, c: '#c4886e', s: 0.6, base: 707 },
    { x: 790, w: 76, h: 160, c: '#d0a888', s: 0.5, base: 699 },
  ];
  const outL = [
    { x: -960, w: 420, h: 620, c: '#d4a482', s: 1.3, base: 760 },
    { x: -540, w: 300, h: 520, c: '#b98270', s: 1.15, base: 752 },
    { x: -240, w: 230, h: 470, c: '#dcc0a0', s: 1.05, base: 748 },
  ];
  const outR = [
    { x: 1938, w: 230, h: 470, c: '#c49076', s: 1.05, base: 748 },
    { x: 2168, w: 300, h: 540, c: '#d8b890', s: 1.15, base: 752 },
    { x: 2468, w: 420, h: 620, c: '#b47c66', s: 1.3, base: 760 },
  ];
  const right = [
    { x: 1300, w: 90, h: 170, c: '#c89478', s: 0.5, base: 699 },
    { x: 1390, w: 118, h: 212, c: '#b0786a', s: 0.6, base: 707 },
    { x: 1508, w: 140, h: 262, c: '#d4b08a', s: 0.7, base: 716 },
    { x: 1648, w: 160, h: 322, c: '#c0846e', s: 0.82, base: 728 },
    { x: 1808, w: 130, h: 410, c: '#d8b890', s: 0.95, base: 744 },
  ];
  const far = (p: (typeof left)[number], i: number, shade: number) => <Palazzo key={`${shade}${i}`} {...p} seed={11 + i * 7 + (shade ? 3 : 0)} shade={shade} />;
  return (
    <g>
      <defs>
        <linearGradient id="vv-sky" x1="0" y1="0" x2="0" y2={WL} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3e4878" /><stop offset="0.35" stopColor="#8a6a8e" /><stop offset="0.62" stopColor="#d98a78" /><stop offset="0.82" stopColor="#f2b06a" /><stop offset="1" stopColor="#f8d898" /></linearGradient>
        <linearGradient id="vv-canal" x1="0" y1="680" x2="0" y2={WL + 4} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#e6b88e" /><stop offset="1" stopColor="#8a7a92" /></linearGradient>
        <radialGradient id="vv-haze" cx={1080} cy={640} r={760} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#f6c890" stopOpacity="0.55" /><stop offset="0.5" stopColor="#f0b890" stopOpacity="0.22" /><stop offset="1" stopColor="#f0b890" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-W / 2} y={0} width={W * 2} height={A.H} fill="url(#vv-sky)" />
      <Cloud x={-900} y={210} w={600} h={80} seed={13} />
      <Cloud x={2080} y={170} w={640} h={80} seed={17} />
      <Cloud x={-40} y={150} w={520} h={70} seed={3} />
      <Cloud x={560} y={250} w={380} h={50} seed={5} />
      <Cloud x={1240} y={190} w={560} h={76} seed={7} />
      <Cloud x={1500} y={360} w={300} h={40} seed={9} />
      <circle cx={SUN.x} cy={SUN.y} r={42} fill="#fff0c4" />
      <ellipse cx={1040} cy={538} rx={96} ry={6} fill="#e89a7a" />
      <ellipse cx={1136} cy={556} rx={72} ry={5} fill="#e89a7a" />
      {/* the domes and campanile, behind the left bank */}
      <Dome x={560} y={500} r={40} />
      <Dome x={508} y={514} r={29} />
      <Dome x={612} y={514} r={29} />
      <Dome x={474} y={530} r={20} />
      <g transform="translate(700 700) scale(0.62) translate(-640 -700)">
        <rect x={618} y={230} width={44} height={480} fill="#a85a44" stroke={INK} strokeWidth={2.4} />
        <path d="M626 300 L626 700 M654 300 L654 700" stroke="#8a4636" strokeWidth={2} />
        <rect x={614} y={228} width={52} height={46} fill="#c8b4a0" stroke={INK} strokeWidth={2.2} />
        {[622, 636, 650].map((x) => <path key={x} d={`M${x} 270 L${x} 244 A4 4 0 0 1 ${x + 8} 244 L${x + 8} 270 Z`} fill="#3c2c38" />)}
        <path d="M612 228 L640 116 L668 228 Z" fill="#6a8070" stroke={INK} strokeWidth={2.2} />
        <path d="M640 116 L664 228" stroke="#a8c0a8" strokeWidth={3} opacity={0.6} />
        <circle cx={640} cy={112} r={5} fill={BRASS} stroke={INK} strokeWidth={1.4} />
      </g>
      {/* the canal running away to the bridge, the sun's glitter on it */}
      <rect x={-W / 2} y={678} width={W * 2} height={WL + 30 - 678} fill="url(#vv-canal)" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={SUN.x - 8 - i * 5} y={692 + i * 6} width={16 + i * 10} height={2.5} fill="#fff0c4" opacity={0.85} />)}
      {left.slice(3).map((p, i) => far(p, i + 3, 0))}
      {right.slice(0, 3).map((p, i) => far(p, i, 0.38))}
      <Rialto />
      <rect x={-W / 2} y={0} width={W * 2} height={WL + 6} fill="url(#vv-haze)" />
      {left.slice(0, 3).map((p, i) => far(p, i, 0))}
      {outL.map((p, i) => far(p, i + 20, 0))}
      {outR.map((p, i) => far(p, i + 30, 0.42))}
      {right.slice(3).map((p, i) => far(p, i + 3, 0.42))}
      <Ship />
      {[[760, '#e8e0d0'], [778, '#2a4a8a'], [1344, '#e8e0d0'], [1362, '#8a2026']].map(([x, c]) => <g key={x}><line x1={x as number} y1={WL + 2} x2={x as number} y2={WL - 52} stroke={c as string} strokeWidth={4} /><circle cx={x as number} cy={WL - 54} r={3.5} fill={BRASS} /></g>)}
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the water, laid flat
/** the canal's surface as a flat card (px at 1/90 m; top edge = the far bank, x 0 = the far card's centre): the sky's
 *  warm colours near the far bank, darker toward the quay, the far facades' colours smeared in it, the sun's streak */
export function CanalWater({ w, d }: { w: number; d: number }) {
  const r = rnd(71), sx = ((SUN.x - A.W / 2) * BG_U) / (1 / 90); // the sun's x on the water, px
  const refl = ['#c98e72', '#d8b080', '#b97a68', '#dcc0a0'];
  return (
    <g>
      <defs><linearGradient id="cw-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d4a486" /><stop offset="0.1" stopColor="#a08294" /><stop offset="0.45" stopColor="#56608a" /><stop offset="1" stopColor="#2c3656" /></linearGradient></defs>
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#cw-g)" />
      {Array.from({ length: 46 }, (_, i) => {
        const x = -w / 2 + r() * w, warm = x < -240;
        return <rect key={`f${i}`} x={x} y={-d} width={18 + r() * 46} height={90 + r() * 260} fill={warm ? refl[i % 4] : x > 900 ? '#3a3048' : '#f0c08a'} opacity={0.22} />;
      })}
      {Array.from({ length: 700 }, (_, i) => {
        const x = -w / 2 + r() * w, y = -d + r() * d, l = 16 + r() * 60, light = r() < 0.55;
        return <path key={`r${i}`} d={`M${x} ${y} C${x + l * 0.3} ${y - 4} ${x + l * 0.7} ${y - 4} ${x + l} ${y}`} fill="none" stroke={light ? '#9aa2c4' : '#1e2640'} strokeWidth={3} opacity={light ? 0.45 : 0.4} />;
      })}
      {Array.from({ length: 320 }, (_, i) => {
        const y = -d + r() * d, t = (y + d) / d, half = 50 + t * 300, x = sx + (r() * 2 - 1) * half * r(), l = 14 + r() * 50 * (0.4 + t);
        return <rect key={`s${i}`} x={x - l / 2} y={y} width={l} height={5} rx={2.5} fill="#f8cc80" opacity={0.85} />;
      })}
      <rect x={-w / 2} y={-170} width={w} height={170} fill="#1a2238" opacity={0.35} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the quay, laid flat
/** the paved quay as a floor card (px at 270/m; top edge = the canal): grey trachyte masegni in running bond, a white
 *  Istrian stone curb at the water, the cloister walk's brick floor in blue shade at the left, long sunset shadows
 *  behind the props (x0 = the card's centre in metres; shadows in metres) */
export function QuayFloor({ w, d, x0, shadows = [] }: { w: number; d: number; x0: number; shadows?: { x: number; z: number; w: number; len: number }[] }) {
  const r = rnd(83), M = A.PX_PER_M, cx = (-3 - x0) * M, SW = 135, SH = 95;
  const tones = ['#8c867a', '#7e786c', '#958e80', '#857e72', '#8a8274'];
  const stones: React.ReactElement[] = [];
  for (let j = 0; j * SH < d; j++) {
    const y = -d + j * SH;
    for (let x = cx - ((j % 2) * SW) / 2; x < w / 2; x += SW) stones.push(<rect key={`${j}-${x}`} x={x} y={y} width={SW} height={SH} fill={tones[Math.floor(r() * 5)]} stroke="#3e382e" strokeWidth={2.5} />);
  }
  return (
    <g>
      <defs>
        <pattern id="qf-brick" width={64} height={64} patternUnits="userSpaceOnUse">
          <rect width={64} height={64} fill="#9a5a44" />
          <path d="M0 0 H32 V16 H0 Z M32 0 H48 V32 H32 Z M48 0 H64 V32 H48 Z M0 16 H16 V48 H0 Z M16 16 H32 V48 H16 Z M32 32 H64 V48 H32 Z M0 48 H32 V64 H0 Z M32 48 H64 V64 H32 Z" fill="none" stroke="#5a2e22" strokeWidth={2} />
        </pattern>
        <radialGradient id="qf-sun" cx={w * 0.2} cy={-d} r={d * 1.3} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd49a" stopOpacity="0.4" /><stop offset="1" stopColor="#ffd49a" stopOpacity="0" /></radialGradient>
        <linearGradient id="qf-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stopColor="#140e18" stopOpacity="0" /><stop offset="1" stopColor="#140e18" stopOpacity="0.45" /></linearGradient>
      </defs>
      {stones}
      <rect x={-w / 2} y={-d} width={cx + w / 2} height={d} fill="url(#qf-brick)" />
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#qf-sun)" />
      <rect x={-w / 2} y={-d} width={cx + w / 2} height={d} fill={SHADE} opacity={0.55} />
      {shadows.map((s, i) => {
        const X = (s.x - x0) * M, Y = s.z * M - 6 * M + 0, hw = (s.w * M) / 2, L = s.len * M;
        return <path key={i} d={`M${X - hw} ${Y} L${X + hw} ${Y} L${X + hw - L * 0.6} ${Y + L} L${X - hw - L * 0.6} ${Y + L} Z`} fill="#241e38" opacity={0.32} />;
      })}
      <rect x={-w / 2} y={-d} width={w} height={64} fill={ISTRIA} stroke={INK} strokeWidth={3} />
      {Array.from({ length: Math.ceil(w / 160) }, (_, i) => -w / 2 + i * 160).map((x) => <line key={x} x1={x} y1={-d} x2={x} y2={-d + 64} stroke="#9a907e" strokeWidth={2.5} />)}
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#qf-near)" />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the cloister
/** the arcade card (turned by the film to run along the quay; px along it from the near end, 270/m): round arches on
 *  the columns' line, archivolts of alternating stone and brick, carved roundels (patere) in the spandrels, a cornice
 *  and tiled eaves, a low parapet between the columns with a gap where the walk opens onto the quay */
export const ARC = { len: 1620, cols: [216, 621, 1026, 1431], spring: 621, top: 1000, roof: 1070 };
export function Arcade() {
  const { len, cols, spring, top, roof } = ARC;
  const xs = [cols[0] - 405, ...cols, cols[3] + 405], r = (405 - 70) / 2, T = 34;
  const arches = xs.slice(0, -1).map((x, i) => (x + xs[i + 1]) / 2);
  let band = `M-220 ${-top} L${len + 220} ${-top} L${len + 220} ${-spring}`;
  for (const c of [...arches].reverse()) band += ` L${c + r} ${-spring} A${r} ${r} 0 0 0 ${c - r} ${-spring}`;
  band += ` L-220 ${-spring} Z`;
  const pt = (c: number, rr: number, a: number) => `${c + rr * Math.cos(a)} ${-spring - rr * Math.sin(a)}`;
  const segs: [number, number][] = [[-220, cols[0]], [cols[0], cols[1]], [cols[2], cols[3]], [cols[3], len + 220]];
  return (
    <g>
      <defs>
        <clipPath id="ar-clip"><rect x={0} y={-roof} width={len} height={roof} /></clipPath>
        <linearGradient id="ar-sun" x1="0" y1="0" x2={len} y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcc90" stopOpacity="0" /><stop offset="1" stopColor="#ffcc90" stopOpacity="0.3" /></linearGradient>
      </defs>
      <g clipPath="url(#ar-clip)">
        {/* the eaves: a row of curved roof tiles over the cornice */}
        <rect x={-220} y={-roof} width={len + 440} height={roof - top - 18} fill="#a4523a" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 76 }, (_, i) => -220 + i * 28).map((x) => <path key={x} d={`M${x} ${-top - 18} A14 12 0 0 1 ${x + 28} ${-top - 18} L${x + 28} ${-roof} L${x} ${-roof} Z`} fill="#b8603e" stroke={INK} strokeWidth={2} />)}
        <path d={band} fill={STONE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-220} y={-top - 18} width={len + 440} height={20} fill={ISTRIA} stroke={INK} strokeWidth={3} />
        {Array.from({ length: 92 }, (_, i) => -220 + i * 22).map((x) => <rect key={x} x={x} y={-top + 2} width={11} height={10} fill="#cfc2a8" stroke={INK} strokeWidth={1.5} />)}
        {arches.map((c) => (
          <g key={c}>
            {Array.from({ length: 13 }, (_, k) => {
              const a0 = Math.PI - (k * Math.PI) / 13, a1 = Math.PI - ((k + 1) * Math.PI) / 13;
              return <path key={k} d={`M${pt(c, r, a0)} L${pt(c, r + T, a0)} A${r + T} ${r + T} 0 0 1 ${pt(c, r + T, a1)} L${pt(c, r, a1)} A${r} ${r} 0 0 0 ${pt(c, r, a0)} Z`} fill={k % 2 ? '#a8604a' : '#dcc8a4'} stroke={INK} strokeWidth={2} />;
            })}
            <path d={`M${c - r} ${-spring} A${r} ${r} 0 0 1 ${c + r} ${-spring}`} fill="none" stroke="#3a3040" strokeWidth={10} opacity={0.5} />
          </g>
        ))}
        {cols.map((x) => (
          <g key={x}>
            <circle cx={x} cy={-spring - 232} r={30} fill={ISTRIA} stroke={INK} strokeWidth={3} />
            <circle cx={x} cy={-spring - 232} r={21} fill="#b89c7c" stroke={INK} strokeWidth={2} />
            <path d={`M${x - 12} ${-spring - 232} C${x - 4} ${-spring - 246} ${x + 4} ${-spring - 218} ${x + 12} ${-spring - 232} M${x} ${-spring - 244} L${x} ${-spring - 220}`} fill="none" stroke="#6a5440" strokeWidth={2.5} />
          </g>
        ))}
        <rect x={-220} y={-roof} width={len + 440} height={roof - spring} fill="url(#ar-sun)" />
        {/* the parapet between the columns */}
        {segs.map(([a, b]) => (
          <g key={a}>
            <rect x={a} y={-130} width={b - a} height={130} fill="#cfc2a8" stroke={INK} strokeWidth={3.5} />
            <rect x={a + 46} y={-104} width={Math.max(0, b - a - 92)} height={78} fill="none" stroke="#9a8e78" strokeWidth={3} />
            <rect x={a - 8} y={-150} width={b - a + 16} height={22} fill={ISTRIA} stroke={INK} strokeWidth={3} />
            <rect x={a} y={-128} width={b - a} height={128} fill="url(#ar-sun)" />
          </g>
        ))}
      </g>
    </g>
  );
}

/** a marble column of the cloister (a billboard on the arcade's line): attic base, a shaft shaded blue on the
 *  cloister side and warm on the sun side, a basket capital with acanthus leaves, an Istrian abacus */
export function Column() {
  return (
    <g>
      <rect x={-50} y={-22} width={100} height={22} fill={ISTRIA} {...o} strokeWidth={3} />
      <path d="M-42 -22 C-48 -30 -40 -42 -34 -42 L34 -42 C40 -42 48 -30 42 -22 Z" fill={ISTRIA} {...o} strokeWidth={3} />
      <path d="M-32 -42 L-29 -560 L29 -560 L32 -42 Z" fill="#d2c6b0" {...o} strokeWidth={3.5} />
      <path d="M-30 -44 L-27 -558 L-10 -558 L-12 -44 Z" fill={SHADE} opacity={0.5} />
      <path d="M17 -44 L15 -558 L27 -558 L30 -44 Z" fill="#ffd8a0" opacity={0.55} />
      <path d="M-6 -120 C2 -200 -10 -260 4 -340 M8 -400 C2 -440 12 -480 6 -520" fill="none" stroke="#a89c88" strokeWidth={2} />
      <rect x={-34} y={-568} width={68} height={9} fill="#d2c6b0" {...o} strokeWidth={2.5} />
      <path d="M-30 -568 C-34 -590 -50 -606 -56 -615 L56 -615 C50 -606 34 -590 30 -568 Z" fill="#dcd0b8" {...o} strokeWidth={3} />
      {[-30, 0, 30].map((x) => <path key={x} d={`M${x} -570 C${x - 13} -586 ${x - 10} -602 ${x - 2} -610 C${x + 6} -606 ${x + 12} -598 ${x + 8} -590 C${x + 12} -584 ${x + 8} -576 ${x} -570 Z`} fill="#b8ac94" stroke={INK} strokeWidth={2} />)}
      <rect x={-62} y={-631} width={124} height={17} fill={ISTRIA} {...o} strokeWidth={3} />
    </g>
  );
}

/** the cloister walk's inner wall (turned by the film like the arcade, behind it): cool shade, pilasters under the
 *  vault's lunettes in line with the columns, an arched oak door, a faded blue-and-gold star fresco, a bench, and the
 *  sun's arch-shaped patches thrown through the arcade */
export function CloisterWall() {
  const { cols } = ARC, H = 1134, arches = [418.5, 823.5, 1228.5, 1633.5, 13.5], r = 167.5;
  return (
    <g>
      <rect x={0} y={-H} width={1620} height={H} fill="#5c6484" />
      <rect x={0} y={-130} width={1620} height={130} fill="#4a5068" stroke={INK} strokeWidth={3} />
      {arches.map((c) => <path key={c} d={`M${c - 202} -860 A202 170 0 0 1 ${c + 202} -860`} fill="none" stroke="#3e4664" strokeWidth={8} />)}
      {cols.map((x) => <g key={x}><rect x={x - 30} y={-860} width={60} height={730} fill="#68708e" stroke={INK} strokeWidth={3} /><rect x={x - 40} y={-880} width={80} height={22} fill="#7a809a" stroke={INK} strokeWidth={2.5} /></g>)}
      {/* the sun's patches thrown through the arches onto the wall (painted, no beams) */}
      {arches.slice(0, 4).map((c) => <path key={`p${c}`} d={`M${c - r - 110} -150 L${c - r - 110} -470 A${r} ${r * 0.8} 0 0 1 ${c + r - 150} -470 L${c + r - 150} -150 Z`} fill="#f0aa70" opacity={0.22} />)}
      {/* the oak door under the middle bay */}
      <path d="M663 0 L663 -480 A160 160 0 0 1 983 -480 L983 0 Z" fill="#7a7088" stroke={INK} strokeWidth={4} />
      <path d="M683 0 L683 -476 A140 140 0 0 1 963 -476 L963 0 Z" fill="#4a3428" stroke={INK} strokeWidth={3.5} />
      {[733, 783, 833, 883, 923].map((x) => <line key={x} x1={x} y1={-4} x2={x} y2={-560} stroke="#34241c" strokeWidth={3} />)}
      {[-120, -300, -460].map((y) => <rect key={y} x={688} y={y - 6} width={270} height={12} fill="#2a2420" />)}
      <circle cx={900} cy={-260} r={14} fill="none" stroke="#2a2420" strokeWidth={5} />
      {/* the faded fresco: a blue field of gold stars in a red border */}
      <rect x={300} y={-720} width={240} height={360} fill="#8a3a36" stroke={INK} strokeWidth={3} opacity={0.8} />
      <rect x={316} y={-704} width={208} height={328} fill="#2e3e6e" opacity={0.85} />
      {Array.from({ length: 18 }, (_, i) => [340 + (i % 4) * 52 + (Math.floor(i / 4) % 2) * 26, -680 + Math.floor(i / 4) * 64]).map(([x, y], i) => <path key={i} d={`M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3} Z`} fill={BRASS} opacity={0.8} />)}
      <rect x={300} y={-720} width={240} height={360} fill="#9aa0b8" opacity={0.18} />
      {/* a bench under the third bay */}
      <rect x={1110} y={-128} width={240} height={16} fill={WOOD} stroke={INK} strokeWidth={3} />
      {[1124, 1322].map((x) => <rect key={x} x={x} y={-112} width={14} height={112} fill={WOOD_D} stroke={INK} strokeWidth={2.5} />)}
      {/* a small barred window at the far end */}
      <path d="M1520 -520 L1520 -640 A40 40 0 0 1 1600 -640 L1600 -520 Z" fill="#f2c47a" stroke={INK} strokeWidth={3} />
      {[1540, 1560, 1580].map((x) => <line key={x} x1={x} y1={-520} x2={x} y2={-676} stroke="#2a2420" strokeWidth={4} />)}
      <rect x={0} y={-H} width={1620} height={H} fill="#1a1e34" opacity={0.18} />
    </g>
  );
}

/** an iron lantern with a lit candle (flat warm glass, no glow), hanging on a chain; drawn with its foot at 0 */
export function Lantern({ chain = 40 }: { chain?: number }) {
  const B = 150;
  return (
    <g>
      <line x1={0} y1={-B - chain} x2={0} y2={-B + 6} stroke="#2a2420" strokeWidth={5} strokeDasharray="9 4" />
      <path d={`M-24 ${-B + 32} L24 ${-B + 32} L20 -32 L-20 -32 Z`} fill="#f4d08a" />
      <path d={`M-12 ${-B + 52} L12 ${-B + 52} L10 -46 L-10 -46 Z`} fill="#fde8b0" />
      <rect x={-5} y={-66} width={10} height={24} fill="#f6eedc" stroke={INK} strokeWidth={1.5} />
      <path d="M0 -88 C6 -80 6 -70 0 -66 C-6 -70 -6 -80 0 -88 Z" fill="#f8b840" stroke={INK} strokeWidth={1.2} />
      <path d={`M-24 ${-B + 32} L24 ${-B + 32} L20 -32 L-20 -32 Z M0 ${-B + 32} L0 -32 M-22 -84 L22 -84`} fill="none" stroke="#24201e" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M-36 ${-B + 34} L0 ${-B + 2} L36 ${-B + 34} Z`} fill="#2e2a28" {...o} strokeWidth={3} />
      <circle cx={0} cy={-B} r={6} fill="#2e2a28" />
      <path d="M-22 -32 L22 -32 L10 -10 L-10 -10 Z" fill="#2e2a28" {...o} strokeWidth={3} />
      <circle cx={0} cy={-5} r={6} fill="#2e2a28" />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the market
/** a market stall (270 px/m, foot at 0): posts, a striped awning with a scalloped valance, a dark cloth at the back,
 *  a plank counter at 0.9 m. 'silk': hanging lengths, a pyramid of bolts, a draped crimson length, folded stacks and
 *  a brass balance. 'spice': hanging herb and cinnamon bundles, woven baskets heaped with saffron, pepper, cinnamon,
 *  ginger and cloves, a small balance */
export const STALL = { w: 720, h: 710 };
export function MarketStall({ kind }: { kind: 'silk' | 'spice' }) {
  const a1 = kind === 'silk' ? CRIM : OCHRE, CT = 243, id = `st-${kind}`;
  const scallops = Array.from({ length: 10 }, (_, i) => -350 + i * 70);
  return (
    <g>
      <defs><clipPath id={id}><path d="M-330 -700 L330 -700 L350 -640 L-350 -640 Z" /></clipPath></defs>
      <rect x={-290} y={-600} width={580} height={600 - CT} fill="#3e2a2a" {...o} strokeWidth={3} />
      {[-200, -80, 40, 160].map((x) => <path key={x} d={`M${x} -600 C${x + 10} -500 ${x - 10} -400 ${x} ${-CT}`} stroke="#2a1a1a" strokeWidth={4} fill="none" />)}
      {[-1, 1].map((s) => <rect key={s} x={s * 300 - 9} y={-650} width={18} height={650} fill={WOOD} {...o} strokeWidth={3} />)}
      <rect x={-310} y={-600} width={620} height={12} fill={WOOD_D} {...o} strokeWidth={3} />
      <path d="M-330 -700 L330 -700 L350 -640 L-350 -640 Z" fill={a1} {...o} strokeWidth={4} />
      <g clipPath={`url(#${id})`}>{Array.from({ length: 6 }, (_, i) => -350 + i * 140).map((x) => <path key={x} d={`M${x + 4} -700 L${x + 74} -700 L${x + 78} -640 L${x} -640 Z`} fill={CREAM} />)}</g>
      <path d="M-330 -700 L330 -700 L350 -640 L-350 -640 Z" fill="none" {...o} strokeWidth={4} />
      {scallops.map((x, i) => <path key={x} d={`M${x} -641 L${x + 70} -641 L${x + 70} -630 A35 16 0 0 1 ${x} -630 Z`} fill={i % 2 ? CREAM : a1} {...o} strokeWidth={3} />)}
      <rect x={-290} y={-CT + 14} width={580} height={CT - 14} fill={WOOD} {...o} strokeWidth={4} />
      {[-CT + 74, -CT + 134, -CT + 194].map((y) => <line key={y} x1={-290} y1={y} x2={290} y2={y} stroke={WOOD_D} strokeWidth={3} />)}
      <rect x={-290} y={-CT + 14} width={580} height={CT - 14} fill="#000" opacity={0.15} />
      <rect x={-306} y={-CT} width={612} height={16} fill={WOOD_L} {...o} strokeWidth={3.5} />
      {kind === 'silk' ? <SilkGoods ct={CT} /> : <SpiceGoods ct={CT} />}
      <rect x={282} y={-650} width={9} height={650} fill="#ffcc90" opacity={0.5} />
    </g>
  );
}

function Balance({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={62} stroke="#2a2420" strokeWidth={3} />
      <rect x={-72} y={60} width={144} height={7} rx={3} fill={BRASS} {...o} strokeWidth={2} />
      <path d="M0 50 L-6 62 L6 62 Z" fill={BRASS} {...o} strokeWidth={2} />
      {[-66, 66].map((px) => (
        <g key={px}>
          <path d={`M${px} 66 L${px - 26} 120 M${px} 66 L${px + 26} 120`} stroke="#2a2420" strokeWidth={2} />
          <path d={`M${px - 32} 120 L${px + 32} 120 C${px + 26} 136 ${px - 26} 136 ${px - 32} 120 Z`} fill={BRASS} {...o} strokeWidth={2.5} />
        </g>
      ))}
    </g>
  );
}

function SilkGoods({ ct }: { ct: number }) {
  const hang = [CRIM, '#2a6a6e', BRASS, '#5a2a6a'];
  const bolts = [
    [-230, -24, CRIM], [-182, -24, '#2a6a6e'], [-134, -24, BRASS], [-86, -24, '#e6dcc8'],
    [-206, -68, '#5a2a6a'], [-158, -68, CRIM], [-110, -68, '#3a5a9a'],
    [-182, -112, BRASS], [-134, -112, '#2a6a6e'],
  ] as const;
  return (
    <g>
      {hang.map((c, i) => {
        const x = -268 + i * 74;
        return (
          <g key={i}>
            <path d={`M${x} -588 L${x + 66} -588 L${x + 66} ${-ct - 40} L${x + 50} ${-ct - 26} L${x + 33} ${-ct - 40} L${x + 16} ${-ct - 26} L${x} ${-ct - 40} Z`} fill={c} {...o} strokeWidth={3} />
            <path d={`M${x + 22} -586 C${x + 18} -500 ${x + 26} -420 ${x + 20} ${-ct - 40} M${x + 46} -586 C${x + 50} -480 ${x + 42} -400 ${x + 48} ${-ct - 34}`} fill="none" stroke="#000" strokeWidth={3} opacity={0.22} />
            {[-540, -480, -420, -360].map((y) => <circle key={y} cx={x + 33} cy={y} r={5} fill="#f6e6b8" opacity={0.55} />)}
          </g>
        );
      })}
      {bolts.map(([x, dy, c], i) => (
        <g key={i}>
          <circle cx={x} cy={-ct + dy} r={24} fill={c} {...o} strokeWidth={3} />
          <circle cx={x} cy={-ct + dy} r={13} fill="none" stroke="#000" strokeWidth={2.5} opacity={0.3} />
          <circle cx={x} cy={-ct + dy} r={4} fill="#2a1e18" />
        </g>
      ))}
      <path d={`M0 ${-ct} C-14 -180 20 -110 6 -36 L140 -36 C126 -110 146 -180 130 ${-ct} Z`} fill={CRIM} {...o} strokeWidth={3.5} />
      <path d={`M34 ${-ct + 4} C24 -170 44 -110 36 -40 M92 ${-ct + 4} C100 -160 86 -100 96 -40`} fill="none" stroke="#5a0e16" strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => 10 + i * 11).map((x) => <line key={x} x1={x} y1={-37} x2={x} y2={-22} stroke={BRASS} strokeWidth={3} />)}
      {[[BRASS, 0], ['#3a5a9a', 1], [CREAM, 2], ['#5a2a6a', 3]].map(([c, i]) => <rect key={i as number} x={156} y={-ct - 20 - (i as number) * 20} width={120} height={20} rx={4} fill={c as string} {...o} strokeWidth={2.5} />)}
      <Balance x={216} y={-588} />
    </g>
  );
}

function SpiceGoods({ ct }: { ct: number }) {
  const spice = ['#d8641c', '#2e2622', '#9a5a30', '#d0a060', '#5a3424'];
  return (
    <g>
      {[-236, -150, -64, 22].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={-588} x2={x} y2={-548} stroke="#2a2420" strokeWidth={2.5} />
          {i % 2 ? (
            <g>{[-10, -4, 2, 8].map((dx) => <rect key={dx} x={x + dx - 3} y={-548} width={7} height={92} rx={3} fill="#8a4a26" stroke={INK} strokeWidth={1.6} />)}<rect x={x - 14} y={-520} width={28} height={8} fill="#c8a878" stroke={INK} strokeWidth={1.6} /></g>
          ) : (
            <path d={`M${x} -548 C${x - 24} -520 ${x - 22} -470 ${x} -440 C${x + 22} -470 ${x + 24} -520 ${x} -548 Z`} fill="#6a7a3a" stroke={INK} strokeWidth={2} />
          )}
        </g>
      ))}
      {[-230, -115, 0, 115, 230].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 44} ${-ct - 52} C${x - 30} ${-ct - 72} ${x - 10} ${-ct - 100} ${x} ${-ct - 104} C${x + 10} ${-ct - 100} ${x + 30} ${-ct - 72} ${x + 44} ${-ct - 52} Z`} fill={spice[i]} {...o} strokeWidth={2.5} />
          {Array.from({ length: 7 }, (_, k) => <circle key={k} cx={x - 24 + ((k * 37) % 48)} cy={-ct - 60 - ((k * 23) % 30)} r={2.5} fill="#fff" opacity={0.3} />)}
          <path d={`M${x - 48} ${-ct - 50} L${x + 48} ${-ct - 50} L${x + 40} ${-ct} L${x - 40} ${-ct} Z`} fill="#a8844e" {...o} strokeWidth={3} />
          {[-34, -20, -6].map((dy) => <path key={dy} d={`M${x - 44} ${-ct + dy} L${x + 44} ${-ct + dy}`} stroke="#7a5a30" strokeWidth={2} />)}
          <ellipse cx={x} cy={-ct - 50} rx={50} ry={9} fill="#c09a5e" {...o} strokeWidth={2.5} />
        </g>
      ))}
      <path d={`M-100 ${-ct - 80} L-70 ${-ct - 118} L-62 ${-ct - 112} L-90 ${-ct - 76} Z`} fill={WOOD_L} {...o} strokeWidth={2} />
      <Balance x={180} y={-588} s={0.7} />
    </g>
  );
}

/** an open burlap sack with its rim rolled down, heaped with spice (foot at 0) */
export function Sack({ fill = '#c88a30' }: { fill?: string }) {
  return (
    <g>
      <path d="M-60 0 C-76 -40 -72 -110 -54 -140 L54 -140 C72 -110 76 -40 60 0 Z" fill="#b89c6c" {...o} strokeWidth={3.5} />
      {[-30, 0, 30].map((x) => <path key={x} d={`M${x} -12 C${x + 4} -60 ${x - 4} -100 ${x} -132`} fill="none" stroke="#8a7048" strokeWidth={2} />)}
      <path d="M-50 -146 C-30 -176 30 -176 50 -146 Z" fill={fill} {...o} strokeWidth={2.5} />
      <path d="M-60 -140 C-62 -158 62 -158 60 -140 C62 -124 -62 -124 -60 -140 Z" fill="#cdb284" {...o} strokeWidth={3} />
      <path d="M40 -120 C58 -90 60 -40 50 -6" fill="none" stroke="#ffcc90" strokeWidth={5} opacity={0.5} />
    </g>
  );
}

/** an oak barrel with iron hoops (foot at 0, 0.58 m x 0.86 m) */
export function Barrel() {
  return (
    <g>
      <path d="M-70 0 C-84 -80 -84 -152 -70 -232 L70 -232 C84 -152 84 -80 70 0 Z" fill={WOOD} {...o} strokeWidth={4} />
      {[-44, -14, 16, 46].map((x) => <path key={x} d={`M${x * 0.92} -2 C${x * 1.12} -80 ${x * 1.12} -152 ${x * 0.92} -230`} fill="none" stroke={WOOD_D} strokeWidth={2.5} />)}
      {[-28, -72, -160, -204].map((y) => <path key={y} d={`M${y < -100 && y > -180 ? -80 : -76} ${y} C-40 ${y + 8} 40 ${y + 8} ${y < -100 && y > -180 ? 80 : 76} ${y}`} fill="none" stroke="#34343a" strokeWidth={9} />)}
      <ellipse cx={0} cy={-232} rx={70} ry={10} fill={WOOD_L} {...o} strokeWidth={3} />
      <path d="M58 -220 C70 -150 70 -80 58 -12" fill="none" stroke="#ffcc90" strokeWidth={6} opacity={0.45} />
    </g>
  );
}

/** a crate of rolled papers and contracts (foot at 0) */
export function ScrollCrate() {
  return (
    <g>
      {[[-50, -150, -14], [-16, -170, 8], [20, -160, -6], [44, -146, 18]].map(([x, h, a], i) => (
        <g key={i} transform={`rotate(${a} ${x} -100)`}>
          <rect x={x - 11} y={h} width={22} height={140} fill="#efe4c8" {...o} strokeWidth={2.5} />
          <ellipse cx={x} cy={h} rx={11} ry={5} fill="#f8f0dc" {...o} strokeWidth={2} />
          <rect x={x - 11} y={h + 40} width={22} height={6} fill={CRIM} />
        </g>
      ))}
      <rect x={-84} y={-120} width={168} height={120} fill={WOOD_L} {...o} strokeWidth={3.5} />
      {[-80, -40].map((y) => <line key={y} x1={-84} y1={y} x2={84} y2={y} stroke={WOOD_D} strokeWidth={3} />)}
      <path d="M-84 -120 L84 0 M-84 0 L84 -120" stroke={WOOD_D} strokeWidth={4} opacity={0.6} />
    </g>
  );
}

/** Jakob's banco: the merchant's desk ("bank" comes from it), 1.33 m x 0.8 m, foot at 0: carved front panels and a
 *  brass lock plate; on top the open double-entry ledger (two ruled columns a page), stacks of gold ducats, a candle,
 *  an inkwell and quill */
export const BANCO = { w: 360, h: 216 };
export function Banco() {
  const { w, h } = BANCO;
  return (
    <g>
      <rect x={-w / 2 + 12} y={-h + 16} width={w - 24} height={h - 30} fill={WOOD} {...o} strokeWidth={4} />
      {[-1, 1].map((s) => <rect key={s} x={s > 0 ? w / 2 - 34 : -w / 2 + 12} y={-20} width={22} height={20} fill={WOOD_D} {...o} strokeWidth={3} />)}
      {[-1, 1].map((s) => (
        <g key={`p${s}`}>
          <rect x={s > 0 ? 22 : -150} y={-h + 42} width={128} height={140} fill={WOOD_D} {...o} strokeWidth={3} />
          <rect x={s > 0 ? 36 : -136} y={-h + 56} width={100} height={112} fill="none" stroke={WOOD_L} strokeWidth={2.5} />
        </g>
      ))}
      <rect x={-12} y={-h + 70} width={24} height={34} fill={BRASS} {...o} strokeWidth={2.5} />
      <path d="M0 -136 L-3 -126 L3 -126 Z" fill="#2a2420" />
      <rect x={-w / 2} y={-h} width={w} height={17} fill={WOOD_L} {...o} strokeWidth={3.5} />
      {/* the open ledger on a low slope */}
      <path d={`M-118 ${-h} L-2 ${-h} L-4 ${-h - 34} L-110 ${-h - 28} Z`} fill="#f0e6cc" {...o} strokeWidth={2.5} />
      <path d={`M118 ${-h} L2 ${-h} L4 ${-h - 34} L110 ${-h - 28} Z`} fill="#f0e6cc" {...o} strokeWidth={2.5} />
      {[-60, 60].map((x) => <line key={x} x1={x} y1={-h - 2} x2={x} y2={-h - 30} stroke="#9a2430" strokeWidth={1.6} />)}
      {[-h - 8, -h - 15, -h - 22].map((y) => <path key={y} d={`M-104 ${y} L-66 ${y} M-54 ${y} L-12 ${y} M12 ${y} L54 ${y} M66 ${y} L104 ${y}`} stroke="#5a4a3a" strokeWidth={1.4} />)}
      <rect x={-124} y={-h - 2} width={248} height={6} fill="#6a2a20" {...o} strokeWidth={2} />
      {/* gold ducats */}
      {[[-158, 3], [-142, 5], [-126, 2]].map(([x, n]) => Array.from({ length: n }, (_, k) => <ellipse key={`${x}-${k}`} cx={x} cy={-h - 4 - k * 5} rx={10} ry={4} fill={BRASS} stroke={BRASS_D} strokeWidth={1.5} />))}
      {/* a candle in a brass holder */}
      <ellipse cx={-170} cy={-h - 2} rx={14} ry={4} fill={BRASS} {...o} strokeWidth={2} />
      <rect x={-176} y={-h - 50} width={12} height={48} fill="#f6eedc" {...o} strokeWidth={2} />
      <path d={`M-170 ${-h - 72} C-163 ${-h - 64} -163 ${-h - 54} -170 ${-h - 50} C-177 ${-h - 54} -177 ${-h - 64} -170 ${-h - 72} Z`} fill="#f8b840" stroke={INK} strokeWidth={1.4} />
      {/* inkwell and quill */}
      <path d={`M130 ${-h} C126 ${-h - 18} 134 ${-h - 26} 144 ${-h - 26} C154 ${-h - 26} 162 ${-h - 18} 158 ${-h} Z`} fill="#26222a" {...o} strokeWidth={2.5} />
      <path d={`M146 ${-h - 22} C150 ${-h - 60} 166 ${-h - 96} 186 ${-h - 118} C176 ${-h - 84} 164 ${-h - 52} 150 ${-h - 24} Z`} fill="#f2ece0" {...o} strokeWidth={2} />
      <path d={`M148 ${-h - 24} C156 ${-h - 60} 170 ${-h - 92} 186 ${-h - 118}`} fill="none" stroke="#b8ae9a" strokeWidth={1.4} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ on the water
/** a striped mooring pole (paline) with a gilded cap, from the water up (foot at 0 = the waterline) */
export function MooringPole({ c = '#2a4a8a' }: { c?: string }) {
  const id = `mp-${c.slice(1)}`;
  return (
    <g>
      <defs><clipPath id={id}><rect x={-27} y={-860} width={54} height={860} /></clipPath></defs>
      <rect x={-27} y={-860} width={54} height={860} fill="#f0ead8" />
      <g clipPath={`url(#${id})`}>{Array.from({ length: 11 }, (_, i) => -860 + i * 90).map((y) => <path key={y} d={`M-30 ${y + 30} L30 ${y} L30 ${y + 34} L-30 ${y + 64} Z`} fill={c} />)}</g>
      <rect x={-27} y={-70} width={54} height={70} fill="#3a4a2a" opacity={0.75} />
      <rect x={-27} y={-860} width={14} height={860} fill="#1a1e34" opacity={0.3} />
      <rect x={-27} y={-860} width={54} height={860} fill="none" {...o} strokeWidth={4} />
      <rect x={-32} y={-878} width={64} height={18} fill={BRASS} {...o} strokeWidth={3} />
      <circle cx={0} cy={-900} r={22} fill={BRASS} {...o} strokeWidth={3} />
    </g>
  );
}

/** a gondola of 1473 (before the black-paint law): drawn at 90 px/m, 9 m long, waterline at 0; a dark hull with a
 *  gold gunwale line, the iron prow comb, a red felze (cabin) with a gold fringe, the oar resting along the side */
export function Gondola() {
  return (
    <g>
      <path d="M-394 -66 L-404 -132 M-404 -132 L-382 -130 M-401 -118 L-384 -116 M-399 -104 L-386 -102 M-397 -90 L-388 -88" stroke="#d8d8dc" strokeWidth={5} strokeLinecap="round" />
      <path d="M-400 -70 C-380 -40 -330 -10 -260 0 L280 0 C340 -10 380 -40 405 -84 C380 -56 330 -40 280 -38 L-260 -38 C-320 -40 -370 -50 -400 -70 Z" fill="#2a2226" {...o} strokeWidth={4} />
      <path d="M-390 -62 C-350 -44 -300 -40 -260 -38 L280 -38 C330 -40 370 -54 398 -78" fill="none" stroke={BRASS} strokeWidth={3} />
      <path d="M-80 -38 L-80 -110 C-70 -128 110 -128 120 -110 L120 -38 Z" fill="#6e1820" {...o} strokeWidth={3.5} />
      <rect x={-20} y={-96} width={46} height={30} fill="#2a1e22" {...o} strokeWidth={2} />
      {Array.from({ length: 18 }, (_, i) => -76 + i * 11).map((x) => <line key={x} x1={x} y1={-110} x2={x} y2={-98} stroke={BRASS} strokeWidth={2.5} />)}
      <path d="M300 -40 L296 -96 L312 -100 L306 -40 Z" fill={WOOD} {...o} strokeWidth={2.5} />
      <line x1={300} y1={-92} x2={-60} y2={-44} stroke={WOOD_L} strokeWidth={6} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ near: the frame arch
/** the dark stone arch the wide shot looks through (270 px/m, 6 m x 3.6 m, foot at 0): backlit piers in coursed
 *  stone, a flattened arch with voussoir joints, impost mouldings, the left jamb catching the sun, and an iron
 *  lantern on a scrolled bracket in the right side of the opening */
export function NearArch() {
  const W2 = 810, H = 972, ox = 420, sp = 540, cr = 700, ry = cr - sp;
  const d = `M${-W2} ${-H} L${W2} ${-H} L${W2} 0 L${ox} 0 L${ox} ${-sp} A${ox} ${ry} 0 0 0 ${-ox} ${-sp} L${-ox} 0 L${-W2} 0 Z`;
  return (
    <g>
      <defs><clipPath id="na-clip"><path d={d} /></clipPath></defs>
      <path d={d} fill="#3a3028" />
      <g clipPath="url(#na-clip)">
        {Array.from({ length: 17 }, (_, i) => -i * 60).map((y, i) => (
          <g key={y}>
            <line x1={-W2} y1={y} x2={W2} y2={y} stroke="#221a14" strokeWidth={3} />
            {Array.from({ length: 9 }, (_, k) => -W2 + k * 200 + (i % 2) * 100).map((x) => <line key={x} x1={x} y1={y} x2={x} y2={y - 60} stroke="#221a14" strokeWidth={3} />)}
          </g>
        ))}
        <path d={`M${ox + 34} ${-sp} A${ox + 34} ${ry + 34} 0 0 0 ${-ox - 34} ${-sp}`} fill="none" stroke="#4a3e32" strokeWidth={68} />
        {Array.from({ length: 11 }, (_, k) => ((k + 1) * Math.PI) / 12).map((t) => <line key={t} x1={ox * Math.cos(t)} y1={-sp - ry * Math.sin(t)} x2={(ox + 68) * Math.cos(t)} y2={-sp - (ry + 68) * Math.sin(t)} stroke="#221a14" strokeWidth={3} />)}
        <rect x={-ox - 26} y={-sp} width={26} height={sp} fill="#a07a50" opacity={0.8} />
        <path d={`M${-ox} ${-sp} A${ox} ${ry} 0 0 1 0 ${-cr}`} fill="none" stroke="#a07a50" strokeWidth={12} opacity={0.6} />
        {[-1, 1].map((s) => <rect key={s} x={s > 0 ? ox : -ox - 80} y={-sp - 18} width={80} height={22} fill="#4a3e32" {...o} strokeWidth={3} />)}
      </g>
      <path d={d} fill="none" {...o} strokeWidth={5} />
      <path d={`M${ox} -640 L${ox - 130} -640 C${ox - 152} -640 ${ox - 160} -662 ${ox - 144} -674`} fill="none" stroke="#1e1a18" strokeWidth={8} />
      <path d={`M${ox} -580 C${ox - 40} -588 ${ox - 80} -616 ${ox - 96} -640`} fill="none" stroke="#1e1a18" strokeWidth={5} />
      <g transform={`translate(${ox - 120} -430)`}><Lantern chain={60} /></g>
    </g>
  );
}
