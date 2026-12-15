// Rocket factory, 2008: a bright hangar hall. Built on the anchor tracks like tainan.tsx: FAR card (back wall, roof
// trusses, mezzanine offices, lamps, flag: blurred by depth), MAIN card (floor + a first stage lying on cradles),
// FRONT card (barrier, tool cart, hose: close to the lens). No logos or company marks: the title pill names the place.
import React from 'react';
import { ANCHORS as A, At, row, Contact, TitlePill } from '../anchors';
import { INK, o } from '../kit';

const WALL = '#e8ebee', WALL_S = '#d9dde1', STEEL = '#8d97a0', STEEL_D = '#6c757e', YEL = '#f2c230', YEL_S = '#cf9f1c';

// ---- far card pieces ----------------------------------------------------------------------------------
/** roof truss: two chords and a zigzag web, across the whole card */
function Truss({ y }: { y: number }) {
  const zig = row(25, 0, A.W).map((x, i) => `${i ? 'L' : 'M'}${x} ${i % 2 ? y + 70 : y}`).join(' ');
  return (
    <g>
      <path d={zig} fill="none" stroke={STEEL} strokeWidth={7} />
      <rect x={-10} y={y - 8} width={A.W + 20} height={14} fill={STEEL} stroke={INK} strokeWidth={3} />
      <rect x={-10} y={y + 64} width={A.W + 20} height={14} fill={STEEL_D} stroke={INK} strokeWidth={3} />
    </g>
  );
}
/** top-centre: a high-bay lamp hanging from the truss */
function Lamp() {
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={70} stroke={INK} strokeWidth={3} />
      <path d="M-34 104 L-14 70 L14 70 L34 104 Z" fill="#b9c2c9" {...o} strokeWidth={3} />
      <ellipse cx={0} cy={104} rx={30} ry={7} fill="#fff8d6" stroke={INK} strokeWidth={3} />
    </g>
  );
}
/** top-centre: a big hanging flag, simplified (13 stripes, a canton with star rows) */
function Flag({ w = 520, h = 290 }: { w?: number; h?: number }) {
  const sh = h / 13, cw = w * 0.4, ch = sh * 7;
  return (
    <g transform={`translate(${-w / 2} 0)`}>
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={0} y={i * sh} width={w} height={sh + 0.5} fill={i % 2 ? '#f6f4ef' : '#c8363a'} />)}
      <rect width={cw} height={ch} fill="#2c3f74" />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => <circle key={`${r}${c}`} cx={20 + c * (cw - 40) / 5} cy={16 + r * (ch - 32) / 4} r={4} fill="#f6f4ef" />))}
      {/* folds: soft vertical shade bands so it hangs, not floats */}
      {[0.22, 0.5, 0.78].map((f, i) => <rect key={i} x={w * f} y={0} width={w * 0.06} height={h} fill="#000" opacity={0.07} />)}
      <rect width={w} height={h} fill="none" {...o} strokeWidth={4} />
    </g>
  );
}

export function FactoryFar() {
  return (
    <g>
      <rect width={A.W} height={A.H} fill={WALL} />
      {/* wall panels with seams and a darker skirting */}
      {row(17, 0, A.W).map((x, i) => <line key={i} x1={x} y1={120} x2={x} y2={A.HORIZON_Y} stroke={WALL_S} strokeWidth={4} />)}
      <rect x={0} y={A.HORIZON_Y - 70} width={A.W} height={70} fill={WALL_S} />
      {/* mezzanine: offices with glass, a rail and posts */}
      <rect x={0} y={300} width={760} height={190} fill="#dfe3e7" stroke={INK} strokeWidth={4} />
      {row(5, 80, 680).map((x, i) => (
        <g key={i}>
          <rect x={x - 58} y={325} width={116} height={110} fill="#9cc4dc" stroke={INK} strokeWidth={4} />
          <path d={`M${x - 40} 335 L${x - 10} 335 L${x - 46} 425 Z`} fill="#c7e0ee" />
        </g>
      ))}
      <rect x={0} y={480} width={780} height={20} fill={STEEL_D} stroke={INK} strokeWidth={3} />
      {row(9, 10, 770).map((x, i) => <line key={i} x1={x} y1={450} x2={x} y2={480} stroke={INK} strokeWidth={3} />)}
      <line x1={0} y1={450} x2={780} y2={450} stroke={INK} strokeWidth={4} />
      {row(4, 60, 720).map((x, i) => <rect key={i} x={x - 9} y={500} width={18} height={A.HORIZON_Y - 500} fill={STEEL} stroke={INK} strokeWidth={3} />)}
      <Truss y={30} />
      {row(7, 140, 1780).map((x, i) => <At key={i} x={x} y={100}><Lamp /></At>)}
      <At x={1430} y={A.WALL_HANG_Y - 50}><Flag w={420} h={230} /></At>
      <rect x={0} y={A.HORIZON_Y} width={A.W} height={A.H - A.HORIZON_Y} fill="#cfd4d8" />
    </g>
  );
}

