// Shared set library (v2): rooms, windows, wall things, furniture, skies by time of day. Every piece is drawn in
// 4 passes (base + ink, shade, highlight, micro-detail) around its own origin: bottom-centre for floor things,
// top-centre for hung things. Card px; 1 m = ANCHORS.PX_PER_M (270). Import, don't redraw, in set files.
import React from 'react';
import { ANCHORS as A, m, row } from '../anchors';
import { INK, o } from '../kit';
import { mix } from '../../art/toon';

// ---- time of day ----------------------------------------------------------------------------------------
export type Tod = 'dawn' | 'morning' | 'noon' | 'golden' | 'dusk' | 'night';
/** sky bands top to bottom, the sun or moon, light through windows, and a tint laid over interiors */
export const TOD: Record<Tod, { sky: [string, string, string]; orb: string; orbY: number; moon?: boolean; light: string; lightA: number; tint: string; tintA: number; lit: number }> = {
  dawn: { sky: ['#6f7fb4', '#e9a3a0', '#ffd6a0'], orb: '#fff1c4', orbY: 0.85, light: '#ffd9b0', lightA: 0.25, tint: '#6a5a8a', tintA: 0.12, lit: 0.3 },
  morning: { sky: ['#8cc6ec', '#b9dcf2', '#e6f2f6'], orb: '#fffbe6', orbY: 0.35, light: '#fff4cf', lightA: 0.3, tint: '#ffffff', tintA: 0, lit: 0 },
  noon: { sky: ['#5aaee6', '#8cc8f0', '#cfe8f6'], orb: '#ffffff', orbY: 0.1, light: '#ffffff', lightA: 0.22, tint: '#ffffff', tintA: 0, lit: 0 },
  golden: { sky: ['#f0a860', '#f7c77c', '#ffe2a8'], orb: '#fff0c0', orbY: 0.72, light: '#ffc874', lightA: 0.32, tint: '#c8783a', tintA: 0.1, lit: 0.15 },
  dusk: { sky: ['#3a3a78', '#a05a8a', '#f09a7a'], orb: '#ffd2a0', orbY: 0.95, light: '#e8a0a8', lightA: 0.18, tint: '#4a3a6a', tintA: 0.22, lit: 0.6 },
  night: { sky: ['#0e1430', '#1a2450', '#2a3464'], orb: '#f4f0dc', orbY: 0.2, moon: true, light: '#9ab0e0', lightA: 0.12, tint: '#141c3c', tintA: 0.42, lit: 0.9 },
};
/** a seeded random for repeatable detail */
export function rnd(seed: number) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

/** a whole-card sky for a far card: three flat bands, the sun or moon, clouds or stars */
export function Sky({ tod, y1 = A.HORIZON_Y }: { tod: Tod; y1?: number }) {
  const T = TOD[tod], r = rnd(7);
  return (
    <g>
      <rect width={A.W} height={y1} fill={T.sky[0]} />
      <rect y={y1 * 0.42} width={A.W} height={y1 * 0.58} fill={T.sky[1]} />
      <rect y={y1 * 0.78} width={A.W} height={y1 * 0.22} fill={T.sky[2]} />
      {T.moon
        ? <g><circle cx={1500} cy={y1 * T.orbY} r={46} fill={T.orb} /><circle cx={1520} cy={y1 * T.orbY - 10} r={40} fill={T.sky[0]} /></g>
        : <circle cx={1420} cy={y1 * T.orbY} r={tod === 'noon' ? 50 : 70} fill={T.orb} />}
      {T.moon
        ? Array.from({ length: 60 }, (_, i) => <circle key={i} cx={r() * A.W} cy={r() * y1 * 0.7} r={1.5 + r() * 2} fill="#e8ecff" opacity={0.5 + r() * 0.5} />)
        : row(4, 200, 1700).map((x, i) => <ellipse key={i} cx={x + r() * 120} cy={80 + r() * y1 * 0.3} rx={120 + r() * 60} ry={30 + r() * 12} fill="#ffffff" opacity={tod === 'dusk' || tod === 'golden' ? 0.35 : 0.75} />)}
    </g>
  );
}
/** a far skyline on the horizon: blocks with lit windows (lit = share lit at this time of day) */
export function Skyline({ tod, y = A.HORIZON_Y, kind = 'city', seed = 3 }: { tod: Tod; y?: number; kind?: 'city' | 'towers' | 'classic'; seed?: number }) {
  const T = TOD[tod], r = rnd(seed);
  const dark = tod === 'night' || tod === 'dusk';
  const cols = dark ? ['#232a4a', '#2a3256', '#1e2442'] : tod === 'golden' ? ['#c89a74', '#b88a68', '#d4a882'] : ['#b8c4d0', '#a8b6c4', '#c8d2dc'];
  const blocks: React.ReactNode[] = [];
  let x = -20;
  while (x < A.W) {
    const w = 80 + r() * 120, h = kind === 'towers' ? 180 + r() * 380 : kind === 'classic' ? 110 + r() * 60 : 120 + r() * 200;
    const c = cols[Math.floor(r() * 3)];
    blocks.push(
      <g key={x}>
        <rect x={x} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={2} strokeOpacity={0.4} />
        {kind === 'classic' && <path d={`M${x - 6} ${y - h} L${x + w + 6} ${y - h} L${x + w} ${y - h - 14} L${x} ${y - h - 14} Z`} fill={c} />}
        {Array.from({ length: Math.floor(h / 34) }, (_, j) => row(Math.max(2, Math.floor(w / 30)), x + 14, x + w - 14).map((wx, k) => (
          <rect key={`${j}${k}`} x={wx - 5} y={y - h + 18 + j * 34} width={10} height={14} fill={r() < T.lit ? '#ffd98a' : dark ? '#151a32' : '#8a9aac'} opacity={0.85} />
        )))}
      </g>,
    );
    x += w + 6;
  }
  return <g>{blocks}</g>;
}

