// Archduke Sigismund's banquet hall, Innsbruck: the decadent, bankrupt court above the silver mines. Built in depth
// like the reference's layout (our own drawing): a hooded stone fireplace with stag antlers on the back wall, tattered
// Austrian (red-white-red) and Tyrolean (red eagle) banners, tall Gothic windows down the right wall with the snowy
// Alps beyond, a plain stone left wall with an oak door, a timber ceiling with cross beams on arched braces, iron
// ring chandeliers, a long trestle table in the wreck of a feast, empty treasure chests with broken locks, unpaid
// bills on the floor. Light: warm firelight from the back left, cold snow light from the windows (painted pools, no
// glow, no beams).
import React from 'react';
import { INK, o } from '../kit';
import { rnd } from '../lib/room';

const M = 270; // px per metre
const STONES = ['#8a8478', '#7e786e', '#948d80', '#84807a', '#78726a'];
const WOOD = '#6a4630', WOOD_D = '#3e2818', WOOD_L = '#8a6040', BEAM = '#4e3424';
const CRIM = '#8a1c22', VELVET = '#9a2430', GOLD = '#c9a044', GOLD_D = '#8a6a24', PEWTER = '#a8acb0', BONE = '#e8dcc4';
/** the hall's measurements (m): back wall z, side walls x, ceiling height, the beams' z, the table */
export const HALL = { back: -6, near: 4, left: -3.4, right: 3.2, h: 4.4, beams: [-5.7, -3.5, -1.3, 0.9, 3.1], windows: [-4.6, -2.4, -0.2, 2.0] };
export const TABLE = { x: 0.2, w: 1.2, top: 0.78, far: -4.1, front: 0.3 };
const WALL_H = HALL.h * M; // 1188

/** coursed stone blocks filling a rectangle */
function Ashlar({ x, y, w, h, bw = 112, bh = 64, seed = 1, tones = STONES }: { x: number; y: number; w: number; h: number; bw?: number; bh?: number; seed?: number; tones?: string[] }) {
  const r = rnd(seed), out: React.ReactElement[] = [];
  for (let j = 0; j * bh < h; j++) {
    const yy = y + j * bh;
    for (let xx = x - ((j % 2) * bw) / 2; xx < x + w; xx += bw) {
      const l = Math.max(xx, x), rr = Math.min(xx + bw, x + w);
      out.push(<rect key={`${j}-${xx}`} x={l} y={yy} width={rr - l} height={Math.min(bh, y + h - yy)} fill={tones[Math.floor(r() * tones.length)]} stroke="#3a342e" strokeWidth={2.5} />);
    }
  }
  return <g>{out}</g>;
}

/** a candle in an iron wall sconce, with the warm pool it paints on the stone */
function Sconce({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y + 40} C${x - 4} ${y + 10} ${x - 30} ${y + 6} ${x - 34} ${y - 14} M${x} ${y + 40} L${x} ${y}`} fill="none" stroke="#26221e" strokeWidth={6} />
      <rect x={x - 10} y={y - 46} width={20} height={44} fill="#f6eedc" stroke={INK} strokeWidth={2} />
      <ellipse cx={x} cy={y} rx={22} ry={7} fill="#3a342e" stroke={INK} strokeWidth={2} />
      <path d={`M${x} ${y - 76} C${x + 8} ${y - 64} ${x + 8} ${y - 52} ${x} ${y - 46} C${x - 8} ${y - 52} ${x - 8} ${y - 64} ${x} ${y - 76} Z`} fill="#f8b840" stroke={INK} strokeWidth={1.5} />
      <path d={`M${x - 10} ${y - 40} C${x - 12} ${y - 30} ${x - 9} ${y - 24} ${x - 10} ${y - 18}`} fill="none" stroke="#fff8e8" strokeWidth={4} />
    </g>
  );
}

/** a hanging banner, tattered at the foot: 'austria' (red-white-red) or 'tyrol' (a red eagle on white) */
function Banner({ x, y, w = 170, h = 480, kind, seed = 3 }: { x: number; y: number; w?: number; h?: number; kind: 'austria' | 'tyrol'; seed?: number }) {
  const r = rnd(seed);
  let foot = '';
  for (let i = 0; i <= 8; i++) foot += ` L${x + w / 2 - (i * w) / 8} ${y + h - (i % 2 ? 40 + r() * 30 : r() * 24) - (i === 4 ? 40 : 0)}`;
  const d = `M${x - w / 2} ${y} L${x + w / 2} ${y}${foot} Z`;
  const id = `bn-${kind}-${seed}`;
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={kind === 'austria' ? CRIM : '#ece4d4'} />
      <g clipPath={`url(#${id})`}>
        {kind === 'austria' ? (
          <g>
            <rect x={x - w / 2} y={y + h * 0.36} width={w} height={h * 0.2} fill="#ece4d4" />
            <path d={`M${x - 40} ${y + 70} L${x + 40} ${y + 70} L${x + 40} ${y + 120} C${x + 40} ${y + 150} ${x} ${y + 166} ${x} ${y + 166} C${x} ${y + 166} ${x - 40} ${y + 150} ${x - 40} ${y + 120} Z`} fill={GOLD} stroke={INK} strokeWidth={3} />
            <rect x={x - 34} y={y + 100} width={68} height={22} fill={CRIM} />
          </g>
        ) : (
          <g>
            <path d={`M${x} ${y + 120} C${x - 30} ${y + 110} ${x - 70} ${y + 90} ${x - 76} ${y + 140} L${x - 56} ${y + 136} L${x - 70} ${y + 166} L${x - 44} ${y + 160} L${x - 50} ${y + 190} L${x - 14} ${y + 176} L${x - 18} ${y + 236} L${x} ${y + 222} L${x + 18} ${y + 236} L${x + 14} ${y + 176} L${x + 50} ${y + 190} L${x + 44} ${y + 160} L${x + 70} ${y + 166} L${x + 56} ${y + 136} L${x + 76} ${y + 140} C${x + 70} ${y + 90} ${x + 30} ${y + 110} ${x} ${y + 120} Z`} fill="#b01c24" stroke={INK} strokeWidth={3} />
            <path d={`M${x} ${y + 124} C${x - 4} ${y + 104} ${x + 4} ${y + 90} ${x + 18} ${y + 92} L${x + 10} ${y + 104} Z`} fill="#b01c24" stroke={INK} strokeWidth={2.5} />
            <path d={`M${x - 6} ${y + 86} L${x - 2} ${y + 74} L${x + 6} ${y + 82} L${x + 14} ${y + 72} L${x + 18} ${y + 86} Z`} fill={GOLD} stroke={INK} strokeWidth={2} />
          </g>
        )}
        <rect x={x - w / 2} y={y} width={w} height={h} fill="#000" opacity={0.12} />
        <path d={`M${x - w * 0.2} ${y} C${x - w * 0.24} ${y + h * 0.4} ${x - w * 0.16} ${y + h * 0.7} ${x - w * 0.22} ${y + h} M${x + w * 0.22} ${y} C${x + w * 0.18} ${y + h * 0.5} ${x + w * 0.26} ${y + h * 0.7} ${x + w * 0.2} ${y + h}`} fill="none" stroke="#000" strokeWidth={6} opacity={0.18} />
      </g>
      <path d={d} fill="none" {...o} strokeWidth={3.5} />
      <rect x={x - w / 2 - 20} y={y - 12} width={w + 40} height={12} rx={6} fill={WOOD_D} {...o} strokeWidth={3} />
      {[-1, 1].map((s) => <circle key={s} cx={x + s * (w / 2 + 20)} cy={y - 6} r={9} fill={GOLD} {...o} strokeWidth={2} />)}
    </g>
  );
}