// ---- main card pieces ---------------------------------------------------------------------------------
/** bottom-centre: a yellow steel cradle with a curved saddle, wheels and bolts */
function Cradle({ top }: { top: number }) {
  return (
    <g>
      <path d={`M-120 0 L-90 ${-top + 40} L90 ${-top + 40} L120 0 Z`} fill={YEL} {...o} />
      <path d={`M60 ${-top + 40} L90 ${-top + 40} L120 0 L86 0 Z`} fill={YEL_S} />
      <path d={`M-150 ${-top + 40} Q0 ${-top + 100} 150 ${-top + 40} L150 ${-top + 20} Q0 ${-top + 78} -150 ${-top + 20} Z`} fill="#3a3432" {...o} strokeWidth={4} />
      <path d={`M-150 ${-top + 40} L150 ${-top + 40}`} stroke={INK} strokeWidth={0} />
      {[-60, 0, 60].map((x, i) => <circle key={i} cx={x} cy={-top + 70} r={5} fill={INK} />)}
      <rect x={-70} y={-62} width={140} height={22} fill={YEL_S} stroke={INK} strokeWidth={3} />
      {[-80, 80].map((x, i) => <g key={i}><circle cx={x} cy={-14} r={16} fill="#2f2b29" stroke={INK} strokeWidth={3} /><circle cx={x} cy={-14} r={6} fill="#9aa3ab" /></g>)}
    </g>
  );
}
/** a first stage lying on its side: white body (three tones for the curve), panel seams with rivets, a black band,
 * the engine end with bells and plumbing at the left. Drawn in card px: it runs off the right edge on purpose. */