// ---- walls and floors -----------------------------------------------------------------------------------
export type WallKind = 'stripes' | 'planks' | 'tiles' | 'dots' | 'plain' | 'concrete' | 'brick';
type Hole = [number, number, number, number]; // x, y, w, h: cut out so the far card shows through
/** the wall from 0 to `bottom`, a pattern, an optional wainscot band, skirting; holes are real see-through cuts */
export function Wall({ kind, c, c2, bottom = A.HORIZON_Y, wains, holes = [], id }: { kind: WallKind; c: string; c2: string; bottom?: number; wains?: { y: number; c: string }; holes?: Hole[]; id: string }) {
  const d = `M0 0 H${A.W} V${bottom} H0 Z ` + holes.map(([x, y, w, h]) => `M${x} ${y} h${w} v${h} h${-w} Z`).join(' ');
  const r = rnd(11);
  const pat: React.ReactNode[] = [];
  if (kind === 'stripes') row(40, 0, A.W).forEach((x, i) => pat.push(<rect key={i} x={x} y={0} width={20} height={bottom} fill={c2} />));
  if (kind === 'planks') row(34, 0, A.W).forEach((x, i) => pat.push(<g key={i}><line x1={x} y1={0} x2={x} y2={bottom} stroke={c2} strokeWidth={4} /><circle cx={x + 20 + r() * 10} cy={r() * bottom} r={4} fill={c2} /></g>));
  if (kind === 'tiles') { row(26, 0, A.W).forEach((x, i) => pat.push(<line key={'v' + i} x1={x} y1={0} x2={x} y2={bottom} stroke={c2} strokeWidth={4} />)); row(Math.ceil(bottom / 76), 0, bottom).forEach((y, i) => pat.push(<line key={'h' + i} x1={0} y1={y} x2={A.W} y2={y} stroke={c2} strokeWidth={4} />)); }
  if (kind === 'dots') for (let y = 30; y < bottom; y += 60) for (let x = (y / 60) % 2 ? 30 : 60; x < A.W; x += 60) pat.push(<path key={`${x},${y}`} d={`M${x} ${y - 9} L${x + 7} ${y} L${x} ${y + 9} L${x - 7} ${y} Z`} fill={c2} />);
  if (kind === 'concrete') { row(9, 0, A.W).forEach((x, i) => pat.push(<line key={i} x1={x} y1={0} x2={x} y2={bottom} stroke={c2} strokeWidth={3} />)); for (let i = 0; i < 70; i++) pat.push(<circle key={'p' + i} cx={r() * A.W} cy={r() * bottom} r={3} fill={c2} />); }
  if (kind === 'brick') for (let y = 0, j = 0; y < bottom; y += 40, j++) { pat.push(<line key={'b' + y} x1={0} y1={y} x2={A.W} y2={y} stroke={c2} strokeWidth={4} />); for (let x = j % 2 ? 0 : 50; x < A.W; x += 100) pat.push(<line key={`${x},${y}`} x1={x} y1={y} x2={x} y2={y + 40} stroke={c2} strokeWidth={4} />); }
  return (
    <g>
      <defs><clipPath id={id}><path d={d} clipRule="evenodd" /></clipPath></defs>
      <path d={d} fill={c} fillRule="evenodd" />
      <g clipPath={`url(#${id})`}>
        {pat}
        {/* corner shade: walls darken toward the ceiling and the far ends (form shadow pass) */}
        <rect width={A.W} height={60} fill="#000" opacity={0.12} />
        <rect width={80} height={bottom} fill="#000" opacity={0.08} /><rect x={A.W - 80} width={80} height={bottom} fill="#000" opacity={0.08} />
        {wains && <g>
          <rect y={wains.y} width={A.W} height={bottom - wains.y} fill={wains.c} />
          {row(16, 60, A.W - 60).map((x, i) => <rect key={i} x={x - 48} y={wains.y + 26} width={96} height={bottom - wains.y - 70} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />)}
          <rect y={wains.y - 10} width={A.W} height={16} fill={wains.c} stroke={INK} strokeWidth={3} />
          <rect y={wains.y - 10} width={A.W} height={5} fill="#ffffff" opacity={0.25} />
        </g>}
      </g>
      <rect y={bottom - 30} width={A.W} height={30} fill="#3a2e28" opacity={0.85} />
      <rect y={bottom - 30} width={A.W} height={6} fill="#ffffff" opacity={0.18} />
    </g>
  );
}
export type FloorKind = 'planks' | 'tiles' | 'carpet' | 'concrete' | 'marble' | 'raised';
/** the floor from `top` to the card's bottom; planks widen toward us (a cheap perspective) */
export function Floor({ kind, c, c2, top = A.HORIZON_Y }: { kind: FloorKind; c: string; c2: string; top?: number }) {
  const r = rnd(5), n: React.ReactNode[] = [];
  let y = top, h = 18;
  while (y < A.H) {
    if (kind !== 'carpet' && kind !== 'concrete') n.push(<line key={'r' + y} x1={0} y1={y} x2={A.W} y2={y} stroke={c2} strokeWidth={3} />);
    if (kind === 'planks') for (let x = r() * 300; x < A.W; x += 260 + r() * 200) n.push(<line key={`${x},${y}`} x1={x} y1={y} x2={x} y2={y + h} stroke={c2} strokeWidth={3} />);
    if (kind === 'tiles' || kind === 'marble' || kind === 'raised') for (let x = 0; x < A.W; x += h * 2.2) n.push(<line key={`${x},${y}`} x1={x} y1={y} x2={x} y2={y + h} stroke={c2} strokeWidth={3} />);
    if (kind === 'raised') for (let x = 20; x < A.W; x += h * 2.2) for (let k = 0; k < 3; k++) n.push(<circle key={`p${x},${y},${k}`} cx={x + 10 + k * h * 0.5} cy={y + h / 2} r={2.5} fill={c2} />);
    y += h; h *= 1.18;
  }
  if (kind === 'marble') for (let i = 0; i < 14; i++) n.push(<path key={'v' + i} d={`M${r() * A.W} ${top + r() * 200} q60 ${30 + r() * 40} ${120 + r() * 80} ${10 + r() * 60}`} fill="none" stroke={c2} strokeWidth={2} opacity={0.6} />);
  if (kind === 'concrete') for (let i = 0; i < 60; i++) n.push(<circle key={'s' + i} cx={r() * A.W} cy={top + r() * (A.H - top)} r={2 + r() * 3} fill={c2} opacity={0.5} />);
  return (
    <g>
      <rect y={top} width={A.W} height={A.H - top} fill={c} />
      {n}
      <rect y={top} width={A.W} height={26} fill="#000" opacity={0.1} />
    </g>
  );
}
/** bottom-centre: a rug lying on the floor (a flat band with a border and fringe) */
export function Rug({ w, h = 120, c, c2 }: { w: number; h?: number; c: string; c2: string }) {
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={c} {...o} strokeWidth={4} />
      <rect x={-w / 2 + 16} y={-h + 14} width={w - 32} height={h - 28} fill="none" stroke={c2} strokeWidth={6} />
      <rect x={-w / 2 + 30} y={-h + 28} width={w - 60} height={h - 56} fill="none" stroke={c2} strokeWidth={2} strokeDasharray="10 8" />
      {row(5, -w / 2 + 80, w / 2 - 80).map((x, i) => <path key={i} d={`M${x} ${-h / 2 - 10} l10 10 l-10 10 l-10 -10 Z`} fill={c2} />)}
      {row(Math.floor(w / 14), -w / 2 + 6, w / 2 - 6).map((x, i) => <line key={i} x1={x} y1={0} x2={x} y2={8} stroke={c2} strokeWidth={2} />)}
    </g>
  );
}
/** the flat shape window light makes on a wall or floor (no glow: a soft-edged flat parallelogram) */
export function LightShape({ x, y, w, h, skew = 120, tod }: { x: number; y: number; w: number; h: number; skew?: number; tod: Tod }) {
  const T = TOD[tod];
  return <path d={`M${x} ${y} h${w} l${skew} ${h} h${-w} Z`} fill={T.light} opacity={T.lightA} />;
}
/** the time-of-day wash over a whole interior card (multiply-like: a flat tint) */
export function Tint({ tod }: { tod: Tod }) {
  const T = TOD[tod];
  return T.tintA ? <rect width={A.W} height={A.H} fill={T.tint} opacity={T.tintA} /> : null;
}