/** a stag's skull and antlers on a wooden plaque */
function Antlers({ x, y }: { x: number; y: number }) {
  const tine = (s: number) => `M${x + s * 24} ${y - 10} C${x + s * 70} ${y - 50} ${x + s * 110} ${y - 110} ${x + s * 120} ${y - 190} M${x + s * 66} ${y - 52} C${x + s * 100} ${y - 60} ${x + s * 130} ${y - 80} ${x + s * 150} ${y - 110} M${x + s * 96} ${y - 100} C${x + s * 80} ${y - 130} ${x + s * 74} ${y - 160} ${x + s * 78} ${y - 196} M${x + s * 112} ${y - 140} C${x + s * 140} ${y - 160} ${x + s * 160} ${y - 180} ${x + s * 170} ${y - 210}`;
  return (
    <g>
      <path d={`M${x - 70} ${y - 60} L${x + 70} ${y - 60} L${x + 70} ${y + 30} C${x + 70} ${y + 80} ${x} ${y + 110} ${x} ${y + 110} C${x} ${y + 110} ${x - 70} ${y + 80} ${x - 70} ${y + 30} Z`} fill={WOOD} {...o} strokeWidth={4} />
      {[-1, 1].map((s) => <path key={s} d={tine(s)} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />)}
      {[-1, 1].map((s) => <path key={`b${s}`} d={tine(s)} fill="none" stroke={BONE} strokeWidth={11} strokeLinecap="round" />)}
      <path d={`M${x - 30} ${y - 26} C${x - 34} ${y + 10} ${x - 14} ${y + 60} ${x} ${y + 76} C${x + 14} ${y + 60} ${x + 34} ${y + 10} ${x + 30} ${y - 26} C${x + 20} ${y - 40} ${x - 20} ${y - 40} ${x - 30} ${y - 26} Z`} fill={BONE} {...o} strokeWidth={3.5} />
      {[-1, 1].map((s) => <ellipse key={`e${s}`} cx={x + s * 14} cy={y} rx={8} ry={11} fill="#3a2e28" />)}
      <path d={`M${x - 6} ${y + 50} L${x} ${y + 60} L${x + 6} ${y + 50}`} fill="none" stroke="#3a2e28" strokeWidth={3} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the walls
/** the back wall (6.6 m x 4.4 m, x 0 = the hall's centre line -0.1 m, foot at 0): the hooded fireplace left of
 *  centre with antlers on the hood, banners either side, candles on the mantel, an arched doorway and sconces right;
 *  the fire's warmth painted round the hearth, cool window light toward the right */
export function BackWall() {
  const W2 = 891, cx = -270, H = WALL_H;
  const hood = `M${cx - 150} ${-H + 40} L${cx + 150} ${-H + 40} L${cx + 290} -440 L${cx - 290} -440 Z`;
  return (
    <g>
      <defs>
        <clipPath id="bw-hood"><path d={hood} /></clipPath>
        <radialGradient id="bw-fire" cx={cx} cy={-120} r={760} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffa040" stopOpacity="0.5" /><stop offset="0.5" stopColor="#ff9040" stopOpacity="0.18" /><stop offset="1" stopColor="#ff9040" stopOpacity="0" /></radialGradient>
        <linearGradient id="bw-cold" x1={W2} y1="0" x2={0} y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#9ab8e0" stopOpacity="0.22" /><stop offset="1" stopColor="#9ab8e0" stopOpacity="0" /></linearGradient>
        <linearGradient id="bw-in" x1="0" y1="-360" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#0e0806" /><stop offset="1" stopColor="#7a3412" /></linearGradient>
      </defs>
      <Ashlar x={-W2} y={-H} w={W2 * 2} h={H} seed={5} />
      <rect x={-W2} y={-H} width={W2 * 2} height={44} fill={BEAM} stroke={INK} strokeWidth={3} />
      {/* the right of the wall: an arched doorway into a dark passage, a sconce either side */}
      <path d="M420 0 L420 -470 A140 140 0 0 1 700 -470 L700 0 Z" fill="#cfc6b4" stroke={INK} strokeWidth={4} />
      <path d="M444 0 L444 -466 A116 116 0 0 1 676 -466 L676 0 Z" fill="#1e1814" stroke={INK} strokeWidth={3} />
      <path d="M444 0 L444 -466 A116 116 0 0 1 520 -572 L560 -560 L560 -40 Z" fill={WOOD} stroke={INK} strokeWidth={3} />
      {[-120, -300, -440].map((y) => <rect key={y} x={448} y={y} width={108} height={10} fill="#2a2420" />)}
      <Sconce x={320} y={-560} />
      <Sconce x={800} y={-560} />
      <Banner x={-700} y={-960} kind="austria" seed={3} />
      <Banner x={170} y={-960} kind="tyrol" seed={7} />
      {/* the fireplace: hood, mantel with a carved frieze, jambs, the sooty opening, the hearth stone */}
      <path d={hood} fill="#a09a8e" />
      <g clipPath="url(#bw-hood)"><Ashlar x={cx - 300} y={-H} w={600} h={H - 440} bw={96} bh={58} seed={9} tones={['#a39d92', '#9a948a', '#aaa498', '#958f84']} /></g>
      <path d={hood} fill="none" {...o} strokeWidth={4} />
      <path d={`M${cx - 290} -440 L${cx + 290} -440`} stroke="#3a342e" strokeWidth={8} opacity={0.4} />
      <Antlers x={cx} y={-700} />
      <rect x={cx - 316} y={-446} width={632} height={30} fill="#cfc6b4" {...o} strokeWidth={3.5} />
      <rect x={cx - 296} y={-416} width={592} height={56} fill="#bdb4a2" {...o} strokeWidth={3} />
      {Array.from({ length: 7 }, (_, i) => cx - 240 + i * 80).map((x) => (
        <g key={x}>
          <circle cx={x} cy={-388} r={18} fill="none" stroke="#8a8272" strokeWidth={3} />
          <path d={`M${x - 12} -388 L${x + 12} -388 M${x} -400 L${x} -376`} stroke="#8a8272" strokeWidth={3} />
        </g>
      ))}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s < 0 ? cx - 296 : cx + 226} y={-360} width={70} height={360} fill="#c4bba8" {...o} strokeWidth={3.5} />
          <rect x={s < 0 ? cx - 306 : cx + 216} y={-372} width={90} height={18} fill="#cfc6b4" {...o} strokeWidth={3} />
        </g>
      ))}
      <rect x={cx - 226} y={-360} width={452} height={360} fill="url(#bw-in)" {...o} strokeWidth={4} />
      <Ashlar x={cx - 200} y={-330} w={400} h={250} bw={70} bh={34} seed={13} tones={['#3a2418', '#4a2c1a', '#2e1c12']} />
      <rect x={cx - 226} y={-360} width={452} height={160} fill="#0a0604" opacity={0.6} />
      <rect x={cx - 340} y={-16} width={680} height={16} fill="#9a9488" {...o} strokeWidth={3} />
      {/* on the mantel: candlesticks, a pewter tankard, a jar */}
      {[cx - 240, cx + 240].map((x) => (
        <g key={x}>
          <path d={`M${x - 16} -446 L${x + 16} -446 L${x + 6} -470 L${x + 4} -500 L${x - 4} -500 L${x - 6} -470 Z`} fill={GOLD} {...o} strokeWidth={2} />
          <rect x={x - 7} y={-546} width={14} height={46} fill="#f6eedc" {...o} strokeWidth={2} />
          <path d={`M${x} -574 C${x + 7} -564 ${x + 7} -552 ${x} -546 C${x - 7} -552 ${x - 7} -564 ${x} -574 Z`} fill="#f8b840" stroke={INK} strokeWidth={1.4} />
        </g>
      ))}
      <path d={`M${cx - 120} -446 L${cx - 120} -500 L${cx - 76} -500 L${cx - 76} -446 Z M${cx - 76} -490 C${cx - 56} -490 ${cx - 56} -460 ${cx - 76} -460`} fill={PEWTER} {...o} strokeWidth={2.5} />
      <path d={`M${cx + 80} -446 C${cx + 64} -470 ${cx + 70} -500 ${cx + 96} -506 C${cx + 122} -500 ${cx + 128} -470 ${cx + 112} -446 Z`} fill="#4a6a7a" {...o} strokeWidth={2.5} />
      <rect x={-W2} y={-H} width={W2 * 2} height={H} fill="url(#bw-fire)" />
      <rect x={-W2} y={-H} width={W2 * 2} height={H} fill="url(#bw-cold)" />
      <rect x={-W2} y={-H} width={W2 * 2} height={H} fill="#1a1410" opacity={0.12} />
    </g>
  );
}

