// The Goldene Schreibstube, Augsburg, c.1510: Jakob Fugger's counting house at night. Dark oak, a floor-to-ceiling
// pigeonhole archive (one bay per trading city), a leaded window with the moon on the left, a carved walnut counting
// table loaded with the business, and a soft near layer (candlestick, inkwell, velvet drapes) framing the edges.
// Dark Renaissance palette: deep shadow, muted gold, amber candle warmth against cold moonlight. No glow: candle
// light is painted as warm wash on the surfaces it touches.
import React from 'react';
import { INK, o } from '../kit';
import { ANCHORS as A, At } from '../anchors';
import { rnd } from '../lib/room';

const OAK = '#4e3220', OAK_D = '#2e1c10', OAK_L = '#74502e', GOLD = '#c9a044', GOLD_D = '#8a6a24', PARCH = '#e6d6ae';
const WAX = '#a01c20', MOON = '#c8d6ec';

// ------------------------------------------------------------------------------------------------ far: the night
/** the sky seen through the window: deep blue night, a full moon, a few stars, Augsburg's roofs and a tower */
export function NightSky() {
  const r = rnd(5);
  return (
    <g>
      <defs><linearGradient id="ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1424" /><stop offset="1" stopColor="#24344e" /></linearGradient></defs>
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#ns)" />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={r() * 900} cy={r() * 600} r={1 + r() * 1.6} fill="#e8eef8" opacity={0.4 + r() * 0.5} />)}
      <circle cx={330} cy={250} r={62} fill="#eef2f8" stroke={INK} strokeWidth={4} />
      <circle cx={312} cy={236} r={12} fill="#d4dbe6" /><circle cx={350} cy={272} r={16} fill="#d4dbe6" /><circle cx={340} cy={226} r={7} fill="#d4dbe6" />
      {/* roofs: steep gables and a church tower, dark against the sky */}
      <path d="M0 620 L60 540 L120 620 L150 600 L200 520 L250 600 L300 560 L300 470 L318 440 L336 470 L336 560 L380 590 L440 510 L500 590 L560 560 L620 600 L700 530 L780 600 L900 590 L900 1080 L0 1080 Z" fill="#141c2a" stroke={INK} strokeWidth={3} />
      {[[80, 590], [220, 570], [460, 570], [710, 580]].map(([x, y], i) => <rect key={i} x={x} y={y} width={10} height={14} fill="#e8b04a" opacity={0.8} />)}
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ main: the wall
const WIN = { x: 100, y: 110, w: 300, h: 470 }; // the window opening
const winPath = (inset = 0) => {
  const { x, y, w, h } = WIN, r = w / 2 - inset;
  return `M${x + inset} ${y + h - inset} L${x + inset} ${y + r + inset} A${r} ${r} 0 0 1 ${x + w - inset} ${y + r + inset} L${x + w - inset} ${y + h - inset} Z`;
};
const BAYS = ['VENETIA', 'ROMA', 'ANTWERPEN', 'LISBOA', 'HUNGARIA'];
const SH = { x0: 560, x1: 1880, top: 130, plaque: 52, rows: 5, cols: 4, cell: 80 }; // the pigeonhole archive

/** one pigeonhole's contents, drawn in a w x h cell from its top-left: scroll ends, sealed tubes, letter bundles, books */
function Cubby({ w, h, seed }: { w: number; h: number; seed: number }) {
  const r = rnd(seed);
  const kind = r();
  const items: React.ReactNode[] = [];
  if (kind < 0.42) {
    // rolled parchments seen end-on, lying in a pyramid pile: a full bottom row, fewer on each row above
    const rr = 10 + r() * 3, per = Math.max(2, Math.floor((w - 12) / (rr * 2 + 1)));
    let row = 0, k = 0;
    for (let n = per; n > 0 && row < 3; n--, row++) {
      const x0 = (w - n * (rr * 2 + 1)) / 2 + rr;
      for (let i = 0; i < n; i++, k++) {
        if (row > 0 && r() < 0.25) continue; // a gap here and there: some taken out
        const cx = x0 + i * (rr * 2 + 1), cy = h - 4 - rr - row * rr * 1.75;
        items.push(<g key={k}><circle cx={cx} cy={cy} r={rr} fill={r() < 0.25 ? '#d8c08a' : PARCH} stroke={INK} strokeWidth={2.5} />
          <path d={`M${cx} ${cy} m-2 0 a2 2 0 1 1 4 0 a4 4 0 1 1 -8 0 a6 6 0 1 1 12 0`} fill="none" stroke="#8a7650" strokeWidth={1.5} /></g>);
      }
    }
  } else if (kind < 0.62) {
    // leather tubes with red wax seals on the caps
    for (let i = 0; i < 3; i++) {
      const cx = 18 + i * 22, cy = h - 16;
      items.push(<g key={i}><circle cx={cx} cy={cy} r={11} fill="#5a3420" stroke={INK} strokeWidth={2.5} /><circle cx={cx} cy={cy} r={6} fill={WAX} stroke={INK} strokeWidth={1.5} /><circle cx={cx - 2} cy={cy - 2} r={1.5} fill="#e06060" /></g>);
    }
  } else if (kind < 0.8) {
    // a stack of folded letters tied with string, one red seal showing
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) items.push(<rect key={i} x={8 + r() * 4} y={h - 8 - (i + 1) * 9} width={w - 20} height={9} fill={i % 2 ? PARCH : '#d8c49a'} stroke={INK} strokeWidth={2} />);
    items.push(<line key="s" x1={w / 2} y1={h - 8 - n * 9} x2={w / 2} y2={h - 8} stroke="#7a5a30" strokeWidth={2.5} />);
    items.push(<circle key="w" cx={w / 2 + 12} cy={h - 14} r={5} fill={WAX} stroke={INK} strokeWidth={1.5} />);
  } else if (kind < 0.93) {
    // small ledgers standing, spines out
    let x = 8;
    while (x < w - 18) {
      const bw = 12 + r() * 8, bh = h * (0.6 + r() * 0.3);
      const c = ['#5a2a1a', '#2a3a2a', '#4a3020', '#6a4a2a'][Math.floor(r() * 4)];
      items.push(<g key={x}><rect x={x} y={h - 4 - bh} width={bw} height={bh} fill={c} stroke={INK} strokeWidth={2} /><line x1={x + 2} y1={h - 4 - bh + 8} x2={x + bw - 2} y2={h - 4 - bh + 8} stroke={GOLD} strokeWidth={1.5} /></g>);
      x += bw + 1;
    }
  }
  // (the rest stay empty: a working archive, not a showroom)
  return <g>{items}</g>;
}

/** the brass plaque above a bay: riveted, the city's name engraved */
function Plaque({ w, name }: { w: number; name: string }) {
  return (
    <g>
      <rect x={-w / 2} y={0} width={w} height={36} rx={4} fill={GOLD} {...o} strokeWidth={3.5} />
      <rect x={-w / 2 + 6} y={5} width={w - 12} height={26} rx={2} fill="none" stroke={GOLD_D} strokeWidth={2} />
      <rect x={-w / 2 + 4} y={3} width={w - 8} height={8} fill="#fff4c8" opacity={0.25} />
      {[-w / 2 + 12, w / 2 - 12].map((x) => <circle key={x} cx={x} cy={18} r={3.5} fill={GOLD_D} stroke={INK} strokeWidth={1.5} />)}
      <text x={0} y={27} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} letterSpacing={3} fill="#3a2a10">{name}</text>
    </g>
  );
}