// ---- windows ----------------------------------------------------------------------------------------------
/** a window frame over a hole cut in the wall (x, y top-left, w, h): mullions, sill, optional curtains/blind */
export function WindowFrame({ x, y, w, h, c = '#f2efe8', cols = 2, rows = 2, curtain, arch, blind }: { x: number; y: number; w: number; h: number; c?: string; cols?: number; rows?: number; curtain?: string; arch?: boolean; blind?: number }) {
  return (
    <g>
      {arch && <path d={`M${x} ${y + 4} A${w / 2} ${w / 2 * 0.6} 0 0 1 ${x + w} ${y + 4}`} fill="none" stroke={c} strokeWidth={18} />}
      {blind !== undefined && <g>{row(Math.floor((h * blind) / 16), y + 8, y + h * blind).map((by, i) => <rect key={i} x={x} y={by} width={w} height={12} fill="#efe6d4" stroke={INK} strokeWidth={1.5} />)}</g>}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={c} strokeWidth={16} />
      {row(cols + 1, x, x + w).slice(1, -1).map((mx, i) => <rect key={i} x={mx - 5} y={y} width={10} height={h} fill={c} />)}
      {row(rows + 1, y, y + h).slice(1, -1).map((my, i) => <rect key={i} x={x} y={my - 5} width={w} height={10} fill={c} />)}
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} fill="none" {...o} strokeWidth={4} />
      <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
      {/* glass glint (highlight pass) */}
      <path d={`M${x + 20} ${y + h - 20} l40 -60 h16 l-40 60 Z`} fill="#ffffff" opacity={0.3} />
      <rect x={x - 22} y={y + h} width={w + 44} height={18} fill={c} {...o} strokeWidth={4} />
      <rect x={x - 22} y={y + h + 12} width={w + 44} height={6} fill="#000" opacity={0.15} />
      {curtain && [-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s < 0 ? x - 60 : x + w + 60} ${y - 30} q${-s * 10} ${h / 2} ${s * 10} ${h + 60} h${-s * 70} q${s * 20} ${-h / 2} ${s * 0} ${-h - 60} Z`} fill={curtain} {...o} strokeWidth={4} />
          {[0.3, 0.6].map((f, i) => <line key={i} x1={(s < 0 ? x - 60 : x + w + 60) - s * 70 * f} y1={y - 20} x2={(s < 0 ? x - 60 : x + w + 60) - s * 70 * f} y2={y + h + 20} stroke="#000" strokeWidth={4} opacity={0.18} />)}
        </g>
      ))}
      {curtain && <rect x={x - 100} y={y - 40} width={w + 200} height={12} rx={6} fill="#8a6a4a" {...o} strokeWidth={3} />}
    </g>
  );
}

// ---- wall things (top-centre origins) -------------------------------------------------------------------
export function Frame({ w, h, art, c = '#b8903a' }: { w: number; h: number; art: 'landscape' | 'portrait' | 'cert' | 'sea' | 'poster'; c?: string }) {
  const inner = { x: -w / 2 + 18, y: 18, w: w - 36, h: h - 36 };
  return (
    <g>
      <line x1={0} y1={-30} x2={-w / 3} y2={0} stroke={INK} strokeWidth={2} /><line x1={0} y1={-30} x2={w / 3} y2={0} stroke={INK} strokeWidth={2} />
      <rect x={-w / 2 + 6} y={8} width={w} height={h} fill="#000" opacity={0.18} />
      <rect x={-w / 2} y={0} width={w} height={h} fill={c} {...o} strokeWidth={4} />
      <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill={art === 'cert' || art === 'poster' ? '#f6f1e4' : '#bfe0f0'} stroke={INK} strokeWidth={2} />
      {art === 'landscape' && <g><path d={`M${inner.x} ${inner.y + inner.h * 0.7} l${inner.w * 0.3} ${-inner.h * 0.35} l${inner.w * 0.25} ${inner.h * 0.2} l${inner.w * 0.2} ${-inner.h * 0.15} l${inner.w * 0.25} ${inner.h * 0.3} V${inner.y + inner.h} H${inner.x} Z`} fill="#7a9a8a" /><rect x={inner.x} y={inner.y + inner.h * 0.8} width={inner.w} height={inner.h * 0.2} fill="#5a8a5a" /></g>}
      {art === 'sea' && <g><rect x={inner.x} y={inner.y + inner.h * 0.6} width={inner.w} height={inner.h * 0.4} fill="#4a7aa8" /><circle cx={inner.x + inner.w * 0.7} cy={inner.y + inner.h * 0.45} r={inner.h * 0.12} fill="#ffd88a" /></g>}
      {art === 'portrait' && <g><rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill="#5a4a3a" /><circle cx={0} cy={inner.y + inner.h * 0.38} r={inner.w * 0.18} fill="#e8c4a0" /><path d={`M${-inner.w * 0.34} ${inner.y + inner.h} q${inner.w * 0.34} ${-inner.h * 0.5} ${inner.w * 0.68} 0 Z`} fill="#2a2a30" /></g>}
      {art === 'cert' && <g>{[0.25, 0.45, 0.55, 0.65].map((f, i) => <line key={i} x1={inner.x + 14} x2={inner.x + inner.w - 14} y1={inner.y + inner.h * f} y2={inner.y + inner.h * f} stroke="#8a7a6a" strokeWidth={i ? 2 : 4} />)}<circle cx={inner.x + inner.w * 0.75} cy={inner.y + inner.h * 0.82} r={10} fill="#c8a030" /></g>}
      <path d={`M${-w / 2 + 6} 6 h${w - 12}`} stroke="#ffffff" strokeWidth={3} opacity={0.35} />
    </g>
  );
}
export function Clock({ r = 46, hh = 10, mm = 10 }: { r?: number; hh?: number; mm?: number }) {
  const a = (v: number, n: number) => (v / n) * Math.PI * 2 - Math.PI / 2;
  return (
    <g transform={`translate(0 ${r})`}>
      <circle r={r + 6} fill="#6a4a2a" {...o} strokeWidth={4} /><circle r={r - 4} fill="#f8f4ea" stroke={INK} strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={Math.cos(a(i, 12)) * (r - 14)} y1={Math.sin(a(i, 12)) * (r - 14)} x2={Math.cos(a(i, 12)) * (r - 8)} y2={Math.sin(a(i, 12)) * (r - 8)} stroke={INK} strokeWidth={3} />)}
      <line x2={Math.cos(a(hh, 12)) * r * 0.5} y2={Math.sin(a(hh, 12)) * r * 0.5} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x2={Math.cos(a(mm, 60)) * r * 0.75} y2={Math.sin(a(mm, 60)) * r * 0.75} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle r={4} fill={INK} />
    </g>
  );
}
/** bottom-centre on the skirting: a wall outlet, optionally with a plug and a cable trailing off */
export function Outlet({ plug }: { plug?: boolean }) {
  return (
    <g>
      <rect x={-16} y={-70} width={32} height={46} rx={4} fill="#f4f1ea" {...o} strokeWidth={3} />
      {[-58, -38].map((y, i) => <g key={i}><rect x={-6} y={y} width={3} height={8} fill={INK} /><rect x={3} y={y} width={3} height={8} fill={INK} /></g>)}
      {plug && <path d="M0 -40 v12 q0 24 -60 26 h-200" fill="none" stroke="#222" strokeWidth={5} />}
    </g>
  );
}
/** top-centre: a wall sconce */
export function Sconce() {
  return (
    <g>
      <rect x={-8} y={0} width={16} height={34} fill="#b8903a" {...o} strokeWidth={3} />
      <path d="M-30 30 L-20 -10 L20 -10 L30 30 Z" fill="#f6ead0" {...o} strokeWidth={3} />
      <rect x={-30} y={22} width={60} height={8} fill="#000" opacity={0.12} />
    </g>
  );
}
/** bottom-centre: a bookcase, seeded book spines of mixed colour and height */
export function Bookcase({ w = 360, h = 560, shelves = 4, seed = 1, c = '#5a3a24' }: { w?: number; h?: number; shelves?: number; seed?: number; c?: string }) {
  const r = rnd(seed), sh = (h - 30) / shelves;
  const cols = ['#a83a32', '#2a5a8a', '#3a7a4a', '#c8a03a', '#6a3a6a', '#e8e0cc', '#2a2a30', '#c86a2a'];
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={c} {...o} />
      <rect x={-w / 2 + 14} y={-h + 14} width={w - 28} height={h - 28} fill="#2a1c14" />
      {Array.from({ length: shelves }, (_, i) => {
        const base = -h + 14 + sh * (i + 1);
        const books: React.ReactNode[] = [];
        for (let x = -w / 2 + 18; x < w / 2 - 30;) {
          const bw = 12 + r() * 16, bh = sh * (0.55 + r() * 0.35), lean = r() < 0.08;
          books.push(<g key={x} transform={lean ? `rotate(-12 ${x} ${base})` : undefined}><rect x={x} y={base - bh} width={bw} height={bh} fill={cols[Math.floor(r() * cols.length)]} stroke={INK} strokeWidth={2} /><rect x={x + 2} y={base - bh * 0.8} width={bw - 4} height={4} fill="#ffffff" opacity={0.35} /></g>);
          x += bw + (r() < 0.1 ? 26 : 1);
        }
        return <g key={i}>{books}<rect x={-w / 2 + 14} y={base} width={w - 28} height={12} fill={c} stroke={INK} strokeWidth={3} /></g>;
      })}
      <rect x={w / 2 - 20} y={-h} width={20} height={h} fill="#000" opacity={0.2} />
    </g>
  );
}
/** bottom-centre: a potted plant with layered leaves (4-pass, not three circles) */
export function Plant({ s = 1, pot = '#c8642c', seed = 2 }: { s?: number; pot?: string; seed?: number }) {
  const r = rnd(seed);
  const leaves = Array.from({ length: 11 }, (_, i) => ({ a: -150 + (i / 10) * 120 + r() * 10, l: 120 + r() * 90, w: 22 + r() * 10 }));
  return (
    <g transform={`scale(${s})`}>
      <line x1={0} y1={-90} x2={0} y2={-230} stroke="#4a6a3a" strokeWidth={6} />
      {leaves.map((L, i) => {
        const a = (L.a * Math.PI) / 180, ex = Math.cos(a) * L.l, ey = -110 + Math.sin(a) * L.l;
        return (
          <g key={i}>
            <path d={`M0 -110 Q${ex * 0.5 - L.w} ${-110 + (ey + 110) * 0.5 - L.w} ${ex} ${ey} Q${ex * 0.5 + L.w} ${-110 + (ey + 110) * 0.5 + L.w} 0 -110 Z`} fill={i % 2 ? '#3f7f42' : '#4f9a4e'} {...o} strokeWidth={3} />
            <path d={`M0 -110 L${ex * 0.9} ${-110 + (ey + 110) * 0.9}`} stroke="#2e5e30" strokeWidth={2} />
          </g>
        );
      })}
      <path d="M-56 -100 L-46 0 L46 0 L56 -100 Z" fill={pot} {...o} strokeWidth={4} />
      <path d="M22 -100 L56 -100 L46 0 L26 0 Z" fill="#000" opacity={0.15} />
      <rect x={-62} y={-112} width={124} height={18} rx={4} fill={pot} {...o} strokeWidth={4} />
      <rect x={-50} y={-108} width={50} height={5} fill="#ffffff" opacity={0.3} />
    </g>
  );
}
/** bottom-centre: a desk; `top` children sit on the desktop (y = -h) */
export function Desk({ w = 520, h = 200, c = '#8a5a34', drawers = true, children }: { w?: number; h?: number; c?: string; drawers?: boolean; children?: React.ReactNode }) {
  return (
    <g>
      <rect x={-w / 2 + 20} y={-h + 18} width={24} height={h - 18} fill={c} {...o} strokeWidth={4} />
      <rect x={w / 2 - 44} y={-h + 18} width={24} height={h - 18} fill={c} {...o} strokeWidth={4} />
      {drawers && <g><rect x={w / 2 - 200} y={-h + 18} width={180} height={h - 30} fill={c} {...o} strokeWidth={4} />{[0, 1, 2].map((i) => <g key={i}><rect x={w / 2 - 190} y={-h + 28 + i * ((h - 46) / 3)} width={160} height={(h - 56) / 3} fill="none" stroke={INK} strokeWidth={3} /><rect x={w / 2 - 125} y={-h + 28 + i * ((h - 46) / 3) + (h - 56) / 6 - 3} width={30} height={6} rx={3} fill="#d8c08a" /></g>)}</g>}
      <rect x={-w / 2} y={-h} width={w} height={22} fill={c} {...o} strokeWidth={4} />
      <rect x={-w / 2 + 4} y={-h + 2} width={w - 8} height={5} fill="#ffffff" opacity={0.25} />
      <g transform={`translate(0 ${-h})`}>{children}</g>
    </g>
  );
}
/** bottom-centre on a desk: a desk lamp with a flat pool of light (no glow) */
export function DeskLamp({ on, flip }: { on?: boolean; flip?: boolean }) {
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      {on && <path d="M30 -118 L-40 0 L150 0 L80 -118 Z" fill="#ffe8a8" opacity={0.28} />}
      <ellipse cx={0} cy={-6} rx={40} ry={8} fill="#2a3a2a" {...o} strokeWidth={3} />
      <path d="M0 -10 L-10 -90 L50 -130" fill="none" stroke="#2a3a2a" strokeWidth={9} strokeLinejoin="round" />
      <path d="M30 -150 L90 -110 L70 -96 L20 -136 Z" fill="#2f6a4a" {...o} strokeWidth={3} />
      {on && <ellipse cx={74} cy={-106} rx={12} ry={6} fill="#fff6d0" />}
    </g>
  );
}
/** bottom-centre on a desk: a coffee mug */
export function Mug({ c = '#e8e0d0' }: { c?: string }) {
  return (
    <g>
      <path d="M22 -32 q20 0 20 14 q0 14 -20 14" fill="none" stroke={INK} strokeWidth={5} />
      <rect x={-22} y={-44} width={46} height={44} rx={5} fill={c} {...o} strokeWidth={3} />
      <rect x={10} y={-40} width={10} height={36} fill="#000" opacity={0.12} />
    </g>
  );
}
/** bottom-centre on a desk: a stack of books */
export function BookStack({ seed = 4 }: { seed?: number }) {
  const r = rnd(seed), cols = ['#a83a32', '#2a5a8a', '#3a7a4a', '#c8a03a', '#e8e0cc'];
  let y = 0;
  return <g>{[0, 1, 2, 3].map((i) => { const h = 16 + r() * 10, w = 110 + r() * 40, dx = (r() - 0.5) * 20; y -= h; return <g key={i}><rect x={-w / 2 + dx} y={y} width={w} height={h} fill={cols[i % 5]} stroke={INK} strokeWidth={3} /><rect x={w / 2 + dx - 12} y={y + 2} width={8} height={h - 4} fill="#f4eee0" /></g>; })}</g>;
}
/** bottom-centre: a radiator under a window */
export function Radiator({ w = 300 }: { w?: number }) {
  return (
    <g>
      {row(Math.floor(w / 28), -w / 2 + 14, w / 2 - 14).map((x, i) => <rect key={i} x={x - 11} y={-150} width={22} height={140} rx={10} fill="#e8e4da" {...o} strokeWidth={3} />)}
      <rect x={-w / 2} y={-130} width={w} height={10} fill="#d4cfc2" stroke={INK} strokeWidth={2} />
      <rect x={-w / 2 + 6} y={-12} width={10} height={12} fill="#9a958a" /><rect x={w / 2 - 16} y={-12} width={10} height={12} fill="#9a958a" />
    </g>
  );
}
/** bottom-centre: a plain chair seen from the front or back (back: the backrest hides the sitter's back) */
export function Chair({ c = '#4a4a52', back }: { c?: string; back?: boolean }) {
  return (
    <g>
      <rect x={-120} y={-130} width={240} height={26} rx={8} fill={c} {...o} strokeWidth={4} />
      {[-100, 84].map((x, i) => <rect key={i} x={x} y={-104} width={16} height={104} fill="#2a2a30" stroke={INK} strokeWidth={3} />)}
      <rect x={-110} y={back ? -330 : -290} width={220} height={back ? 210 : 160} rx={14} fill={c} {...o} strokeWidth={4} />
      <rect x={-96} y={back ? -318 : -278} width={80} height={8} rx={4} fill="#ffffff" opacity={0.2} />
      {back && <rect x={-110} y={-150} width={220} height={30} fill="#000" opacity={0.15} />}
    </g>
  );
}
/** a dark out-of-focus object at a frame edge (front card): the reference's "we're in the room" framing */
export function EdgeBlob({ side, c = '#1a1416' }: { side: 'l' | 'r'; c?: string }) {
  return side === 'l'
    ? <path d={`M0 ${A.H * 0.25} Q180 ${A.H * 0.3} 220 ${A.H * 0.6} T150 ${A.H} H0 Z`} fill={c} />
    : <path d={`M${A.W} ${A.H * 0.35} Q${A.W - 160} ${A.H * 0.4} ${A.W - 200} ${A.H * 0.7} T${A.W - 120} ${A.H} H${A.W} Z`} fill={c} />;
}
export { m };

// ---- seating (true size, 270 px = 1 m; bottom-centre; stand it just BEHIND the people who sit on it) -------------
/** A sofa seen from the front and a little above: back cushions (top 0.87 m), the seat's top surface (0.46 to 0.55 m)
 *  with a dip and a shadow where each person sits (`dips`, px from centre), the cushions' front, the base, two arms
 *  (0.66 m) and short legs. Rig.sit(x, 0.47, z) on it; the seated legs come down over its front. Muted fabric. */
export function Couch({ w = 600, c = '#6e4a3e', dips = [] as number[], seats = 2 }: { w?: number; c?: string; dips?: number[]; seats?: number }) {
  const d = '#000', aw = 74, inner = w - aw * 2;
  const shade = (k: number) => mix(c, '#1a0a10', k / 100);
  const lite = (k: number) => mix(c, '#fff4e8', k / 100);
  const cw = inner / seats;
  return (
    <g>
      {/* the frame behind the back cushions */}
      <rect x={-w / 2 + 20} y={-238} width={w - 40} height={120} rx={22} fill={shade(25)} {...o} strokeWidth={4} />
      {/* back cushions, one per seat, a soft top roll and a crease */}
      {Array.from({ length: seats }, (_, i) => {
        const x = -inner / 2 + i * cw;
        return (
          <g key={'b' + i}>
            <rect x={x + 3} y={-232} width={cw - 6} height={100} rx={20} fill={c} {...o} strokeWidth={4} />
            <rect x={x + 12} y={-226} width={cw - 24} height={8} rx={4} fill={lite(25)} opacity={0.6} />
            <path d={`M${x + 20} ${-178} q${(cw - 40) / 2} 8 ${cw - 40} 0`} fill="none" stroke={d} strokeWidth={2.5} opacity={0.25} />
            <rect x={x + 3} y={-150} width={cw - 6} height={18} fill={shade(30)} opacity={0.5} />
          </g>
        );
      })}
      {/* the seat's top surface, seen from above: a band from the back cushions to the front edge */}
      <rect x={-inner / 2} y={-150} width={inner} height={28} fill={lite(8)} />
      {Array.from({ length: seats - 1 }, (_, i) => <line key={'s' + i} x1={-inner / 2 + (i + 1) * cw} y1={-150} x2={-inner / 2 + (i + 1) * cw} y2={-104} stroke={d} strokeWidth={3} opacity={0.5} />)}
      {dips.map((x, i) => (
        <g key={'d' + i}>
          <ellipse cx={x} cy={-134} rx={92} ry={14} fill={shade(35)} opacity={0.7} />
          <ellipse cx={x} cy={-126} rx={120} ry={10} fill="#1a0a10" opacity={0.18} />
        </g>
      ))}
      {/* the seat cushions' front face, pulled down a little under each sitter */}
      <path d={`M${-inner / 2} -122 ${dips.map((x) => `L${x - 110} -122 Q${x} -112 ${x + 110} -122`).join(' ')} L${inner / 2} -122 L${inner / 2} -88 L${-inner / 2} -88 Z`} fill={c} {...o} strokeWidth={4} />
      <rect x={-inner / 2 + 6} y={-118} width={inner - 12} height={6} rx={3} fill={lite(25)} opacity={0.4} />
      {/* the base under the cushions and the legs */}
      <rect x={-w / 2 + 10} y={-90} width={w - 20} height={62} rx={8} fill={shade(18)} {...o} strokeWidth={4} />
      <rect x={-w / 2 + 10} y={-90} width={w - 20} height={10} fill={d} opacity={0.15} />
      {[-w / 2 + 34, w / 2 - 46, -w / 6, w / 6 - 12].map((x, i) => <rect key={'l' + i} x={x} y={-28} width={12} height={28} fill="#2a1a14" {...o} strokeWidth={2} />)}
      {/* the arms, rolled tops, a shade on their inner faces */}
      {[-1, 1].map((s) => {
        const x = s < 0 ? -w / 2 : w / 2 - aw;
        return (
          <g key={'a' + s}>
            <rect x={x} y={-178} width={aw} height={150} rx={18} fill={c} {...o} strokeWidth={4} />
            <rect x={x - 4} y={-186} width={aw + 8} height={36} rx={18} fill={lite(6)} {...o} strokeWidth={4} />
            <rect x={x + 6} y={-182} width={aw - 4} height={8} rx={4} fill="#fff" opacity={0.18} />
            <rect x={s < 0 ? x + aw - 18 : x} y={-150} width={18} height={122} fill={d} opacity={0.15} />
          </g>
        );
      })}
    </g>
  );
}