/** the snowy Alps seen through the windows: a pale sky, white peaks with blue-shadowed faces, dark pines, snow */
function Alps({ w }: { w: number }) {
  const r = rnd(41), peaks: string[] = [];
  for (let k = 0; k < 2; k++) {
    let d = `M0 ${k ? -380 : -470}`;
    for (let x = (k ? -200 : 0); x <= w; x += 460) d += ` C${x + 120} ${(k ? -420 : -520)} ${x + 180} ${(k ? -600 : -760) - r() * 120} ${x + 230} ${(k ? -620 : -800) - r() * 140} C${x + 290} ${(k ? -560 : -700)} ${x + 380} ${(k ? -420 : -540)} ${x + 460} ${(k ? -390 : -490) - r() * 40}`;
    peaks.push(d + ` L${w} 0 L0 0 Z`);
  }
  return (
    <g>
      <rect x={0} y={-WALL_H} width={w} height={WALL_H} fill="#b4c2d4" />
      <rect x={0} y={-WALL_H} width={w} height={400} fill="#8a9ab4" opacity={0.6} />
      <path d={peaks[0]} fill="#dfe6ee" stroke="#5a6a80" strokeWidth={2.5} />
      {Array.from({ length: Math.ceil(w / 460) }, (_, i) => i * 460 + 230).map((x) => <path key={x} d={`M${x} -760 C${x + 30} -680 ${x + 90} -580 ${x + 200} -500 L${x + 40} -520 Z`} fill="#9aaac0" opacity={0.8} />)}
      <path d={peaks[1]} fill="#f0f4f8" stroke="#5a6a80" strokeWidth={2.5} />
      {Array.from({ length: Math.ceil(w / 460) + 1 }, (_, i) => i * 460 + 30).map((x) => <path key={`s${x}`} d={`M${x} -590 C${x + 30} -520 ${x + 80} -450 ${x + 170} -400 L${x + 30} -410 Z`} fill="#a8b8cc" opacity={0.8} />)}
      {Array.from({ length: Math.floor(w / 26) }, (_, i) => i * 26 + r() * 10).map((x) => {
        const h = 60 + r() * 70;
        return <path key={`p${x}`} d={`M${x} ${-250 - h} L${x + 16} -250 L${x - 16} -250 Z M${x} ${-250 - h * 0.6} L${x + 20} -230 L${x - 20} -230 Z`} fill="#2e3a40" />;
      })}
      <rect x={0} y={-250} width={w} height={250} fill="#e8eef4" />
      {Array.from({ length: 220 }, () => [r() * w, -WALL_H + r() * (WALL_H - 250), 2 + r() * 3]).map(([x, y, s], i) => <circle key={`f${i}`} cx={x} cy={y} r={s} fill="#fff" opacity={0.85} />)}
    </g>
  );
}

const winPath = (cx: number, inset = 0) => {
  const w = 150 - inset, sill = -243 - inset * 0.3, spring = -760, top = -950 + inset;
  return `M${cx - w} ${sill} L${cx - w} ${spring} C${cx - w} ${spring - 120} ${cx - w * 0.4} ${top + 30} ${cx} ${top} C${cx + w * 0.4} ${top + 30} ${cx + w} ${spring - 120} ${cx + w} ${spring} L${cx + w} ${sill} Z`;
};

/** the right wall with the windows (turned by the film: its left edge is the far end, z -6; 270 px/m along it): tall
 *  pointed windows with lancet tracery and a quatrefoil, leaded panes, the Alps beyond, frost and snow on the sills,
 *  clustered pilasters with carved capitals under the ceiling beams, iron lanterns on the pilasters */