/** the Fugger lilies carved in a roundel above the archive (gold and blue, as on the family arms) */
function LilyCrest() {
  const lily = (s: number, fill: string) => (
    <g transform={`scale(${s} 1)`}>
      <path d="M0 -44 C10 -30 10 -14 0 0 C-10 -14 -10 -30 0 -44 Z" fill={fill} stroke={INK} strokeWidth={2.5} />
      <path d="M2 -8 C14 -26 30 -26 34 -12 C24 -16 14 -10 6 4 Z" fill={fill} stroke={INK} strokeWidth={2.5} />
      <path d="M-2 -8 C-14 -26 -30 -26 -34 -12 C-24 -16 -14 -10 -6 4 Z" fill={fill} stroke={INK} strokeWidth={2.5} />
      <rect x={-16} y={2} width={32} height={8} fill={fill} stroke={INK} strokeWidth={2.5} />
      <path d="M-6 10 L0 26 L6 10 Z" fill={fill} stroke={INK} strokeWidth={2} />
    </g>
  );
  return (
    <g>
      <circle cx={0} cy={0} r={56} fill={OAK_L} {...o} strokeWidth={4} />
      <path d="M0 -46 A46 46 0 0 0 0 46 Z" fill={GOLD} />
      <path d="M0 -46 A46 46 0 0 1 0 46 Z" fill="#2a4a8a" />
      <circle cx={0} cy={0} r={46} fill="none" stroke={INK} strokeWidth={3} />
      <g transform="translate(-22 6) scale(0.55)">{lily(1, '#2a4a8a')}</g>
      <g transform="translate(22 6) scale(0.55)">{lily(1, GOLD)}</g>
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 52} cy={Math.sin(a) * 52} r={2.5} fill={GOLD_D} />; })}
    </g>
  );
}

/** a pinned trade map on the pilaster: parchment with coasts, cities and red routes from Augsburg */
function TradeMap() {
  return (
    <g>
      <path d="M-60 0 L60 0 L64 200 L-62 204 Z" fill={PARCH} {...o} strokeWidth={3.5} />
      <path d="M-50 30 C-30 20 -10 40 10 30 C30 20 40 60 50 70 L50 120 C30 130 10 110 -10 140 C-30 160 -40 130 -52 150 Z" fill="#cbb98c" stroke="#8a7650" strokeWidth={2} />
      <path d="M-20 160 C0 150 20 170 40 160 L44 196 L-24 196 Z" fill="#9ab0b8" opacity={0.6} />
      {[[0, 70], [-36, 40], [30, 46], [-30, 130], [36, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 3.5 : 5} fill={i ? INK : WAX} />)}
      {[[-36, 40], [30, 46], [-30, 130], [36, 120]].map(([x, y], i) => <path key={i} d={`M0 70 Q${x / 2 + 8} ${(70 + y) / 2 - 10} ${x} ${y}`} fill="none" stroke={WAX} strokeWidth={2} strokeDasharray="5 4" />)}
      <circle cx={0} cy={-2} r={5} fill="#8a8a8a" stroke={INK} strokeWidth={2} />
      <path d="M-60 0 L-40 0 L-60 22 Z" fill="#cdbb90" stroke={INK} strokeWidth={2} />
    </g>
  );
}

