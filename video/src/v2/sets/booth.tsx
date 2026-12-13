// 1993, a 24-hour diner at night: the booth where the company starts. Three depth layers (2D vector, outlined):
// WALL (window on a night street, neon, lamps, pictures, menu board), BACK (the red booth behind the three men),
// TABLE (in front of them: mugs, napkin sketch, the $40,000 notepad, condiments).
import React from 'react';
import { INK, o } from '../kit';

const T = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" textAnchor="middle" {...p} />;

/** viewBox 0 0 1200 1500, bottom edge on the floor */
export function BoothWall() {
  const win = { x: 300, y: 250, w: 600, h: 520 };
  const bldg = [[0, 260, 120], [110, 180, 100], [200, 300, 140], [330, 220, 110], [430, 320, 170]] as const;
  return (
    <g>
      {/* mustard upper wall with a thin stripe, wood panelling below */}
      <rect x={0} y={0} width={1200} height={1500} fill="#e9c46a" />
      {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={i * 100} y1={0} x2={i * 100} y2={900} stroke="#dcb459" strokeWidth={6} />)}
      <rect x={0} y={900} width={1200} height={600} fill="#9a5b34" />
      {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={i * 100 + 50} y1={900} x2={i * 100 + 50} y2={1500} stroke="#7f4826" strokeWidth={5} />)}
      <rect x={0} y={880} width={1200} height={26} fill="#c0453b" {...o} />
      {/* the window: night street, lit buildings, a streetlight, rain-free neon */}
      <rect x={win.x - 20} y={win.y - 20} width={win.w + 40} height={win.h + 40} fill="#d8d2c4" {...o} />
      <rect x={win.x} y={win.y} width={win.w} height={win.h} fill="#1f2c56" {...o} />
      <circle cx={win.x + 500} cy={win.y + 80} r={34} fill="#f4eccc" />
      {bldg.map(([bx, bh, bw], i) => (
        <g key={i}>
          <rect x={win.x + bx} y={win.y + win.h - bh} width={bw} height={bh} fill={i % 2 ? '#2c3a68' : '#34447a'} />
          {Array.from({ length: Math.floor(bh / 46) * Math.floor(bw / 34) }).map((_, j) => {
            const cols = Math.floor(bw / 34);
            const lit = (j * 7 + i * 3) % 5 < 2;
            return <rect key={j} x={win.x + bx + 10 + (j % cols) * 34} y={win.y + win.h - bh + 14 + Math.floor(j / cols) * 46} width={16} height={22} fill={lit ? '#ffd76e' : '#24305a'} />;
          })}
        </g>
      ))}
      <line x1={win.x + 70} y1={win.y + win.h} x2={win.x + 70} y2={win.y + 200} stroke="#141a30" strokeWidth={10} />
      <ellipse cx={win.x + 86} cy={win.y + 200} rx={26} ry={10} fill="#ffe6a0" />
      <line x1={win.x + win.w / 2} y1={win.y} x2={win.x + win.w / 2} y2={win.y + win.h} stroke="#d8d2c4" strokeWidth={16} />
      {/* neon OPEN 24 HRS, hung in the window */}
      <rect x={win.x + 340} y={win.y + 150} width={230} height={110} rx={18} fill="#2a1a2a" {...o} />
      <T x={win.x + 455} y={win.y + 205} fontWeight={900} fontSize={50} fill="#ff5a6e">OPEN</T>
      <T x={win.x + 455} y={win.y + 244} fontWeight={900} fontSize={28} fill="#7fe0ff">24 HRS</T>
      {/* framed pictures: a pie, a coffee cup */}
      <g transform="translate(110 330)">
        <rect x={-80} y={-70} width={160} height={140} fill="#fffaf0" stroke="#5a3a24" strokeWidth={14} />
        <path d="M-50 20 L50 20 L40 -20 L-40 -20 Z" fill="#d99a4e" {...o} strokeWidth={4} />
        <path d="M-40 -20 Q0 -44 40 -20" fill="#c0453b" {...o} strokeWidth={4} />
      </g>
      <g transform="translate(1090 330)">
        <rect x={-80} y={-70} width={160} height={140} fill="#fffaf0" stroke="#5a3a24" strokeWidth={14} />
        <path d="M-34 -24 L34 -24 L26 40 L-26 40 Z" fill="#fff" {...o} strokeWidth={4} />
        <path d="M34 -10 Q58 -6 30 24" fill="none" {...o} strokeWidth={5} />
        <path d="M-10 -36 q-10 -16 0 -30 M10 -36 q-10 -16 0 -30" fill="none" stroke="#9a8a7a" strokeWidth={4} />
      </g>
      {/* menu board */}
      <g transform="translate(110 640)">
        <rect x={-90} y={-120} width={180} height={240} rx={6} fill="#2b2b2b" {...o} />
        <T x={0} y={-80} fontWeight={900} fontSize={28} fill="#fff">MENU</T>
        {['PANCAKES  2.49', 'COFFEE  .75', 'PIE  1.25', 'EGGS  1.99'].map((s, i) => <T key={s} x={0} y={-36 + i * 40} fontWeight={700} fontSize={19} fill="#f2e6c8">{s}</T>)}
      </g>
      {/* wall clock at 11:40 p.m. */}
      <g transform="translate(1090 640)">
        <circle r={70} fill="#fffdf6" {...o} strokeWidth={7} />
        <line x1={0} y1={0} x2={-8} y2={-38} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={0} y1={0} x2={-44} y2={-26} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
      {/* pendant lamps above the table */}
      {[380, 600, 820].map((x) => (
        <g key={x}>
          <line x1={x} y1={0} x2={x} y2={150} stroke={INK} strokeWidth={4} />
          <path d={`M${x - 60} 210 L${x - 30} 150 L${x + 30} 150 L${x + 60} 210 Z`} fill="#2f7a5a" {...o} />
          <ellipse cx={x} cy={212} rx={50} ry={10} fill="#fff1b8" />
        </g>
      ))}
    </g>
  );
}