export function WindowWall() {
  const L = (HALL.near - HALL.back) * M, H = WALL_H;
  const wins = HALL.windows.map((z) => (z - HALL.back) * M), pils = HALL.beams.map((z) => (z - HALL.back) * M);
  return (
    <g>
      <defs>
        <clipPath id="ww-glass">{wins.map((c) => <path key={c} d={winPath(c, 30)} />)}</clipPath>
        <linearGradient id="ww-fire" x1="0" y1="0" x2={L} y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff9a40" stopOpacity="0.28" /><stop offset="0.35" stopColor="#ff9a40" stopOpacity="0" /></linearGradient>
      </defs>
      <Ashlar x={0} y={-H} w={L} h={H} seed={17} />
      <rect x={0} y={-H} width={L} height={44} fill={BEAM} stroke={INK} strokeWidth={3} />
      {wins.map((c) => <path key={`r${c}`} d={winPath(c, -26)} fill="#5e5a54" stroke={INK} strokeWidth={4} />)}
      {wins.map((c) => <path key={`f${c}`} d={winPath(c)} fill="#cfc6b4" stroke={INK} strokeWidth={4} />)}
      <g clipPath="url(#ww-glass)">
        <Alps w={L} />
        {wins.map((c) => (
          <g key={`q${c}`}>
            {Array.from({ length: 26 }, (_, i) => -950 + i * 32).map((y) => <path key={y} d={`M${c - 130} ${y} L${c + 130} ${y + 130} M${c + 130} ${y} L${c - 130} ${y + 130}`} stroke="#3a3c44" strokeWidth={2} opacity={0.45} />)}
            <ellipse cx={c - 110} cy={-280} rx={60} ry={50} fill="#fff" opacity={0.5} />
            <ellipse cx={c + 110} cy={-280} rx={60} ry={50} fill="#fff" opacity={0.5} />
          </g>
        ))}
      </g>
      {wins.map((c) => (
        <g key={`t${c}`}>
          <rect x={c - 8} y={-860} width={16} height={620} fill="#cfc6b4" stroke={INK} strokeWidth={3} />
          <rect x={c - 120} y={-570} width={240} height={14} fill="#cfc6b4" stroke={INK} strokeWidth={3} />
          {[-1, 1].map((s) => <path key={s} d={`M${c + s * 8} -760 C${c + s * 8} -820 ${c + s * 50} -860 ${c + s * 64} -870 C${c + s * 90} -860 ${c + s * 120} -820 ${c + s * 120} -760`} fill="none" stroke="#cfc6b4" strokeWidth={14} />)}
          <circle cx={c} cy={-882} r={40} fill="none" stroke="#cfc6b4" strokeWidth={12} />
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={c + 16 * Math.cos((k * Math.PI) / 2)} cy={-882 + 16 * Math.sin((k * Math.PI) / 2)} r={16} fill="none" stroke="#cfc6b4" strokeWidth={6} />)}
          <path d={winPath(c, 30)} fill="none" stroke={INK} strokeWidth={3} />
          <rect x={c - 170} y={-246} width={340} height={22} fill="#cfc6b4" stroke={INK} strokeWidth={3} />
          <path d={`M${c - 160} -246 C${c - 120} -276 ${c - 40} -270 ${c} -262 C${c + 60} -280 ${c + 130} -270 ${c + 160} -246 Z`} fill="#f6f8fa" stroke={INK} strokeWidth={2} />
        </g>
      ))}
      {pils.map((x) => (
        <g key={`p${x}`}>
          <rect x={x - 36} y={-860} width={72} height={860} fill="#9a948a" stroke={INK} strokeWidth={3.5} />
          <rect x={x - 12} y={-860} width={24} height={860} fill="#a8a296" stroke={INK} strokeWidth={2} />
          <path d={`M${x - 36} -860 L${x - 52} -900 L${x + 52} -900 L${x + 36} -860 Z`} fill="#b0aa9c" stroke={INK} strokeWidth={3} />
          {[-24, 0, 24].map((dx) => <path key={dx} d={`M${x + dx} -862 C${x + dx - 10} -876 ${x + dx - 6} -892 ${x + dx} -896 C${x + dx + 6} -892 ${x + dx + 10} -876 ${x + dx} -862 Z`} fill="#8a8478" stroke={INK} strokeWidth={1.6} />)}
          <rect x={x - 58} y={-916} width={116} height={18} fill="#c4bca8" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <rect x={0} y={-H} width={L} height={H} fill="url(#ww-fire)" />
    </g>
  );
}

/** the left wall (turned by the film: its left edge is the near end, z +4): stone, pilasters under the beams, a
 *  heavy oak door, the Tyrolean banner, sconces, a shield with crossed halberds; the fire warms its far end */
export function LeftWall() {
  const L = (HALL.near - HALL.back) * M, H = WALL_H, X = (z: number) => (HALL.near - z) * M;
  const door = X(-2.4);
  return (
    <g>
      <defs><linearGradient id="lw-fire" x1="0" y1="0" x2={L} y2="0" gradientUnits="userSpaceOnUse"><stop offset="0.6" stopColor="#ff9a40" stopOpacity="0" /><stop offset="1" stopColor="#ff9a40" stopOpacity="0.32" /></linearGradient></defs>
      <Ashlar x={0} y={-H} w={L} h={H} seed={23} />
      <rect x={0} y={-H} width={L} height={44} fill={BEAM} stroke={INK} strokeWidth={3} />
      {HALL.beams.map((z) => X(z)).map((x) => (
        <g key={x}>
          <rect x={x - 36} y={-860} width={72} height={860} fill="#9a948a" stroke={INK} strokeWidth={3.5} />
          <rect x={x - 58} y={-916} width={116} height={56} fill="#b0aa9c" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <path d={`M${door - 170} 0 L${door - 170} -560 A170 170 0 0 1 ${door + 170} -560 L${door + 170} 0 Z`} fill="#cfc6b4" stroke={INK} strokeWidth={4} />
      <path d={`M${door - 144} 0 L${door - 144} -556 A144 144 0 0 1 ${door + 144} -556 L${door + 144} 0 Z`} fill={WOOD} stroke={INK} strokeWidth={3.5} />
      {[-96, -48, 0, 48, 96].map((dx) => <line key={dx} x1={door + dx} y1={-4} x2={door + dx} y2={-680} stroke={WOOD_D} strokeWidth={3} />)}
      {[-140, -420].map((y) => <path key={y} d={`M${door - 140} ${y} L${door + 60} ${y} C${door + 80} ${y} ${door + 90} ${y + 14} ${door + 76} ${y + 22}`} fill="none" stroke="#26221e" strokeWidth={12} />)}
      <circle cx={door + 100} cy={-300} r={18} fill="none" stroke="#26221e" strokeWidth={6} />
      <Banner x={X(-0.2)} y={-960} w={190} h={540} kind="tyrol" seed={11} />
      <Sconce x={X(0.9)} y={-600} />
      <Sconce x={X(-3.5)} y={-600} />
      <g>
        {[-1, 1].map((s) => <path key={s} d={`M${X(2) + s * 150} -250 L${X(2) - s * 150} -900`} stroke={WOOD_L} strokeWidth={10} />)}
        {[-1, 1].map((s) => <path key={`h${s}`} d={`M${X(2) - s * 150} -900 L${X(2) - s * 150 - s * 30} -960 L${X(2) - s * 150 + s * 10} -930 Z`} fill={PEWTER} stroke={INK} strokeWidth={2.5} />)}
        <path d={`M${X(2) - 90} -700 L${X(2) + 90} -700 L${X(2) + 90} -560 C${X(2) + 90} -480 ${X(2)} -440 ${X(2)} -440 C${X(2)} -440 ${X(2) - 90} -480 ${X(2) - 90} -560 Z`} fill={CRIM} stroke={INK} strokeWidth={4} />
        <rect x={X(2) - 90} y={-640} width={180} height={50} fill="#ece4d4" />
        <path d={`M${X(2) - 90} -700 L${X(2) + 90} -700 L${X(2) + 90} -560 C${X(2) + 90} -480 ${X(2)} -440 ${X(2)} -440 C${X(2)} -440 ${X(2) - 90} -480 ${X(2) - 90} -560 Z`} fill="none" stroke={INK} strokeWidth={4} />
      </g>
      <rect x={0} y={-H} width={L} height={H} fill="url(#lw-fire)" />
      <rect x={0} y={-H} width={L} height={H} fill="#1a1410" opacity={0.12} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ floor and ceiling
/** the flagstone floor (laid flat by the film, top edge = the back wall, x0 = its centre in metres): grey flags,
 *  the fire's warm pool by the hearth, cold window light falling across from the right, the table's shadow, and
 *  the wreck of the feast: bread crusts, gnawed bones, spilled wine, scattered unpaid bills */
export function HallFloor({ w, d, x0 }: { w: number; d: number; x0: number }) {
  const r = rnd(29), X = (x: number) => (x - x0) * M;
  const y = (z: number) => -d + (z - HALL.back) * M; // top edge (-d) = the back wall
  const flags: React.ReactElement[] = [];
  for (let j = 0; j * 120 < d; j++) for (let x = -w / 2 - (j % 3) * 50, fw = 0; x < w / 2; x += fw) flags.push(<rect key={`${j}-${x}`} x={x} y={-d + j * 120} width={(fw = 140 + Math.floor(r() * 3) * 25)} height={120} fill={['#7a746c', '#6e6962', '#847e74', '#726c64'][Math.floor(r() * 4)]} stroke="#34302a" strokeWidth={3} />);
  const t = TABLE;
  return (
    <g>
      <defs>
        <radialGradient id="hf-fire" cx={X(-1.1)} cy={-d} r={1300} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffa040" stopOpacity="0.5" /><stop offset="0.5" stopColor="#ff9040" stopOpacity="0.15" /><stop offset="1" stopColor="#ff9040" stopOpacity="0" /></radialGradient>
        <linearGradient id="hf-near" x1="0" y1={-d} x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0.55" stopColor="#100c0a" stopOpacity="0" /><stop offset="1" stopColor="#100c0a" stopOpacity="0.45" /></linearGradient>
      </defs>
      <rect x={-w / 2} y={-d} width={w} height={d} fill="#34302a" />
      {flags}
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#hf-fire)" />
      {HALL.windows.map((z) => <path key={z} d={`M${X(HALL.right)} ${y(z - 0.5)} L${X(HALL.right)} ${y(z + 0.5)} L${X(HALL.right - 1.7)} ${y(z + 1.0)} L${X(HALL.right - 1.7)} ${y(z)} Z`} fill="#c8daf0" opacity={0.25} />)}
      <rect x={X(t.x - t.w / 2 - 0.1)} y={y(t.far)} width={(t.w + 0.2) * M} height={(t.front - t.far) * M} fill="#140e0a" opacity={0.35} />
      {/* the wreck: spilled wine, bread, bones, scattered bills */}
      <path d={`M${X(1.1)} ${y(-0.6)} C${X(1.4)} ${y(-0.7)} ${X(1.6)} ${y(-0.4)} ${X(1.3)} ${y(-0.2)} C${X(1.0)} ${y(-0.1)} ${X(0.9)} ${y(-0.4)} ${X(1.1)} ${y(-0.6)} Z`} fill="#5a0e16" opacity={0.85} />
      {[[-1.2, 0.8, 0.2], [1.9, 1.6, -0.5], [-0.9, -2.0, 0.8], [2.2, -0.8, 1.2], [-1.7, 2.6, -0.3], [0.9, 2.2, 0.6]].map(([x, z, a], i) => (
        <g key={`p${i}`} transform={`rotate(${a * 40} ${X(x)} ${y(z)})`}>
          <rect x={X(x) - 50} y={y(z) - 36} width={100} height={72} fill="#e8dcc0" stroke={INK} strokeWidth={2} />
          {[-20, -6, 8, 22].map((dy) => <line key={dy} x1={X(x) - 38} y1={y(z) + dy} x2={X(x) + 30} y2={y(z) + dy} stroke="#7a6a52" strokeWidth={2} />)}
          <circle cx={X(x) + 30} cy={y(z) + 24} r={8} fill="#a8202a" />
        </g>
      ))}
      {[[-0.9, 0.9], [1.5, -1.6], [2.5, 1.0], [-2.3, -0.6]].map(([x, z], i) => <path key={`b${i}`} d={`M${X(x) - 40} ${y(z)} C${X(x) - 40} ${y(z) - 30} ${X(x) + 40} ${y(z) - 30} ${X(x) + 40} ${y(z)} C${X(x) + 40} ${y(z) + 16} ${X(x) - 40} ${y(z) + 16} ${X(x) - 40} ${y(z)} Z`} fill="#c8944e" stroke={INK} strokeWidth={2.5} />)}
      {[[1.3, 0.6], [-1.0, -1.1], [2.0, -2.6]].map(([x, z], i) => <path key={`n${i}`} d={`M${X(x) - 34} ${y(z) - 6} L${X(x) + 34} ${y(z) + 6} M${X(x) - 40} ${y(z) - 12} L${X(x) - 28} ${y(z)} M${X(x) + 28} ${y(z)} L${X(x) + 40} ${y(z) + 12}`} stroke={BONE} strokeWidth={9} strokeLinecap="round" />)}
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#hf-near)" />
    </g>
  );
}

/** the timber ceiling (laid face-down by the film: top edge = the near end): planks, joists running down the hall,
 *  the beams' undersides, the fire's warmth near the hearth end */
export function Ceiling({ w, d }: { w: number; d: number }) {
  return (
    <g>
      <rect x={-w / 2} y={-d} width={w} height={d} fill="#3a2a1e" />
      {Array.from({ length: Math.ceil(d / 40) }, (_, i) => -d + i * 40).map((yy) => <line key={yy} x1={-w / 2} y1={yy} x2={w / 2} y2={yy} stroke="#2a1e14" strokeWidth={2} />)}
      {Array.from({ length: Math.ceil(w / 150) }, (_, i) => -w / 2 + 40 + i * 150).map((x) => <rect key={x} x={x} y={-d} width={34} height={d} fill="#4a3424" stroke={INK} strokeWidth={2} />)}
      {HALL.beams.map((z) => -(z - HALL.back) * M).map((yy) => <rect key={yy} x={-w / 2} y={yy - 40} width={w} height={80} fill={BEAM} stroke={INK} strokeWidth={3} />)}
      <rect x={-w / 2} y={-300} width={w} height={300} fill="#ff9a40" opacity={0.08} />
    </g>
  );
}

/** a cross beam on arched braces, spanning the hall (6.6 m, billboard; top at the ceiling, 4.4 m) */
export function CrossBeam() {
  const W2 = 891, H = WALL_H;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s < 0 ? -W2 : W2 - 40} y={-H + 120} width={40} height={210} fill={BEAM} {...o} strokeWidth={3} />
          <path d={`M${s * (W2 - 20)} ${-H + 330} C${s * (W2 - 20)} ${-H + 200} ${s * (W2 - 140)} ${-H + 120} ${s * (W2 - 300)} ${-H + 120}`} fill="none" stroke={INK} strokeWidth={40} />
          <path d={`M${s * (W2 - 20)} ${-H + 330} C${s * (W2 - 20)} ${-H + 200} ${s * (W2 - 140)} ${-H + 120} ${s * (W2 - 300)} ${-H + 120}`} fill="none" stroke={BEAM} strokeWidth={32} />
        </g>
      ))}
      <rect x={-W2} y={-H + 40} width={W2 * 2} height={84} fill="#5a3e2a" {...o} strokeWidth={4} />
      {[-600, -200, 250, 640].map((x) => <path key={x} d={`M${x} ${-H + 60} C${x + 80} ${-H + 66} ${x + 160} ${-H + 56} ${x + 240} ${-H + 64}`} fill="none" stroke="#3e2818" strokeWidth={2.5} />)}
      <rect x={-W2} y={-H + 112} width={W2 * 2} height={12} fill="#2a1c12" />
    </g>
  );
}

/** an iron ring chandelier hung on three chains (billboard, top at the ceiling): candles round the ring, the front
 *  ones lower and nearer, wax dripping; card from its chains' top (-h) to its finial (0) */
export function Chandelier({ h = 500, rx = 170 }: { h?: number; rx?: number }) {
  const ry = rx * 0.2, cy = -120, n = 8;
  const cs = Array.from({ length: n }, (_, k) => (k * Math.PI * 2) / n + 0.2).map((a) => ({ x: rx * Math.cos(a), y: cy + ry * Math.sin(a), front: Math.sin(a) > 0 }));
  const candle = (c: { x: number; y: number }, k: number) => (
    <g key={k}>
      <rect x={c.x - 7} y={c.y - 44} width={14} height={44} fill="#f6eedc" stroke={INK} strokeWidth={2} />
      <path d={`M${c.x} ${c.y - 72} C${c.x + 8} ${c.y - 60} ${c.x + 8} ${c.y - 50} ${c.x} ${c.y - 44} C${c.x - 8} ${c.y - 50} ${c.x - 8} ${c.y - 60} ${c.x} ${c.y - 72} Z`} fill="#f8b840" stroke={INK} strokeWidth={1.4} />
      <path d={`M${c.x - 7} ${c.y - 40} C${c.x - 9} ${c.y - 30} ${c.x - 6} ${c.y - 22} ${c.x - 8} ${c.y - 14}`} fill="none" stroke="#fff8e8" strokeWidth={4} />
    </g>
  );
  return (
    <g>
      {[[-rx, cy], [rx, cy], [0, cy + ry]].map(([x, y], i) => <line key={i} x1={0} y1={-h} x2={x} y2={y} stroke="#26221e" strokeWidth={4} strokeDasharray="10 5" />)}
      {cs.filter((c) => !c.front).map(candle)}
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={16} />
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="none" stroke="#3a342e" strokeWidth={10} />
      {cs.filter((c) => c.front).map(candle)}
      {cs.map((c, k) => <ellipse key={`d${k}`} cx={c.x} cy={c.y} rx={14} ry={5} fill="#3a342e" stroke={INK} strokeWidth={2} />)}
      {[-80, 30, 110].map((x) => <path key={x} d={`M${x} ${cy + ry * 0.8} L${x} ${cy + ry * 0.8 + 22}`} stroke="#f6eedc" strokeWidth={5} strokeLinecap="round" />)}
      <line x1={0} y1={cy - 30} x2={0} y2={-26} stroke="#26221e" strokeWidth={6} />
      <circle cx={0} cy={-18} r={12} fill="#3a342e" stroke={INK} strokeWidth={2} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the table
/** the tabletop (laid flat by the film; top edge = the head of the table): oak planks, a linen runner stained with
 *  wine, pewter plates of bones and scraps, a knocked-over goblet and a fallen jug in a spreading pool of wine */
export function TableTop({ w, d }: { w: number; d: number }) {
  const r = rnd(37), plate = (x: number, y: number, k: number) => (
    <g key={`pl${k}`}>
      <ellipse cx={x} cy={y} rx={36} ry={34} fill={PEWTER} stroke={INK} strokeWidth={2.5} />
      <ellipse cx={x} cy={y} rx={24} ry={22} fill="none" stroke="#7a7e84" strokeWidth={2} />
      <path d={`M${x - 16} ${y - 4} L${x + 14} ${y + 6} M${x - 18} ${y - 8} L${x - 12} ${y} M${x + 10} ${y + 2} L${x + 18} ${y + 10}`} stroke={BONE} strokeWidth={6} strokeLinecap="round" />
      {k % 2 ? <circle cx={x + 6} cy={y - 12} r={8} fill="#a8622a" /> : null}
    </g>
  );
  return (
    <g>
      <rect x={-w / 2} y={-d} width={w} height={d} fill={WOOD_L} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 5 }, (_, i) => -w / 2 + (i + 1) * (w / 6)).map((x) => <line key={x} x1={x} y1={-d} x2={x} y2={0} stroke={WOOD} strokeWidth={3} />)}
      <rect x={-70} y={-d + 10} width={140} height={d - 10} fill="#ece4d2" stroke={INK} strokeWidth={2.5} />
      {Array.from({ length: 9 }, () => [-60 + r() * 120, -d + 60 + r() * (d - 120), 10 + r() * 22]).map(([x, y, s], i) => <ellipse key={`w${i}`} cx={x} cy={y} rx={s} ry={s * 0.8} fill="#7a1420" opacity={0.6} />)}
      {[-0.6, -1.8, -3.0].flatMap((z, i) => [plate(-110, -(z - TABLE.front) * M, i * 2), plate(110, -(z - TABLE.front) * M, i * 2 + 1)])}
      {/* a fallen jug and its wine */}
      <path d={`M60 ${-0.55 * M} C120 ${-0.6 * M} 150 ${-0.35 * M} 100 ${-0.25 * M} C60 ${-0.2 * M} 20 ${-0.35 * M} 60 ${-0.55 * M} Z`} fill="#5a0e16" opacity={0.9} />
      <path d={`M40 ${-0.42 * M} C40 ${-0.52 * M} 90 ${-0.56 * M} 120 ${-0.5 * M} L130 ${-0.44 * M} C100 ${-0.36 * M} 50 ${-0.32 * M} 40 ${-0.42 * M} Z`} fill={PEWTER} stroke={INK} strokeWidth={2.5} />
      <path d={`M-120 ${-2.5 * M} L-60 ${-2.45 * M} L-64 ${-2.38 * M} L-118 ${-2.42 * M} Z`} fill={GOLD} stroke={INK} strokeWidth={2} />
      <ellipse cx={-50} cy={-2.4 * M} rx={22} ry={14} fill="#5a0e16" opacity={0.8} />
      {Array.from({ length: 30 }, () => [-w / 2 + 20 + r() * (w - 40), -d + 20 + r() * (d - 40)]).map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r={3} fill="#c8944e" />)}
    </g>
  );
}