/** an hourglass on the sill (bottom-centre origin) */
function Hourglass() {
  return (
    <g>
      <rect x={-24} y={-8} width={48} height={8} fill={OAK_L} {...o} strokeWidth={3} />
      <rect x={-24} y={-84} width={48} height={8} fill={OAK_L} {...o} strokeWidth={3} />
      {[-20, 20].map((x) => <line key={x} x1={x} y1={-76} x2={x} y2={-8} stroke={OAK_D} strokeWidth={4} />)}
      <path d="M-14 -76 C-14 -56 -2 -48 -2 -42 C-2 -36 -14 -28 -14 -8 L14 -8 C14 -28 2 -36 2 -42 C2 -48 14 -56 14 -76 Z" fill="#c8d4dc" opacity={0.55} stroke={INK} strokeWidth={2.5} />
      <path d="M-10 -66 L10 -66 L2 -46 L-2 -46 Z" fill="#d8b060" />
      <path d="M-12 -10 C-8 -22 8 -22 12 -10 Z" fill="#d8b060" />
    </g>
  );
}

/** the room's wall card: beams, oak panelling, the window, the pilaster map, the archive, the floor */
export function SchreibWall() {
  const r = rnd(11);
  const bayW = (SH.x1 - SH.x0) / BAYS.length;
  const cellW = (bayW - 24) / SH.cols;
  const gridTop = SH.top + SH.plaque + 12, gridBot = gridTop + SH.rows * SH.cell;
  return (
    <g>
      <defs>
        <clipPath id="sw-win"><path d={winPath(16)} /></clipPath>
        <linearGradient id="sw-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1a10" /><stop offset="1" stopColor="#3e2818" /></linearGradient>
        <linearGradient id="sw-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0604" stopOpacity="0.62" /><stop offset="0.45" stopColor="#0a0604" stopOpacity="0.18" /><stop offset="0.7" stopColor="#0a0604" stopOpacity="0" /><stop offset="1" stopColor="#0a0604" stopOpacity="0.35" /></linearGradient>
        <linearGradient id="sw-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a0604" stopOpacity="0.25" /><stop offset="0.3" stopColor="#0a0604" stopOpacity="0" /><stop offset="0.75" stopColor="#0a0604" stopOpacity="0" /><stop offset="1" stopColor="#0a0604" stopOpacity="0.45" /></linearGradient>
        <radialGradient id="sw-warm" cx="0.6" cy="0.9" r="0.7"><stop offset="0" stopColor="#e89a40" stopOpacity="0.22" /><stop offset="1" stopColor="#e89a40" stopOpacity="0" /></radialGradient>
      </defs>
      {/* the wall, with the window cut out so the night shows through */}
      <path d={`M0 0 H${A.W} V${A.HORIZON_Y} H0 Z ${winPath()}`} fillRule="evenodd" fill={OAK} />
      {/* panelling: stiles, rails and raised panels below the archive and round the window */}
      {Array.from({ length: 13 }, (_, i) => 440 + i * 120).filter((x) => x < A.W).map((x) => (
        <g key={x}>
          <rect x={x + 10} y={gridBot + 40} width={100} height={A.HORIZON_Y - gridBot - 70} fill={OAK_L} {...o} strokeWidth={3} />
          <rect x={x + 18} y={gridBot + 48} width={84} height={A.HORIZON_Y - gridBot - 86} fill={OAK} stroke={OAK_D} strokeWidth={3} />
          <line x1={x + 20} y1={gridBot + 50} x2={x + 100} y2={gridBot + 50} stroke="#7a5432" strokeWidth={2} />
        </g>
      ))}
      <rect x={0} y={A.HORIZON_Y - 28} width={A.W} height={28} fill={OAK_D} {...o} strokeWidth={3} />
      {/* the window: a deep stone reveal, the leaded diamond panes, a mullion and transom, a stained roundel at the top */}
      <path d={winPath()} fill="none" stroke="#6e6456" strokeWidth={30} />
      <path d={winPath()} fill="none" {...o} strokeWidth={4} />
      <path d={winPath(16)} fill="none" {...o} strokeWidth={3} />
      <g clipPath="url(#sw-win)">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={MOON} opacity={0.12} />
        {Array.from({ length: 24 }, (_, i) => WIN.x - 300 + i * 36).map((x) => (
          <g key={x}><line x1={x} y1={WIN.y} x2={x + 520} y2={WIN.y + 520} stroke="#2a2a30" strokeWidth={2} /><line x1={x + 520} y1={WIN.y} x2={x} y2={WIN.y + 520} stroke="#2a2a30" strokeWidth={2} /></g>
        ))}
        {/* the stained-glass roundel */}
        <g transform={`translate(${WIN.x + WIN.w / 2} ${WIN.y + 110})`}>
          {Array.from({ length: 8 }, (_, i) => { const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2; return <path key={i} d={`M0 0 L${Math.cos(a0) * 64} ${Math.sin(a0) * 64} A64 64 0 0 1 ${Math.cos(a1) * 64} ${Math.sin(a1) * 64} Z`} fill={['#8a1c24', '#c9a044', '#1e3a7a', '#c9a044'][i % 4]} opacity={0.85} stroke="#1a1a1e" strokeWidth={3} />; })}
          <circle cx={0} cy={0} r={22} fill="#e8d8a0" stroke="#1a1a1e" strokeWidth={3} />
          <circle cx={0} cy={0} r={64} fill="none" stroke="#1a1a1e" strokeWidth={5} />
        </g>
      </g>
      <rect x={WIN.x + WIN.w / 2 - 7} y={WIN.y + 186} width={14} height={WIN.h - 200} fill="#6e6456" {...o} strokeWidth={3} />
      <rect x={WIN.x + 14} y={WIN.y + 300} width={WIN.w - 28} height={12} fill="#6e6456" {...o} strokeWidth={3} />
      {/* the sill: deep stone, an hourglass, a stack of three books, a cold sheen of moon on the stone */}
      <rect x={WIN.x - 24} y={WIN.y + WIN.h} width={WIN.w + 48} height={26} fill="#7a7062" {...o} strokeWidth={4} />
      <rect x={WIN.x - 20} y={WIN.y + WIN.h + 3} width={WIN.w + 40} height={6} fill={MOON} opacity={0.35} />
      <At x={WIN.x + 70} y={WIN.y + WIN.h}><Hourglass /></At>
      {[[0, '#4a2a1a', 120], [16, '#2a3a2a', 108], [32, '#5a3a20', 96]].map(([dy, c, w], i) => (
        <rect key={i} x={WIN.x + 210 - (w as number) / 2} y={WIN.y + WIN.h - 16 - (dy as number)} width={w as number} height={16} fill={c as string} {...o} strokeWidth={2.5} />
      ))}
      {/* the pilaster between the window and the archive, with the pinned trade map */}
      <rect x={440} y={46} width={100} height={A.HORIZON_Y - 74} fill={OAK_L} {...o} strokeWidth={4} />
      <rect x={452} y={60} width={76} height={A.HORIZON_Y - 104} fill={OAK} stroke={OAK_D} strokeWidth={3} />
      <At x={490} y={150} rot={-2}><TradeMap /></At>
      {/* an iron key ring on a peg */}
      <circle cx={490} cy={440} r={6} fill="#3a3a40" {...o} strokeWidth={2.5} />
      <circle cx={490} cy={470} r={22} fill="none" stroke="#4a4a52" strokeWidth={5} />
      {[[-10, 1], [8, -1], [0, 0]].map(([dx, s], i) => <g key={i} transform={`translate(${490 + dx} ${488}) rotate(${s * 14})`}><rect x={-3} y={0} width={6} height={44} fill="#5a5a62" stroke={INK} strokeWidth={2} /><rect x={-3} y={34} width={14} height={6} fill="#5a5a62" stroke={INK} strokeWidth={2} /><circle cx={0} cy={-6} r={8} fill="none" stroke="#5a5a62" strokeWidth={4} /></g>)}
      {/* the archive: a cornice with dentils and the lily crest, five bays of pigeonholes, a plaque on each */}
      <rect x={SH.x0 - 20} y={56} width={SH.x1 - SH.x0 + 40} height={SH.top - 56} fill={OAK_L} {...o} strokeWidth={4} />
      {Array.from({ length: 66 }, (_, i) => SH.x0 - 14 + i * 20).filter((x) => x < SH.x1 + 14).map((x) => <rect key={x} x={x} y={SH.top - 22} width={11} height={14} fill={OAK} stroke={OAK_D} strokeWidth={2} />)}
      <At x={(SH.x0 + SH.x1) / 2} y={60}><g transform="scale(0.62)"><LilyCrest /></g></At>
      {BAYS.map((name, b) => {
        const bx = SH.x0 + b * bayW;
        return (
          <g key={name}>
            <rect x={bx} y={SH.top} width={bayW} height={gridBot - SH.top + 14} fill={OAK_L} {...o} strokeWidth={4} />
            <At x={bx + bayW / 2} y={SH.top + 8}><Plaque w={bayW - 46} name={name} /></At>
            {Array.from({ length: SH.rows * SH.cols }, (_, i) => {
              const cx = bx + 12 + (i % SH.cols) * cellW, cy = gridTop + Math.floor(i / SH.cols) * SH.cell;
              return (
                <g key={i} transform={`translate(${cx} ${cy})`}>
                  <rect x={0} y={0} width={cellW} height={SH.cell} fill="#140c07" stroke={OAK_L} strokeWidth={6} />
                  <rect x={3} y={3} width={cellW - 6} height={10} fill="#000" opacity={0.35} />
                  <Cubby w={cellW} h={SH.cell} seed={b * 100 + i + 7} />
                  <rect x={0} y={0} width={cellW} height={SH.cell} fill="none" stroke={INK} strokeWidth={2} />
                </g>
              );
            })}
          </g>
        );
      })}
      {/* ceiling beams with carved corbels */}
      <rect x={0} y={0} width={A.W} height={46} fill={OAK_D} {...o} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => 40 + i * 240).map((x) => (
        <g key={x}><rect x={x} y={0} width={60} height={60} fill={OAK} {...o} strokeWidth={3.5} /><path d={`M${x} 60 Q${x + 30} 84 ${x + 60} 60 Z`} fill={OAK} {...o} strokeWidth={3} /></g>
      ))}
      {/* the floor: wide dark planks with pegs, a worn path in front of the table */}
      <rect x={0} y={A.HORIZON_Y} width={A.W} height={A.H - A.HORIZON_Y} fill="url(#sw-floor)" />
      {Array.from({ length: 9 }, (_, i) => A.HORIZON_Y + 16 + i * i * 6 + i * 14).map((y) => <line key={y} x1={0} y1={y} x2={A.W} y2={y} stroke="#160d07" strokeWidth={3} />)}
      {Array.from({ length: 40 }, () => [r() * A.W, A.HORIZON_Y + 30 + r() * 300]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="#160d07" />)}
      {/* chiaroscuro: darkness falling from the ceiling and pooling in the corners, so the candle-lit table is the brightest place */}
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#sw-dark)" />
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#sw-side)" />
      {/* candle warmth falling on the wall and floor from the table (painted, no glow) and the moon's cold wash by the window */}
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#sw-warm)" />
      <path d={`M${WIN.x - 40} ${A.HORIZON_Y} L${WIN.x + WIN.w + 40} ${A.HORIZON_Y} L${WIN.x + WIN.w + 200} ${A.H} L${WIN.x - 20} ${A.H} Z`} fill={MOON} opacity={0.07} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ mid: the table