function Stage() {
  const T = 380, B = 640, X0 = 300, X1 = A.W + 40, D = B - T;
  return (
    <g>
      {/* engine end: thrust structure, three visible bells, a pipe */}
      <rect x={X0 - 70} y={T + 40} width={80} height={D - 80} fill="#5d646b" {...o} />
      {[T + D * 0.27, B - D * 0.27].map((y, i) => (
        <g key={i}>
          <path d={`M${X0 - 70} ${y - 26} L${X0 - 175} ${y - 52} Q${X0 - 190} ${y} ${X0 - 175} ${y + 52} L${X0 - 70} ${y + 26} Z`} fill="#8a6a4e" {...o} strokeWidth={4} />
          <path d={`M${X0 - 168} ${y - 42} Q${X0 - 178} ${y} ${X0 - 168} ${y + 42}`} fill="none" stroke="#c49a6e" strokeWidth={6} />
          <path d={`M${X0 - 100} ${y - 22} L${X0 - 100} ${y + 22}`} stroke="#3a3432" strokeWidth={4} />
        </g>
      ))}
      <path d={`M${X0 - 60} ${T + 60} C${X0 - 20} ${T + 120} ${X0 - 50} ${B - 120} ${X0 - 12} ${B - 60}`} fill="none" stroke="#c9d0d6" strokeWidth={9} />
      {/* body: base, shade band underneath, highlight on top */}
      <rect x={X0} y={T} width={X1 - X0} height={D} fill="#f7f8f9" {...o} />
      <rect x={X0 + 3} y={B - D * 0.28} width={X1 - X0} height={D * 0.28 - 3} fill="#d3d9de" />
      <rect x={X0 + 3} y={B - D * 0.1} width={X1 - X0} height={D * 0.1 - 3} fill="#b8c0c6" />
      <rect x={X0 + 30} y={T + D * 0.12} width={X1 - X0} height={14} rx={7} fill="#ffffff" />
      {/* panel seams with rivet rows */}
      {row(7, X0 + 230, X1 - 60).map((x, i) => (
        <g key={i}>
          <line x1={x} y1={T} x2={x} y2={B} stroke="#b9c0c6" strokeWidth={4} />
          {row(9, T + 20, B - 20).map((y, j) => <circle key={j} cx={x + 10} cy={y} r={3} fill="#a3abb2" />)}
        </g>
      ))}
      {/* the black band between stages, with its own shade */}
      <rect x={1460} y={T} width={150} height={D} fill="#26262a" {...o} />
      <rect x={1463} y={B - D * 0.28} width={144} height={D * 0.28 - 3} fill="#18181b" />
      <rect x={1470} y={T + D * 0.12} width={130} height={10} rx={5} fill="#4a4a52" />
      {/* a small painted flag and a stencil serial (made up) */}
      <g transform={`translate(${X0 + 420} ${T + 40}) scale(0.22)`}><Flag /></g>
      <text x={X0 + 480} y={T + 150} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#3a3a42" textAnchor="middle" letterSpacing={4}>S1-004</text>
      {/* cable tray running along the side */}
      <rect x={X0 + 40} y={B - 46} width={X1 - X0} height={14} fill="#9aa3ab" stroke={INK} strokeWidth={3} />
    </g>
  );
}