/** a long side of the trestle table (turned by the film; 4.4 m x 0.78 m): the apron board, the stretcher, the
 *  trestle slabs near each end seen edge-on, broad feet */
export function TableSide({ len }: { len: number }) {
  const h = TABLE.top * M;
  return (
    <g>
      <rect x={110} y={-h * 0.4} width={len - 220} height={22} fill={WOOD_D} {...o} strokeWidth={3} />
      {[130, len - 130].map((x) => (
        <g key={x}>
          <rect x={x - 26} y={-h + 30} width={52} height={h - 50} fill={WOOD} {...o} strokeWidth={3} />
          <rect x={x - 70} y={-22} width={140} height={22} rx={6} fill={WOOD_D} {...o} strokeWidth={3} />
        </g>
      ))}
      <rect x={0} y={-h} width={len} height={34} fill={WOOD} {...o} strokeWidth={4} />
      <rect x={0} y={-h} width={len} height={8} fill={WOOD_L} />
    </g>
  );
}

/** the table's near end (billboard, 1.2 m x 0.78 m): the end of the top, the linen runner hanging over it with a
 *  wine stain and fringe, the trestle slab with its cut-out and broad foot */
export function TableEnd() {
  const h = TABLE.top * M, w2 = (TABLE.w * M) / 2;
  return (
    <g>
      <path d={`M-90 ${-h + 30} L90 ${-h + 30} L80 ${-h + 120} C40 ${-h + 140} 20 ${-h + 70} -10 ${-h + 90} L-20 0 L-60 0 L-70 ${-h + 120} Z`} fill={WOOD} {...o} strokeWidth={3.5} />
      <path d={`M-40 ${-h + 60} C-40 ${-h + 110} 40 ${-h + 110} 40 ${-h + 60} Z`} fill={WOOD_D} />
      <rect x={-w2 + 30} y={-26} width={w2 * 2 - 60} height={26} rx={8} fill={WOOD_D} {...o} strokeWidth={3} />
      <path d={`M-90 ${-h + 30} L90 ${-h + 30} L90 0 L-90 0 Z`} fill="none" />
      <rect x={-w2} y={-h} width={w2 * 2} height={34} fill={WOOD} {...o} strokeWidth={4} />
      <path d={`M-70 ${-h} L70 ${-h} L64 ${-h + 130} L48 ${-h + 120} L34 ${-h + 136} L18 ${-h + 122} L0 ${-h + 140} L-18 ${-h + 124} L-34 ${-h + 138} L-50 ${-h + 120} L-66 ${-h + 132} Z`} fill="#ece4d2" {...o} strokeWidth={3} />
      <ellipse cx={20} cy={-h + 60} rx={26} ry={34} fill="#7a1420" opacity={0.7} />
      <path d={`M24 ${-h + 92} C26 ${-h + 110} 22 ${-h + 120} 26 ${-h + 132}`} stroke="#7a1420" strokeWidth={6} opacity={0.7} fill="none" />
    </g>
  );
}