// Props are drawn around their bottom-centre origin, in px at PX_PER_M (270 px = 1 m).
const TABLE_W = 760, TABLE_H = 216; // 2.8 m x 0.8 m
export const TABLE = { w: TABLE_W, h: TABLE_H, top: -TABLE_H };

function CoinStack({ n, seed }: { n: number; seed: number }) {
  const r = rnd(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const dx = (r() - 0.5) * 3; return <g key={i}><ellipse cx={dx} cy={-4 - i * 5} rx={13} ry={4.5} fill={i % 2 ? GOLD : '#d8b050'} stroke={INK} strokeWidth={1.6} /></g>; })}
    <ellipse cx={0} cy={-4 - (n - 1) * 5} rx={8} ry={2.4} fill="#f2d88a" opacity={0.7} /></g>;
}
function Scales() {
  return (
    <g>
      <path d="M-26 0 L26 0 L16 -14 L-16 -14 Z" fill="#a8823a" {...o} strokeWidth={3} />
      <rect x={-4} y={-110} width={8} height={98} fill="#b89040" {...o} strokeWidth={2.5} />
      <g transform="rotate(-4 0 -110)">
        <rect x={-70} y={-114} width={140} height={7} fill="#b89040" {...o} strokeWidth={2.5} />
        {[-64, 64].map((x) => (
          <g key={x}>
            <line x1={x} y1={-110} x2={x - 16} y2={-54} stroke="#6a5a30" strokeWidth={1.8} /><line x1={x} y1={-110} x2={x + 16} y2={-54} stroke="#6a5a30" strokeWidth={1.8} />
            <path d={`M${x - 22} -54 L${x + 22} -54 C${x + 18} -40 ${x - 18} -40 ${x - 22} -54 Z`} fill={GOLD} {...o} strokeWidth={2.5} />
          </g>
        ))}
        <g transform="translate(-64 -54)"><CoinStack n={3} seed={9} /></g>
      </g>
      <path d="M-8 -118 L0 -128 L8 -118 Z" fill={GOLD} stroke={INK} strokeWidth={2} />
    </g>
  );
}
function Strongbox() {
  return (
    <g>
      <rect x={-70} y={-76} width={140} height={76} fill="#2a1a10" {...o} strokeWidth={4} />
      <path d="M-74 -76 C-74 -100 74 -100 74 -76 Z" fill="#34200f" {...o} strokeWidth={4} />
      <path d="M-70 -84 C-40 -96 40 -96 70 -84" fill="none" stroke="#c89050" strokeWidth={2.5} opacity={0.6} />
      {[-70, -26, 26, 66].map((x) => <rect key={x} x={x} y={-96} width={6} height={96} fill="#3a3a42" stroke={INK} strokeWidth={2} />)}
      <rect x={-74} y={-44} width={148} height={7} fill="#3a3a42" stroke={INK} strokeWidth={2} />
      {[-48, 0, 48].map((x) => (
        <g key={x}><rect x={x - 11} y={-70} width={22} height={22} fill="#5a5a62" stroke={INK} strokeWidth={2} /><circle cx={x} cy={-62} r={3.5} fill="#111" /><path d={`M${x - 2} -61 L${x - 3} -53 L${x + 3} -53 L${x + 2} -61 Z`} fill="#111" /></g>
      ))}
      {[-60, 60].map((x) => [-88, -10].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.5} fill="#8a8a92" />))}
    </g>
  );
}
function OpenLedger() {
  const r = rnd(21);
  return (
    <g>
      <path d="M-112 4 L112 4 L106 -4 L-106 -4 Z" fill="#5a2a1a" {...o} strokeWidth={2.5} />
      {/* seen from above at a slant: two pages with Soll and Haben columns of figures */}
      <path d="M-104 -2 L-6 -2 L-12 -30 L-92 -34 Z" fill="#efe4c4" {...o} strokeWidth={2.5} />
      <path d="M104 -2 L6 -2 L12 -30 L92 -34 Z" fill="#efe4c4" {...o} strokeWidth={2.5} />
      {Array.from({ length: 4 }, (_, i) => -27 + i * 6.5).map((y) => (
        <g key={y}>
          <line x1={-92} y1={y} x2={-10} y2={y} stroke="#b8a680" strokeWidth={0.8} />
          <line x1={10} y1={y} x2={92} y2={y} stroke="#b8a680" strokeWidth={0.8} />
          <line x1={-88} y1={y - 2} x2={-60 + r() * 20} y2={y - 2} stroke="#3a2a1a" strokeWidth={1.4} />
          <line x1={-30} y1={y - 2} x2={-14} y2={y - 2} stroke="#3a2a1a" strokeWidth={1.4} />
          <line x1={14} y1={y - 2} x2={40 + r() * 20} y2={y - 2} stroke="#3a2a1a" strokeWidth={1.4} />
          <line x1={70} y1={y - 2} x2={88} y2={y - 2} stroke="#3a2a1a" strokeWidth={1.4} />
        </g>
      ))}
      <line x1={-34} y1={-30} x2={-36} y2={-4} stroke={WAX} strokeWidth={1} /><line x1={66} y1={-30} x2={66} y2={-4} stroke={WAX} strokeWidth={1} />
      <line x1={0} y1={-32} x2={0} y2={-2} stroke={INK} strokeWidth={2.5} />
    </g>
  );
}
const mix2 = (c: string) => (c === '#4a2416' ? '#3a1a10' : c === '#2c3a2a' ? '#1e2a1e' : c === '#5a3a1e' ? '#462c14' : '#2a120e');
function LedgerStack() {
  const books: [number, string, number][] = [[150, '#4a2416', 22], [140, '#2c3a2a', 20], [146, '#5a3a1e', 24], [132, '#3a1a14', 18]];
  let y = 0;
  return (
    <g>
      {books.map(([w, c, h], i) => {
        y -= h;
        return (
          <g key={i} transform={`translate(${(i % 2 ? 6 : -4)} 0)`}>
            <rect x={-w / 2} y={y} width={w} height={h} rx={3} fill={c} {...o} strokeWidth={3} />
            <rect x={-w / 2 + 22} y={y + h * 0.36} width={w - 30} height={h * 0.28} fill="#e8dcb8" />
            {[0.42, 0.52].map((f) => <line key={f} x1={-w / 2 + 24} y1={y + h * f} x2={w / 2 - 10} y2={y + h * f} stroke="#b8a680" strokeWidth={1} />)}
            <rect x={-w / 2} y={y} width={18} height={h} fill={mix2(c)} stroke={INK} strokeWidth={2} />
            <rect x={-w / 2 + 40} y={y + 3} width={30} height={4} fill={GOLD} opacity={0.8} />
            {[0.3, 0.7].map((f) => <line key={f} x1={-w / 2 + 2} y1={y + h * f} x2={-w / 2 + 16} y2={y + h * f} stroke={GOLD} strokeWidth={2} />)}
            <path d={`M${w / 2 - 10} ${y} L${w / 2} ${y} L${w / 2} ${y + 10} Z`} fill={GOLD} stroke={INK} strokeWidth={1.5} />
          </g>
        );
      })}
    </g>
  );
}
/** a counting board: a cloth ruled in lines with brass jetons laid on it (how sums were reckoned) */
function CountingCloth() {
  const r = rnd(31);
  return (
    <g>
      <path d="M-120 0 L120 0 L100 -40 L-100 -40 Z" fill="#2a4a3a" {...o} strokeWidth={2.5} />
      {[-30, -20, -10].map((y) => <line key={y} x1={-100 - (y + 40) * 0.5} y1={y} x2={100 + (y + 40) * 0.5} y2={y} stroke="#c9b890" strokeWidth={1.5} />)}
      <line x1={0} y1={-40} x2={0} y2={0} stroke="#c9b890" strokeWidth={1.5} />
      {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={-90 + r() * 180} cy={-34 + Math.floor(r() * 4) * 10} rx={6} ry={2.5} fill={GOLD} stroke={INK} strokeWidth={1.2} />)}
    </g>
  );
}
function Letter({ rot = 0 }: { rot?: number }) {
  return (
    <g transform={`rotate(${rot})`}>
      <path d="M-36 0 L36 0 L30 -14 L-30 -14 Z" fill={PARCH} stroke={INK} strokeWidth={2} />
      <path d="M-30 -14 L0 -4 L30 -14" fill="none" stroke="#a8946a" strokeWidth={1.5} />
      <circle cx={0} cy={-5} r={5} fill={WAX} stroke={INK} strokeWidth={1.2} />
    </g>
  );
}