/** bottom-centre: three gas cylinders chained to a small rack */
function Cylinders() {
  return (
    <g>
      {[-44, 0, 44].map((x, i) => (
        <g key={i}>
          <rect x={x - 20} y={-170} width={40} height={170} rx={18} fill={['#3d7a4a', '#5a6a7a', '#3d7a4a'][i]} {...o} strokeWidth={4} />
          <rect x={x + 6} y={-160} width={7} height={140} rx={3} fill="#ffffff" opacity={0.35} />
          <rect x={x - 8} y={-190} width={16} height={22} fill="#c9d0d6" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <path d="M-70 -110 Q0 -96 70 -110" fill="none" stroke="#c9d0d6" strokeWidth={5} strokeDasharray="10 6" />
    </g>
  );
}
/** bottom-centre: two stacked shipping crates with planks, corner braces and a stencil */
function Crates() {
  const Crate = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
    <g>
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#c8955a" {...o} strokeWidth={4} />
      {[1, 2].map((i) => <line key={i} x1={x - w / 2} y1={y - h + (h * i) / 3} x2={x + w / 2} y2={y - h + (h * i) / 3} stroke="#a2723e" strokeWidth={4} />)}
      <path d={`M${x - w / 2 + 8} ${y - 8} L${x + w / 2 - 8} ${y - h + 8}`} stroke="#a2723e" strokeWidth={10} />
      <rect x={x + w / 2 - 22} y={y - h} width={22} height={h} fill="#a2723e" />
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="none" {...o} strokeWidth={4} />
      <text x={x - 10} y={y - h / 2 + 10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#5a3a1e" opacity={0.8}>FRAGILE</text>
    </g>
  );
  return <g><Crate x={0} y={0} w={240} h={150} /><Crate x={-20} y={-150} w={170} h={110} /></g>;
}

export function FactoryMain() {
  return (
    <g>
      {/* epoxy floor: base, a lighter wet-look reflection band, yellow safety lines, hatching in the walkway */}
      <rect x={0} y={A.HORIZON_Y} width={A.W} height={A.H - A.HORIZON_Y} fill="#c9ced2" />
      <rect x={0} y={A.HORIZON_Y + 50} width={A.W} height={40} fill="#d6dade" />
      <rect x={0} y={A.HORIZON_Y + 6} width={A.W} height={10} fill={YEL} />
      <rect x={0} y={A.FLOOR_Y + 60} width={A.W} height={10} fill={YEL} />
      {row(10, 1580, 1900).map((x, i) => <path key={i} d={`M${x} ${A.FLOOR_Y + 80} l40 0 l-30 60 l-40 0 Z`} fill={YEL} opacity={0.85} />)}
      <line x1={0} y1={A.HORIZON_Y} x2={A.W} y2={A.HORIZON_Y} stroke={INK} strokeWidth={4} />
      {[560, 1060, 1760].map((x, i) => <At key={i} x={x} y={A.HORIZON_Y + 30}><Contact w={300} /><Cradle top={A.HORIZON_Y + 30 - 640 + 40} /></At>)}
      <Stage />
      <At x={760} y={A.HORIZON_Y + 40}><Contact w={150} /><Cylinders /></At>
      <At x={1640} y={A.HORIZON_Y + 50}><Contact w={260} /><Crates /></At>
      <TitlePill text="ROCKET FACTORY, 2008" />
    </g>
  );
}

// ---- front card pieces --------------------------------------------------------------------------------
/** bottom-centre: a rolling tool cart: two trays, a red toolbox, wrenches, casters */
function ToolCart() {
  return (
    <g>
      <rect x={-120} y={-250} width={240} height={22} fill="#3a6aa8" {...o} strokeWidth={4} />
      <rect x={-120} y={-120} width={240} height={22} fill="#3a6aa8" {...o} strokeWidth={4} />
      <rect x={-112} y={-228} width={16} height={196} fill="#2c5590" {...o} strokeWidth={3} />
      <rect x={96} y={-228} width={16} height={196} fill="#2c5590" {...o} strokeWidth={3} />
      <rect x={-90} y={-320} width={150} height={70} rx={6} fill="#d23a30" {...o} strokeWidth={4} />
      <rect x={-90} y={-320} width={150} height={16} fill="#a82a22" stroke={INK} strokeWidth={3} />
      <rect x={-30} y={-344} width={30} height={24} rx={6} fill="none" stroke={INK} strokeWidth={6} />
      {[-60, -10, 40].map((x, i) => <line key={i} x1={x} y1={-300} x2={x + 6} y2={-258} stroke="#e6ecef" strokeWidth={3} />)}
      {[-100, 100].map((x, i) => <g key={i}><circle cx={x} cy={-16} r={16} fill="#2f2b29" stroke={INK} strokeWidth={3} /><circle cx={x} cy={-16} r={5} fill="#9aa3ab" /></g>)}
    </g>
  );
}
/** bottom-centre: a yellow-black safety barrier on two feet */
function Barrier() {
  return (
    <g>
      {[-150, 150].map((x, i) => <g key={i}><rect x={x - 8} y={-150} width={16} height={150} fill="#d8d4c8" {...o} strokeWidth={3} /><rect x={x - 34} y={-12} width={68} height={12} fill="#3a3432" stroke={INK} strokeWidth={3} /></g>)}
      <rect x={-180} y={-160} width={360} height={46} fill={YEL} {...o} strokeWidth={4} />
      {row(6, -150, 130).map((x, i) => <path key={i} d={`M${x} -116 l24 0 l26 -42 l-24 0 Z`} fill="#26262a" />)}
      <rect x={-180} y={-160} width={360} height={46} fill="none" {...o} strokeWidth={4} />
    </g>
  );
}

export function FactoryFront() {
  return (
    <g>
      <At x={210} y={A.H - 20}><Contact w={420} /><Barrier /></At>
      <At x={1720} y={A.H - 10}><Contact w={300} /><ToolCart /></At>
      {/* a coiled air hose on the floor */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={1400} cy={A.H - 30 - i * 6} rx={90 - i * 14} ry={22 - i * 3} fill="none" stroke="#e0552e" strokeWidth={9} />)}
    </g>
  );
}
