// A teen's room at night, two brothers on the couch: the "two-shot on a sofa" set. FAR = the night street through
// the blind; MAIN = plank wall, string lights, a poster wall, shelves, TV (the wall plane); world props at true
// depths: the couch back behind them, the seat front over their legs, the coffee table blurred in front.
// Every poster, title and pennant here is original. Built from lib/room.tsx, 4-pass detail.
import React from 'react';
import { ANCHORS as A, At, row } from '../anchors';
import { INK, o } from '../kit';
import { Tod, Sky, Skyline, Wall, Floor, WindowFrame, Bookcase, Tint, Couch, rnd } from '../lib/room';
import type { SetCards } from './durov';

const Tx = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" fontWeight={900} textAnchor="middle" {...p} />;
const Tape = ({ x, y, r = 0 }: { x: number; y: number; r?: number }) => <rect x={x - 22} y={y - 9} width={44} height={18} fill="#efe4c4" opacity={0.85} transform={`rotate(${r} ${x} ${y})`} />;

/** top-centre: a poster with tape corners, a curled corner and a shade band. The art goes in `children` (0..w, 0..h). */
function Poster({ w, h, bg, rot = 0, children }: { w: number; h: number; bg: string; rot?: number; children: React.ReactNode }) {
  return (
    <g transform={`rotate(${rot})`}>
      <rect x={-w / 2 + 8} y={8} width={w} height={h} fill="#000" opacity={0.25} />
      <g transform={`translate(${-w / 2} 0)`}>
        <rect width={w} height={h} fill={bg} />
        {children}
        <rect width={w} height={h} fill="none" {...o} strokeWidth={4} />
        <rect x={w - 16} width={16} height={h} fill="#000" opacity={0.1} />
        <path d={`M${w} ${h - 30} L${w - 30} ${h} L${w} ${h} Z`} fill="#3a3460" />
        <path d={`M${w} ${h - 30} L${w - 30} ${h} L${w - 26} ${h - 26} Z`} fill="#e8e0cc" {...o} strokeWidth={2} />
      </g>
      <Tape x={-w / 2 + 6} y={6} r={-30} /><Tape x={w / 2 - 6} y={6} r={30} /><Tape x={-w / 2 + 6} y={h - 6} r={30} />
    </g>
  );
}
const Head = ({ w, y, c, t, s = 30, sub }: { w: number; y: number; c: string; t: string; s?: number; sub?: string }) => (
  <g>
    <Tx x={w / 2} y={y} fontSize={s} fill={c} letterSpacing={1}>{t}</Tx>
    {sub && <Tx x={w / 2} y={y + 24} fontSize={13} fontWeight={700} fill={c} opacity={0.75} letterSpacing={2}>{sub}</Tx>}
  </g>
);