/** things standing on the table (drawn at 540 px/m: the film places them at half scale), foot at 0 */
export function TableItem({ kind }: { kind: 'roast' | 'jug' | 'goblet' | 'candles' | 'bread' | 'fruit' | 'pie' }) {
  switch (kind) {
    case 'roast':
      return (
        <g>
          <ellipse cx={0} cy={-14} rx={150} ry={26} fill={PEWTER} {...o} strokeWidth={4} />
          <path d="M-100 -26 C-110 -90 -40 -140 20 -136 C90 -132 120 -80 104 -30 Z" fill="#a8622a" {...o} strokeWidth={4} />
          <path d="M-60 -110 C-20 -130 40 -128 70 -104" fill="none" stroke="#e0a060" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
          {[-1, 1].map((s) => <g key={s}><path d={`M${s * 80} -60 C${s * 120} -70 ${s * 140} -90 ${s * 150} -110`} stroke="#8a4a1e" strokeWidth={22} strokeLinecap="round" fill="none" /><circle cx={s * 154} cy={-116} r={12} fill={BONE} {...o} strokeWidth={2.5} /></g>)}
          {[-120, -70, 60, 116].map((x) => <circle key={x} cx={x} cy={-24} r={14} fill={x < 0 ? '#c84a2a' : '#6a8a3a'} {...o} strokeWidth={2} />)}
        </g>
      );
    case 'jug':
      return (
        <g>
          <path d="M-46 0 C-60 -50 -56 -110 -34 -140 L-30 -170 L-4 -176 L30 -170 L26 -140 C56 -110 60 -50 46 0 Z" fill={PEWTER} {...o} strokeWidth={4} />
          <path d="M40 -140 C90 -140 92 -60 50 -50" fill="none" {...o} strokeWidth={10} />
          <path d="M40 -140 C90 -140 92 -60 50 -50" fill="none" stroke={PEWTER} strokeWidth={5} />
          <path d="M-30 -120 C-40 -80 -38 -40 -30 -16" fill="none" stroke="#e8ecf0" strokeWidth={8} strokeLinecap="round" />
          <path d="M-36 -170 L-50 -182 L-28 -178" fill={PEWTER} {...o} strokeWidth={3} />
        </g>
      );
    case 'goblet':
      return (
        <g>
          <path d="M-30 0 L30 0 L20 -10 L6 -14 L6 -50 C30 -56 40 -80 40 -110 L-40 -110 C-40 -80 -30 -56 -6 -50 L-6 -14 L-20 -10 Z" fill={GOLD} {...o} strokeWidth={3.5} />
          <ellipse cx={0} cy={-110} rx={40} ry={9} fill="#5a0e16" {...o} strokeWidth={3} />
          <path d="M-28 -100 C-30 -84 -24 -68 -12 -60" fill="none" stroke="#f6e0a0" strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={-80} r={8} fill="#a8202a" {...o} strokeWidth={2} />
        </g>
      );
    case 'candles':
      return (
        <g>
          <path d="M-40 0 L40 0 L14 -20 L8 -120 L-8 -120 L-14 -20 Z" fill={GOLD} {...o} strokeWidth={3} />
          <path d="M-90 -170 C-90 -120 90 -120 90 -170" fill="none" {...o} strokeWidth={14} />
          <path d="M-90 -170 C-90 -120 90 -120 90 -170" fill="none" stroke={GOLD} strokeWidth={8} />
          <line x1={0} y1={-120} x2={0} y2={-170} stroke={GOLD} strokeWidth={14} />
          {[-90, 0, 90].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-172} rx={22} ry={7} fill={GOLD_D} {...o} strokeWidth={2.5} />
              <rect x={x - 11} y={x === 0 ? -260 : -236} width={22} height={x === 0 ? 88 : 64} fill="#f6eedc" {...o} strokeWidth={2.5} />
              <path d={`M${x} ${(x === 0 ? -260 : -236) - 34} C${x + 11} ${(x === 0 ? -260 : -236) - 18} ${x + 11} ${(x === 0 ? -260 : -236) - 6} ${x} ${x === 0 ? -260 : -236} C${x - 11} ${(x === 0 ? -260 : -236) - 6} ${x - 11} ${(x === 0 ? -260 : -236) - 18} ${x} ${(x === 0 ? -260 : -236) - 34} Z`} fill="#f8b840" stroke={INK} strokeWidth={2} />
              <path d={`M${x - 11} ${(x === 0 ? -254 : -230)} C${x - 14} ${(x === 0 ? -236 : -214)} ${x - 10} ${(x === 0 ? -226 : -204)} ${x - 13} ${(x === 0 ? -210 : -190)}`} fill="none" stroke="#fffaf0" strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case 'bread':
      return (
        <g>
          {[[-50, 0], [44, -6]].map(([x, dy]) => <g key={x}><path d={`M${x - 60} ${dy} C${x - 66} ${dy - 50} ${x + 66} ${dy - 50} ${x + 60} ${dy} Z`} fill="#c8944e" {...o} strokeWidth={3.5} />{[-24, 0, 24].map((dx) => <path key={dx} d={`M${x + dx - 10} ${dy - 34} L${x + dx + 8} ${dy - 22}`} stroke="#8a5a28" strokeWidth={4} />)}</g>)}
        </g>
      );
    case 'fruit':
      return (
        <g>
          {[[-40, -70, '#b8262a'], [0, -84, '#6a8a3a'], [40, -70, '#d8a020'], [-20, -100, '#b8262a'], [24, -104, '#5a2a6a']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={24} fill={c as string} {...o} strokeWidth={3} />)}
          <path d="M-80 -60 L80 -60 C70 -20 40 -10 0 -10 C-40 -10 -70 -20 -80 -60 Z" fill={PEWTER} {...o} strokeWidth={3.5} />
          <path d="M-20 -10 L20 -10 L30 0 L-30 0 Z" fill={PEWTER} {...o} strokeWidth={3} />
        </g>
      );
    case 'pie':
      return (
        <g>
          <ellipse cx={0} cy={-10} rx={110} ry={20} fill={PEWTER} {...o} strokeWidth={3.5} />
          <path d="M-90 -14 L-80 -60 L60 -60 L90 -14 Z" fill="#d8a060" {...o} strokeWidth={3.5} />
          <path d="M20 -60 L60 -60 L90 -14 L40 -14 Z" fill="#6a1a1a" {...o} strokeWidth={3} />
          {[-60, -30, 0].map((x) => <path key={x} d={`M${x} -60 L${x + 20} -14`} stroke="#a8622a" strokeWidth={4} />)}
        </g>
      );
  }
}

/** a dining chair seen side-on along the table (270 px/m, foot at 0): tall carved back on the outer side ('r' =
 *  back on the right), red cushion */
export function SideChair({ side }: { side: 'l' | 'r' }) {
  return (
    <g transform={side === 'l' ? 'scale(-1 1)' : undefined}>
      <path d="M40 0 L40 -310 L64 -316 L62 0 Z" fill={WOOD} {...o} strokeWidth={4} />
      <path d="M44 -300 C50 -330 72 -332 70 -306" fill={WOOD_L} {...o} strokeWidth={3} />
      <rect x={-80} y={-130} width={140} height={18} fill={WOOD} {...o} strokeWidth={3.5} />
      <rect x={-78} y={-150} width={130} height={22} rx={8} fill={VELVET} {...o} strokeWidth={3} />
      <rect x={-78} y={-112} width={18} height={112} fill={WOOD} {...o} strokeWidth={3} />
      <rect x={-70} y={-60} width={110} height={12} fill={WOOD_D} {...o} strokeWidth={2.5} />
      <rect x={44} y={-290} width={14} height={140} fill={VELVET} {...o} strokeWidth={2.5} />
    </g>
  );
}

/** the Archduke's chair at the head of the table, seen from the front (0.8 m wide, seat 0.5 m, back 1.65 m): carved
 *  crest with the Austrian shield, red velvet back, arms */
export function HeadChair() {
  return (
    <g>
      <path d="M-108 -150 L-108 -470 C-108 -500 -60 -540 0 -556 C60 -540 108 -500 108 -470 L108 -150 Z" fill={WOOD} {...o} strokeWidth={5} />
      <path d="M-84 -160 L-84 -400 C-60 -420 60 -420 84 -400 L84 -160 Z" fill={VELVET} {...o} strokeWidth={3.5} />
      {[-40, 0, 40].map((x) => <line key={x} x1={x} y1={-180} x2={x} y2={-390} stroke="#6a141c" strokeWidth={3} />)}
      <path d="M-24 -530 L24 -530 L24 -500 C24 -484 0 -474 0 -474 C0 -474 -24 -484 -24 -500 Z" fill={CRIM} {...o} strokeWidth={3} />
      <rect x={-24} y={-517} width={48} height={12} fill="#ece4d4" />
      {[-1, 1].map((s) => <circle key={s} cx={s * 108} cy={-486} r={18} fill={GOLD} {...o} strokeWidth={3} />)}
      {[-1, 1].map((s) => <rect key={`a${s}`} x={s < 0 ? -126 : 96} y={-200} width={30} height={200} fill={WOOD} {...o} strokeWidth={3.5} />)}
      {[-1, 1].map((s) => <rect key={`r${s}`} x={s < 0 ? -134 : 90} y={-210} width={44} height={20} rx={8} fill={WOOD_L} {...o} strokeWidth={3} />)}
      <rect x={-100} y={-150} width={200} height={24} fill={VELVET} {...o} strokeWidth={3} />
      <rect x={-96} y={-126} width={192} height={30} fill={WOOD} {...o} strokeWidth={3} />
    </g>
  );
}

/** a treasure chest, lid flung open, empty, its padlock broken (270 px/m, 0.8 m wide, foot at 0) */
export function Chest() {
  return (
    <g>
      <path d="M-104 -120 L-92 -250 L92 -250 L104 -120 Z" fill={WOOD_D} {...o} strokeWidth={4} />
      <path d="M-90 -130 L-80 -236 L80 -236 L90 -130 Z" fill="#2a1a10" />
      {[-60, 0, 60].map((x) => <line key={x} x1={x} y1={-132} x2={x * 0.9} y2={-236} stroke="#4a3020" strokeWidth={3} />)}
      {[-1, 1].map((s) => <path key={s} d={`M${s * 100} -124 L${s * 89} -248`} stroke="#3a3a40" strokeWidth={12} />)}
      <rect x={-108} y={-122} width={216} height={122} fill={WOOD} {...o} strokeWidth={4} />
      <rect x={-96} y={-116} width={192} height={20} fill="#1a100a" />
      {[-70, 70].map((x) => <rect key={x} x={x - 9} y={-122} width={18} height={122} fill="#3a3a40" {...o} strokeWidth={2.5} />)}
      <rect x={-108} y={-60} width={216} height={14} fill="#3a3a40" {...o} strokeWidth={2.5} />
      {[-90, -50, 50, 90].map((x) => <circle key={x} cx={x} cy={-53} r={3.5} fill="#8a8a90" />)}
      <rect x={-14} y={-100} width={28} height={34} fill="#3a3a40" {...o} strokeWidth={2.5} />
      <path d="M-6 -66 C-14 -50 -4 -36 8 -40 L14 -30 L22 -54 L10 -58" fill="none" stroke="#5a5a60" strokeWidth={5} />
      <rect x={2} y={-46} width={30} height={30} rx={5} fill="#6a6a70" {...o} strokeWidth={2.5} transform="rotate(24 17 -31)" />
    </g>
  );
}

/** a chair knocked over onto its back (270 px/m, foot at 0) */
export function FallenChair() {
  return (
    <g transform="translate(0 -40) rotate(84)">
      <SideChair side="r" />
    </g>
  );
}

/** the fire in the hearth (billboard, 1.5 m x 0.9 m, foot at 0): logs on iron firedogs, layered flames (the film
 *  flickers it by scaling its height) */
export function Fire() {
  const flames = [[-150, 0.6], [-80, 0.9], [0, 1], [80, 0.85], [150, 0.55]] as const;
  return (
    <g>
      {flames.map(([x, k]) => <path key={x} d={`M${x - 70} -40 C${x - 80} ${-110 * k} ${x - 20} ${-160 * k} ${x} ${-240 * k} C${x + 10} ${-180 * k} ${x + 60} ${-140 * k} ${x + 70} -40 Z`} fill="#e8601c" {...o} strokeWidth={3} />)}
      {flames.map(([x, k]) => <path key={`m${x}`} d={`M${x - 44} -40 C${x - 50} ${-90 * k} ${x - 10} ${-130 * k} ${x} ${-180 * k} C${x + 8} ${-130 * k} ${x + 40} ${-100 * k} ${x + 44} -40 Z`} fill="#f8a030" />)}
      {flames.map(([x, k]) => <path key={`c${x}`} d={`M${x - 22} -40 C${x - 24} ${-70 * k} ${x - 4} ${-90 * k} ${x} ${-116 * k} C${x + 4} ${-90 * k} ${x + 22} ${-70 * k} ${x + 22} -40 Z`} fill="#fde8a0" />)}
      {[[-130, 40, -8], [0, 30, 6], [110, 44, -4]].map(([x, y, a], i) => <rect key={i} x={x - 110} y={-y - 30} width={220} height={40} rx={20} fill="#5a3420" {...o} strokeWidth={3.5} transform={`rotate(${a} ${x} ${-y})`} />)}
      {[-1, 1].map((s) => <path key={s} d={`M${s * 190} 0 L${s * 190} -70 L${s * 170} -90`} fill="none" stroke="#1e1a18" strokeWidth={12} />)}
      <rect x={-220} y={-12} width={440} height={12} fill="#c84a1a" opacity={0.8} />
    </g>
  );
}

/** a heavy carved stone pillar framing the near edge of the wide shot (billboard, 0.8 m x 4.4 m, foot at 0) */
export function NearPillar({ side }: { side: 'l' | 'r' }) {
  const H = WALL_H;
  return (
    <g transform={side === 'r' ? 'scale(-1 1)' : undefined}>
      <Ashlar x={-108} y={-H + 220} w={216} h={H - 260} bw={108} bh={70} seed={side === 'l' ? 31 : 33} tones={['#5a5650', '#625e56', '#545048']} />
      <rect x={-108} y={-H + 220} width={216} height={H - 260} fill="none" {...o} strokeWidth={5} />
      <rect x={-130} y={-40} width={260} height={40} fill="#4a4640" {...o} strokeWidth={4} />
      <path d={`M-108 ${-H + 220} L-150 ${-H + 140} L150 ${-H + 140} L108 ${-H + 220} Z`} fill="#6a665e" {...o} strokeWidth={4} />
      {[-70, 0, 70].map((x) => <path key={x} d={`M${x} ${-H + 216} C${x - 30} ${-H + 190} ${x - 24} ${-H + 160} ${x} ${-H + 150} C${x + 24} ${-H + 160} ${x + 30} ${-H + 190} ${x} ${-H + 216} Z`} fill="#4e4a44" stroke={INK} strokeWidth={2.5} />)}
      <rect x={-160} y={-H + 110} width={320} height={32} fill="#6a665e" {...o} strokeWidth={4} />
      <path d={`M160 ${-H + 110} C300 ${-H + 110} 420 ${-H + 60} 480 ${-H}`} fill="none" stroke="#4a4640" strokeWidth={60} />
      <rect x={70} y={-H + 220} width={38} height={H - 260} fill="#ff9a40" opacity={0.12} />
    </g>
  );
}