/** the massive carved walnut counting table and everything on it (bottom-centre origin, floor at y 0) */
export function CountingTable() {
  const r = rnd(41);
  const W = TABLE_W, H = TABLE_H, top = -H;
  return (
    <g>
      <defs><linearGradient id="ct-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5e3a22" /><stop offset="1" stopColor="#40261a" /></linearGradient></defs>
      {/* a solid cabinet front down to the floor (the counting table is a strong desk: nothing shows under it) */}
      <rect x={-W / 2 + 14} y={top + 60} width={W - 28} height={H - 74} fill="#3a2216" {...o} strokeWidth={4} />
      {Array.from({ length: 4 }, (_, i) => -W / 2 + 70 + i * ((W - 140) / 4)).map((x) => (
        <g key={x}>
          <rect x={x + 10} y={top + 84} width={(W - 140) / 4 - 20} height={H - 120} rx={6} fill="#4a2c1a" stroke={INK} strokeWidth={3} />
          <rect x={x + 22} y={top + 96} width={(W - 140) / 4 - 44} height={H - 144} rx={4} fill="#3a2216" stroke="#24140a" strokeWidth={2.5} />
          <circle cx={x + (W - 140) / 8} cy={top + 96 + (H - 144) / 2} r={7} fill={GOLD_D} stroke={INK} strokeWidth={2} />
        </g>
      ))}
      {[-W / 2 + 40, W / 2 - 40].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={top + 60} width={44} height={H - 74} fill="#4a2c1a" {...o} strokeWidth={3.5} />
          <ellipse cx={x} cy={top + 120} rx={30} ry={36} fill="#5a3620" {...o} strokeWidth={3.5} />
          <ellipse cx={x - 9} cy={top + 110} rx={7} ry={16} fill="#8a5a36" opacity={0.6} />
          <ellipse cx={x} cy={-60} rx={26} ry={22} fill="#5a3620" {...o} strokeWidth={3} />
        </g>
      ))}
      <rect x={-W / 2 + 4} y={-18} width={W - 8} height={18} fill="#2a180e" {...o} strokeWidth={3.5} />
      {/* the apron: carved panels with a lily in each, and a moulding */}
      <rect x={-W / 2 + 8} y={top + 14} width={W - 16} height={56} fill="#4a2c1a" {...o} strokeWidth={4} />
      {Array.from({ length: 5 }, (_, i) => -W / 2 + 40 + i * ((W - 80) / 5)).map((x) => (
        <g key={x}>
          <rect x={x + 8} y={top + 22} width={(W - 80) / 5 - 16} height={40} rx={4} fill="#3a2216" stroke={INK} strokeWidth={2.5} />
          <path d={`M${x + (W - 80) / 10} ${top + 30} c6 8 6 16 0 24 c-6 -8 -6 -16 0 -24 Z`} fill="#6a4228" stroke={INK} strokeWidth={1.5} />
        </g>
      ))}
      {/* the top: a thick slab with its edge, the grain, and candle warmth on the near edge */}
      <rect x={-W / 2 - 10} y={top} width={W + 20} height={18} fill="url(#ct-top)" {...o} strokeWidth={4} />
      <rect x={-W / 2 - 6} y={top + 2} width={W + 12} height={4} fill="#9a6a3e" opacity={0.5} />
      {/* what is on it, back to front, heavy things to the sides so the middle stays clear for the man behind it */}
      <At x={-300} y={top}><Strongbox /></At>
      <At x={-180} y={top}><LedgerStack /></At>
      <At x={300} y={top}><Scales /></At>
      <At x={210} y={top}><CoinStack n={9} seed={1} /></At><At x={234} y={top}><CoinStack n={6} seed={2} /></At><At x={190} y={top}><CoinStack n={12} seed={3} /></At>
      <At x={250} y={top}><CoinStack n={4} seed={4} /></At>
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={120 + r() * 120} cy={top - 2 + r() * 3} rx={10} ry={3.5} fill={GOLD} stroke={INK} strokeWidth={1.4} />)}
      <At x={-40} y={top + 2}><CountingCloth /></At>
      <At x={70} y={top + 1}><OpenLedger /></At>
      <At x={-110} y={top + 1}><Letter rot={-4} /></At><At x={-96} y={top - 4}><Letter rot={3} /></At>
      {/* a coin purse, spilled */}
      <g transform={`translate(150 ${top})`}>
        <path d="M-30 0 C-34 -28 -14 -40 0 -36 C14 -40 30 -26 26 0 Z" fill="#6a3a22" {...o} strokeWidth={3} />
        <path d="M-10 -36 C-6 -44 6 -44 10 -36" fill="none" stroke="#c8a060" strokeWidth={3} />
      </g>
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ near: soft frame
/** the near desk's edge: a long dark walnut ledge across the bottom of frame, for the candle and inkwell (bottom-centre) */
export function ForeLedge({ w = 2400, h = 200 }: { w?: number; h?: number }) {
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#2a180e" {...o} strokeWidth={5} />
      <rect x={-w / 2 - 10} y={-h} width={w + 20} height={20} fill="#4a2c1a" {...o} strokeWidth={5} />
      <rect x={-w / 2} y={-h + 4} width={w} height={4} fill="#9a6a3e" opacity={0.4} />
      {Array.from({ length: 12 }, (_, i) => -w / 2 + 100 + i * 200).map((x) => <rect key={x} x={x} y={-h + 40} width={160} height={h - 60} rx={6} fill="none" stroke="#1a0e08" strokeWidth={4} />)}
    </g>
  );
}
/** a tall brass candlestick with a thick tallow candle, drips and a flat flame (bottom-centre origin) */
export function Candlestick({ h = 120 }: { h?: number }) {
  return (
    <g>
      <ellipse cx={0} cy={-6} rx={46} ry={10} fill="#a8823a" {...o} strokeWidth={4} />
      <path d="M-30 -8 C-24 -30 -10 -40 -8 -70 L-8 -150 C-20 -160 -20 -172 -8 -176 L8 -176 C20 -172 20 -160 8 -150 L8 -70 C10 -40 24 -30 30 -8 Z" fill={GOLD} {...o} strokeWidth={4} />
      <path d="M-4 -150 L-4 -74" stroke="#fff0c0" strokeWidth={4} opacity={0.5} />
      <ellipse cx={0} cy={-178} rx={30} ry={8} fill="#b89040" {...o} strokeWidth={3.5} />
      <rect x={-18} y={-178 - h} width={36} height={h} rx={4} fill="#ece2c8" {...o} strokeWidth={3.5} />
      {[[-12, 30], [6, 54], [14, 20]].map(([x, l], i) => <path key={i} d={`M${x - 4} ${-178 - h + 6} l0 ${l} a4 4 0 0 0 8 0 l0 ${-l}`} fill="#f4ecd4" stroke={INK} strokeWidth={2} />)}
      <path d={`M-18 ${-178 - h + 8} q9 10 18 0 q9 10 18 0`} fill="#f4ecd4" stroke={INK} strokeWidth={2} />
      <line x1={0} y1={-178 - h} x2={0} y2={-188 - h} stroke={INK} strokeWidth={3} />
      <path d={`M0 ${-236 - h} C16 ${-214 - h} 12 ${-190 - h} 0 ${-190 - h} C-12 ${-190 - h} -16 ${-214 - h} 0 ${-236 - h} Z`} fill="#f2b440" stroke={INK} strokeWidth={2.5} />
      <path d={`M0 ${-218 - h} c5 9 4 16 0 19 c-4 -3 -5 -10 0 -19 Z`} fill="#fff2c8" />
    </g>
  );
}
/** a pewter inkwell with a goose quill and a sand shaker (bottom-centre origin) */
export function Inkwell() {
  return (
    <g>
      <path d="M-34 0 L34 0 L28 -40 L-28 -40 Z" fill="#7a7a80" {...o} strokeWidth={3.5} />
      <ellipse cx={0} cy={-40} rx={28} ry={8} fill="#5a5a62" {...o} strokeWidth={3} />
      <ellipse cx={0} cy={-40} rx={12} ry={4} fill="#0a0a10" />
      <rect x={-24} y={-36} width={8} height={30} fill="#c0c0c8" opacity={0.4} />
      <path d="M2 -42 L58 -210 C74 -214 84 -196 76 -184 C60 -150 30 -90 6 -44 Z" fill="#f2ece0" {...o} strokeWidth={3} />
      <path d="M8 -48 L66 -196" stroke="#b8b0a0" strokeWidth={2} />
      {[-180, -160, -140, -120].map((y, i) => <path key={i} d={`M${50 - i * 8} ${y} l14 -4`} stroke="#c8c0b0" strokeWidth={1.5} />)}
      <g transform="translate(64 0)">
        <path d="M-16 0 L16 0 L12 -46 C12 -54 -12 -54 -12 -46 Z" fill="#8a8a90" {...o} strokeWidth={3} />
        {[-6, 0, 6].map((x) => <circle key={x} cx={x} cy={-50} r={1.8} fill={INK} />)}
      </g>
    </g>
  );
}
/** velvet drapes hanging at one edge, gathered with a gold tasselled tie (top-left origin, hang down h) */
export function Drape({ side, h = 1080, c = '#4a1420' }: { side: 'l' | 'r'; h?: number; c?: string }) {
  const s = side === 'l' ? 1 : -1;
  return (
    <g transform={`scale(${s} 1)`}>
      <path d={`M0 0 L220 0 C200 200 150 380 110 520 C150 700 170 880 160 ${h} L0 ${h} Z`} fill={c} {...o} strokeWidth={5} />
      {[40, 90, 140, 180].map((x, i) => <path key={x} d={`M${x} 0 C${x - 10} 200 ${x * 0.5} 380 ${x * 0.4} 520 C${x * 0.6} 700 ${x * 0.7} 880 ${x * 0.7} ${h}`} fill="none" stroke={i % 2 ? '#2a0a10' : '#7a2a38'} strokeWidth={i % 2 ? 10 : 6} opacity={0.7} />)}
      <path d="M60 500 C90 490 130 500 130 520 C130 540 90 550 60 540 Z" fill={GOLD} {...o} strokeWidth={3} />
      <path d="M120 530 L112 620 L140 620 Z" fill="#d8b050" {...o} strokeWidth={3} />
      {[116, 124, 132].map((x) => <line key={x} x1={x} y1={620} x2={x} y2={650} stroke={GOLD} strokeWidth={3} />)}
    </g>
  );
}