/** five original film posters, each a flat shape poster with its own palette */
function PosterWall() {
  const W = 220, H = 300;
  return (
    <g>
      {/* 1. NIGHT SIGNAL: a radio mast under a big moon */}
      <At x={WALL.p1.x + 84} y={WALL.p1.y + 10} s={0.7}><Poster w={W} h={H} bg="#1c2240" rot={-2}>
        <circle cx={150} cy={80} r={48} fill="#f0e6c0" /><circle cx={166} cy={70} r={42} fill="#1c2240" />
        <path d={`M110 210 L80 90 L50 210 M65 150 h30 M72 120 h16`} stroke="#c8c0a8" strokeWidth={5} fill="none" />
        {[0, 1, 2].map((k) => <path key={k} d={`M${80 - 14 - k * 10} ${86 - k * 6} a${16 + k * 10} ${16 + k * 10} 0 0 1 ${28 + k * 20} 0`} fill="none" stroke="#e05050" strokeWidth={3} />)}
        <rect y={210} width={W} height={90} fill="#0e1228" />
        <Head w={W} y={248} c="#e05050" t="NIGHT SIGNAL" s={28} sub="SOMEONE IS LISTENING" />
      </Poster></At>
      {/* 2. LAST TRAM: a tram in silhouette on a red dusk */}
      <At x={WALL.p2.x + 84} y={WALL.p2.y + 10} s={0.7}><Poster w={W} h={H} bg="#e8a060" rot={1.5}>
        <rect width={W} height={120} fill="#d8603a" /><circle cx={110} cy={130} r={56} fill="#f8d890" />
        <rect y={150} width={W} height={60} fill="#3a1e2a" />
        <rect x={34} y={120} width={150} height={66} rx={14} fill="#241420" />
        {row(4, 56, 162).map((x, i) => <rect key={i} x={x - 12} y={132} width={24} height={20} fill="#f8d890" />)}
        <path d="M110 120 L96 96 M110 120 L124 96" stroke="#241420" strokeWidth={4} />
        <line x1={0} y1={94} x2={W} y2={94} stroke="#241420" strokeWidth={3} />
        <Head w={W} y={252} c="#241420" t="LAST TRAM" s={32} sub="IT NEVER STOPS HERE" />
      </Poster></At>
      {/* 3. STATIC: a TV with an eye on the screen */}
      <At x={WALL.p3.x + 84} y={WALL.p3.y + 10} s={0.7}><Poster w={W} h={H} bg="#2a2a34" rot={-1}>
        <rect x={40} y={46} width={140} height={110} rx={14} fill="#c8c0a8" {...o} strokeWidth={4} />
        <rect x={54} y={58} width={112} height={84} rx={10} fill="#8ad0c0" />
        <ellipse cx={110} cy={100} rx={34} ry={18} fill="#f4f2ea" /><circle cx={110} cy={100} r={12} fill="#1a1a20" />
        <path d="M86 46 L66 20 M134 46 L154 20" stroke="#c8c0a8" strokeWidth={4} />
        <Head w={W} y={214} c="#8ad0c0" t="STATIC" s={40} sub="DON'T CHANGE THE CHANNEL" />
      </Poster></At>
      {/* 5. THE TIDE: one big wave */}
      <At x={WALL.p4.x + 84} y={WALL.p4.y + 10} s={0.7}><Poster w={W} h={H} bg="#e8e0cc" rot={-1.5}>
        <path d="M0 200 C40 120 90 80 150 90 C200 100 210 150 180 170 C160 150 140 150 136 170 C180 190 210 200 220 200 L220 300 L0 300 Z" fill="#2a6a8a" />
        <path d="M150 90 C120 100 110 130 136 170" fill="none" stroke="#f4f2ea" strokeWidth={5} />
        <circle cx={60} cy={60} r={26} fill="#d8503a" />
        <Head w={W} y={256} c="#f4f2ea" t="THE TIDE" s={34} sub="COMING IN TONIGHT" />
      </Poster></At>
    </g>
  );
}