/** viewBox 0 0 1200 560: the red booth back and the seat line, bottom on the floor */
export function BoothBack() {
  return (
    <g>
      <rect x={20} y={60} width={1160} height={440} rx={40} fill="#c43a33" {...o} strokeWidth={6} />
      {Array.from({ length: 11 }).map((_, i) => <line key={i} x1={120 + i * 96} y1={90} x2={120 + i * 96} y2={470} stroke="#a42c27" strokeWidth={8} />)}
      <rect x={20} y={40} width={1160} height={34} rx={14} fill="#d8dde2" {...o} />
      <rect x={0} y={470} width={1200} height={90} fill="#7f2a26" {...o} />
    </g>
  );
}

/** viewBox 0 0 1200 420: the table and everything on it; table top at y 200 (0.73 m up), bottom on the floor */
export function BoothTable() {
  return (
    <g>
      {/* top: cream formica with a chrome edge, seen a little from above */}
      <path d="M60 160 L1140 160 L1180 230 L20 230 Z" fill="#f3ead4" {...o} />
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={120 + i * 90} cy={190 + (i % 2) * 14} r={4} fill="#d9cca8" />)}
      <rect x={20} y={230} width={1160} height={28} fill="#c9d0d6" {...o} />
      <rect x={560} y={258} width={80} height={162} fill="#8b939a" {...o} />
      {/* the napkin with a chip sketch, the notepad with the money */}
      <g transform="translate(420 205) scale(0.55) translate(-420 -205)">
      <g transform="rotate(-6 420 186)">
        <rect x={350} y={160} width={150} height={60} fill="#ffffff" {...o} strokeWidth={4} />
        <rect x={392} y={168} width={40} height={40} fill="none" stroke="#2a5ad6" strokeWidth={4} />
        <path d="M384 176 h8 M384 188 h8 M384 200 h8 M432 176 h8 M432 188 h8 M432 200 h8" stroke="#2a5ad6" strokeWidth={3} />
        <text x={470} y={196} fontFamily="Georgia, serif" fontStyle="italic" fontSize={20} fill="#2a5ad6">3D?</text>
      </g>
      </g>
      <g transform="translate(700 205) scale(0.55) translate(-700 -205)">
      <g transform="rotate(4 700 180)">
        <rect x={640} y={150} width={130} height={70} fill="#fff8b0" {...o} strokeWidth={4} />
        <text x={705} y={194} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={24} fill="#c0453b">$40,000</text>
      </g>
      </g>
      {/* mugs with steam */}
      {[230, 560, 960].map((x) => (
        <g key={x} transform={`translate(${x} 184) scale(0.6) translate(${-x} -184)`}>
          <path d={`M${x - 30} 112 L${x + 30} 112 L${x + 26} 184 L${x - 26} 184 Z`} fill="#ffffff" {...o} strokeWidth={4} />
          <path d={`M${x + 30} 126 Q${x + 56} 132 ${x + 28} 166`} fill="none" {...o} strokeWidth={5} />
          <ellipse cx={x} cy={114} rx={28} ry={6} fill="#5a3218" />
          <path d={`M${x - 10} 96 q-12 -22 0 -42 M${x + 10} 96 q-12 -22 0 -42`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
      {/* napkin dispenser, ketchup, mustard, sugar */}
      <g transform="translate(855 184) scale(0.6) translate(-855 -184)">
      <rect x={820} y={110} width={70} height={74} rx={6} fill="#c9d0d6" {...o} strokeWidth={4} />
      <rect x={830} y={100} width={50} height={18} fill="#fff" {...o} strokeWidth={3} />
      </g>
      <g transform="translate(1087 184) scale(0.6) translate(-1087 -184)">
      <path d="M1050 184 L1050 100 Q1050 84 1062 80 L1062 64 L1072 64 L1072 80 Q1084 84 1084 100 L1084 184 Z" fill="#d9473b" {...o} strokeWidth={4} />
      <path d="M1094 184 L1094 104 Q1094 90 1104 86 L1104 70 L1114 70 L1114 86 Q1124 90 1124 104 L1124 184 Z" fill="#f0c830" {...o} strokeWidth={4} />
      </g>
      <g transform="translate(130 184) scale(0.6) translate(-130 -184)">
      <path d="M100 184 L104 120 L156 120 L160 184 Z" fill="#e8f0f2" opacity={0.9} {...o} strokeWidth={4} />
      <rect x={98} y={104} width={64} height={18} rx={4} fill="#c9d0d6" {...o} strokeWidth={3} /></g>
      
    </g>
  );
}

/** viewBox 0 0 1200 160: the booth seat's front face, in front of the men's legs */
export function BoothSeat() {
  return <rect x={0} y={4} width={1200} height={156} fill="#8f2e2a" {...o} />;
}