/** string lights hung in two swoops across the top: flat coloured bulbs with a cap and a dot of shine (no glow) */
function StringLights() {
  const cols = ['#e8b040', '#d8503a', '#7ab060', '#5a8ad8', '#c86ab0', '#e8d070'];
  const swoop = (x0: number, x1: number, sag: number, k0: number) => {
    const pts = row(14, 0, 1).map((u) => [x0 + (x1 - x0) * u, 26 + sag * 4 * u * (1 - u)]);
    return (
      <g key={x0}>
        <path d={`M${x0} 26 Q${(x0 + x1) / 2} ${26 + sag * 2} ${x1} 26`} fill="none" stroke="#1a1a22" strokeWidth={3} />
        {pts.slice(1, -1).map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y + 4})`}>
            <rect x={-5} y={-4} width={10} height={10} fill="#2a2a30" />
            <ellipse cx={0} cy={16} rx={10} ry={14} fill={cols[(i + k0) % cols.length]} stroke={INK} strokeWidth={2.5} />
            <ellipse cx={-3} cy={11} rx={3} ry={5} fill="#ffffff" opacity={0.7} />
          </g>
        ))}
      </g>
    );
  };
  return <g transform={`translate(0 ${LIGHTS_Y})`}>{swoop(LIGHTS_X0, 1030, 30, 0)}{swoop(1030, LIGHTS_X1, 30, 3)}</g>;
}

/** bottom-centre on the floor: a small CRT TV on a low cabinet, a console and its cable */
function TvStand() {
  return (
    <g>
      <rect x={-150} y={-190} width={300} height={190} fill="#4a3424" {...o} />
      <rect x={-136} y={-176} width={130} height={150} fill="#3a2818" {...o} strokeWidth={3} />
      <rect x={6} y={-176} width={130} height={150} fill="#3a2818" {...o} strokeWidth={3} />
      <circle cx={-18} cy={-100} r={5} fill="#c8a060" /><circle cx={18} cy={-100} r={5} fill="#c8a060" />
      <rect x={-150} y={-190} width={300} height={10} fill="#fff" opacity={0.15} />
      {/* the TV */}
      <rect x={-130} y={-400} width={250} height={210} rx={16} fill="#5a5a62" {...o} />
      <rect x={-112} y={-382} width={170} height={150} rx={18} fill="#1e2a30" stroke={INK} strokeWidth={4} />
      <path d="M-100 -370 q30 -6 60 0" stroke="#ffffff" strokeWidth={4} opacity={0.2} fill="none" />
      <circle cx={92} cy={-350} r={12} fill="#3a3a42" {...o} strokeWidth={3} /><circle cx={92} cy={-310} r={12} fill="#3a3a42" {...o} strokeWidth={3} />
      {row(4, 76, 108).map((x, i) => <rect key={i} x={x - 2} y={-280} width={4} height={30} fill="#2a2a30" />)}
      <path d="M-20 -400 L-60 -470 M20 -400 L50 -476" stroke="#2a2a30" strokeWidth={4} />
      {/* a console on top of the cabinet's left door edge, its pad's cable hanging */}
      <rect x={-60} y={-206} width={120} height={16} rx={4} fill="#c8c4bc" {...o} strokeWidth={3} />
      <path d="M50 -198 C90 -180 100 -120 130 -60 C150 -20 120 0 110 0" fill="none" stroke="#2a2a30" strokeWidth={4} />
    </g>
  );
}

/** top-left: a felt pennant with an original word */
function Pennant() {
  return (
    <g>
      <path d="M0 0 L300 46 L0 92 Z" fill="#b8323a" {...o} />
      <path d="M0 0 L300 46 L0 92 Z" fill="none" stroke="#f0e4c8" strokeWidth={4} transform="translate(10 8) scale(0.92 0.82)" />
      <rect x={-14} y={-4} width={20} height={100} fill="#f0e4c8" {...o} strokeWidth={3} />
      <Tx x={124} y={56} fontSize={26} fill="#f4ecd8" letterSpacing={3}>NORTH BAY</Tx>
    </g>
  );
}
/** bottom-centre on the floor, leaning on the wall: a skateboard with its trucks and a stripe */
function Skateboard() {
  return (
    <g transform="scale(0.8)">
      <rect x={-34} y={-430} width={68} height={420} rx={34} fill="#4f8790" {...o} />
      <rect x={-34} y={-430} width={14} height={420} rx={7} fill="#000" opacity={0.15} />
      <rect x={-8} y={-380} width={16} height={320} fill="#d2b660" />
      <Tx x={0} y={-220} fontSize={30} fill="#1e3a48" transform="rotate(-90 0 -220)">SLIDE</Tx>
      {[-370, -70].map((y) => <g key={y}><rect x={-44} y={y - 6} width={88} height={12} rx={4} fill="#c8c8cc" {...o} strokeWidth={3} /><circle cx={-40} cy={y} r={11} fill="#efe8d8" {...o} strokeWidth={3} /><circle cx={40} cy={y} r={11} fill="#efe8d8" {...o} strokeWidth={3} /></g>)}
    </g>
  );
}
/** bottom-centre: an acoustic guitar leaning on the wall (only its upper body shows over the couch) */
function Guitar() {
  return (
    <g transform="rotate(6) scale(0.85)">
      <rect x={-12} y={-560} width={24} height={300} fill="#5a3a22" {...o} strokeWidth={4} />
      {[-540, -500, -460, -420, -380, -340, -300].map((y) => <line key={y} x1={-12} y1={y} x2={12} y2={y} stroke="#c8c0a8" strokeWidth={2} />)}
      <rect x={-22} y={-620} width={44} height={66} rx={8} fill="#3a2414" {...o} strokeWidth={4} />
      {[-604, -584, -564].map((y) => <g key={y}><circle cx={-30} cy={y} r={5} fill="#c8c0a8" /><circle cx={30} cy={y} r={5} fill="#c8c0a8" /></g>)}
      <path d="M0 -270 C-110 -270 -100 -170 -70 -140 C-130 -100 -120 0 0 0 C120 0 130 -100 70 -140 C100 -170 110 -270 0 -270 Z" fill="#d89a52" {...o} />
      <circle cx={0} cy={-150} r={34} fill="#2a1a10" />
      <path d="M-60 -250 C-80 -200 -80 -160 -60 -140" stroke="#ffffff" strokeWidth={6} opacity={0.25} fill="none" />
    </g>
  );
}
/** top of the bookcase: a cardboard box and a little trophy */
function ShelfTop() {
  return (
    <g>
      <rect x={-150} y={-120} width={170} height={120} fill="#c89a62" {...o} />
      <rect x={-150} y={-120} width={170} height={20} fill="#b0844e" {...o} strokeWidth={3} />
      <rect x={-104} y={-70} width={80} height={24} fill="#f0e8d4" stroke={INK} strokeWidth={2} />
      <Tx x={-64} y={-52} fontSize={14} fill="#3a2a1a">COMICS</Tx>
      <g transform="translate(90 0)">
        <rect x={-30} y={-20} width={60} height={20} fill="#3a2a1e" {...o} strokeWidth={3} />
        <rect x={-8} y={-56} width={16} height={36} fill="#e0b040" {...o} strokeWidth={3} />
        <path d="M-34 -110 h68 c0 40 -14 54 -34 54 c-20 0 -34 -14 -34 -54 Z" fill="#e8c050" {...o} strokeWidth={3} />
        <path d="M-34 -100 c-20 0 -20 24 4 28 M34 -100 c20 0 20 24 -4 28" fill="none" stroke={INK} strokeWidth={3} />
        <rect x={-24} y={-104} width={8} height={38} fill="#fff" opacity={0.4} />
      </g>
    </g>
  );
}

/** Every wall-side item's box (wall-card px, top-left x/y, w, h). Placement reads from here and assertLayout checks it,
 *  so nothing on the wall can cut a poster's title or hide behind another thing. */
const LIGHTS_X0 = 410, LIGHTS_X1 = 1660; // pinned between the window and the pennant
const LIGHTS_Y = 110; // the string lights hang this far down the wall (they must show above heads in a two-shot)
export const WALL = {
  lights: { x: LIGHTS_X0, y: LIGHTS_Y, w: LIGHTS_X1 - LIGHTS_X0, h: 96 },
  window: { x: 20, y: 140, w: 370, h: 360 },
  skate: { x: 411, y: 420, w: 70, h: 350 },
  p1: { x: 540, y: 214, w: 168, h: 231 },
  p2: { x: 770, y: 214, w: 168, h: 231 },
  p3: { x: 1000, y: 214, w: 168, h: 231 },
  p4: { x: 1230, y: 214, w: 168, h: 231 },
  guitar: { x: 1484, y: 240, w: 210, h: 530 },
  pennant: { x: 1676, y: 102, w: 300, h: 100 },
  shelfTop: { x: 1704, y: 212, w: 220, h: 122 },
  bookcase: { x: 1704, y: 334, w: 216, h: 446 },
};
export function wallBoxes() { return Object.entries(WALL).map(([name, b]) => ({ name, ...b })); }

export function DenSet(tod: Tod = 'night'): SetCards {
  const r = rnd(33);
  return {
    far: (
      <g>
        <Sky tod={tod} />
        <Skyline tod={tod} kind="classic" seed={12} />
        <rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#141a34" />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={r() * A.W} y={A.HORIZON_Y + r() * 200} width={6} height={10} fill="#ffd98a" opacity={0.6} />)}
      </g>
    ),
    main: (
      <g>
        {/* dusty navy planks, muted (not saturated blue) */}
        <Wall id="den" kind="planks" c="#454b78" c2="#3b4069" holes={[[40, 150, 330, 330]]} />
        <WindowFrame x={40} y={150} w={330} h={330} cols={2} rows={2} blind={0.62} c="#e8e0d0" />
        <StringLights />
        <PosterWall />
        <At x={WALL.pennant.x + 14} y={WALL.pennant.y + 6}><Pennant /></At>
        <At x={WALL.bookcase.x + WALL.bookcase.w / 2} y={WALL.bookcase.y + WALL.bookcase.h}><Bookcase w={WALL.bookcase.w} h={WALL.bookcase.h} seed={8} c="#5e4432" /></At>
        <At x={WALL.shelfTop.x + 140} y={WALL.shelfTop.y + WALL.shelfTop.h}><ShelfTop /></At>
        <At x={WALL.skate.x + 35} y={WALL.skate.y + WALL.skate.h}><Skateboard /></At>
        <At x={WALL.guitar.x + 105} y={WALL.guitar.y + WALL.guitar.h}><Guitar /></At>
        <Floor kind="planks" c="#5e4434" c2="#4a3426" />
        <At x={200} y={A.HORIZON_Y + 60}><TvStand /></At>
        <Tint tod={tod} />
      </g>
    ),
  };
}

// ---- world props (true size: 270 px = 1 m) ---------------------------------------------------------------
const SQ = ['#d0a050', '#b85a44', '#7a9a64', '#5a7aa8', '#a86a94', '#e8dcc4']; // granny squares, muted
/** bottom-centre, just behind the two of them: the library Couch in warm umber, a dip at each seat (`dips`, px), throw
 *  pillows tucked in the corners, a granny-square blanket thrown over the right arm and down the back cushion */
export function DenCouch({ dips }: { dips: number[] }) {
  return (
    <g>
      <Couch w={600} c="#6e4a3e" dips={dips} />
      <g transform="translate(-196 -150) rotate(-10)"><rect x={-40} y={-78} width={80} height={76} rx={14} fill="#c89a48" {...o} strokeWidth={4} /><rect x={-18} y={-50} width={36} height={16} fill="#eadcc0" stroke={INK} strokeWidth={2} /><rect x={-32} y={-70} width={64} height={6} rx={3} fill="#fff" opacity={0.2} /></g>
      <g transform="translate(198 -150) rotate(9)"><rect x={-40} y={-78} width={80} height={76} rx={14} fill="#4e6a8a" {...o} strokeWidth={4} />{row(5, -14, 14).map((x, i) => <rect key={i} x={x - 2} y={-46} width={4} height={10} fill="#b85a44" />)}<rect x={-32} y={-70} width={64} height={6} rx={3} fill="#fff" opacity={0.2} /></g>
      {/* the blanket: over the arm's roll, down its side, a corner trailing on the back cushion */}
      <g>
        <path d="M206 -196 C236 -202 270 -200 306 -190 L304 -100 L292 -90 L280 -100 L268 -90 L256 -100 L244 -90 L232 -100 L220 -90 L212 -100 C208 -130 198 -160 206 -196 Z" fill="#3a2e3a" stroke={INK} strokeWidth={3} />
        <clipPath id="blk"><path d="M206 -196 C236 -202 270 -200 306 -190 L304 -100 L212 -100 C208 -130 198 -160 206 -196 Z" /></clipPath>
        <g clipPath="url(#blk)">
          {Array.from({ length: 24 }, (_, i) => {
            const x = 200 + (i % 4) * 26, y = -200 + Math.floor(i / 4) * 27;
            return <g key={i}><rect x={x + 1} y={y + 1} width={24} height={25} fill={SQ[(i * 5) % 6]} /><rect x={x + 7} y={y + 7} width={12} height={13} fill={SQ[(i * 5 + 2) % 6]} /><rect x={x + 11} y={y + 11} width={4} height={5} fill="#eadcc0" /></g>;
          })}
          <rect x={200} y={-200} width={110} height={160} fill="#000" opacity={0.12} />
          <path d="M206 -170 C240 -176 280 -174 306 -166" stroke="#000" strokeWidth={10} opacity={0.18} fill="none" />
        </g>
        <path d="M216 -160 C220 -136 222 -120 220 -104" stroke={INK} strokeWidth={2.5} opacity={0.5} fill="none" />
      </g>
    </g>
  );
}
/** bottom-centre, nearest the lens (it goes soft): a low table (1.5 m x 0.42 m) with a pizza box, two cans, a pad, chips */
export function CoffeeTable() {
  const w = 400;
  return (
    <g>
      <rect x={-w / 2} y={-114} width={w} height={18} fill="#8a6a4a" {...o} strokeWidth={4} />
      <rect x={-w / 2} y={-114} width={w} height={5} fill="#fff" opacity={0.22} />
      {[-w / 2 + 12, w / 2 - 26].map((x) => <rect key={x} x={x} y={-96} width={14} height={96} fill="#8a6038" {...o} strokeWidth={3} />)}
      <g transform="translate(-150 -114)">
        <rect x={-60} y={-22} width={120} height={22} fill="#d8b888" stroke={INK} strokeWidth={3} />
        <rect x={-60} y={-22} width={120} height={5} fill="#fff" opacity={0.25} />
        <circle cx={0} cy={-11} r={7} fill="#b8302a" />
      </g>
      {[[10, '#c83a3a'], [44, '#3a7ab8']].map(([x, c]) => (
        <g key={x as number} transform={`translate(${x} -114)`}>
          <rect x={-9} y={-33} width={18} height={33} rx={2} fill={c as string} stroke={INK} strokeWidth={2.5} />
          <rect x={-9} y={-33} width={18} height={4} fill="#c8c8cc" /><rect x={-6} y={-27} width={4} height={24} fill="#fff" opacity={0.3} />
        </g>
      ))}
      <g transform="translate(100 -114)"><path d="M-30 -4 C-34 -20 -18 -20 -8 -16 H8 C18 -20 34 -20 30 -4 C26 2 16 -2 12 -6 H-12 C-16 -2 -26 2 -30 -4 Z" fill="#2a2a30" stroke={INK} strokeWidth={2.5} /><circle cx={16} cy={-12} r={3} fill="#d8503a" /></g>
      <g transform="translate(160 -114) rotate(8)"><path d="M-22 0 L-26 -50 L26 -50 L22 0 Z" fill="#e8c040" stroke={INK} strokeWidth={2.5} /><circle cx={0} cy={-25} r={11} fill="#d8503a" /></g>
    </g>
  );
}
