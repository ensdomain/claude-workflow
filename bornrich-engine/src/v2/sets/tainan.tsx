// Tainan, 1963: the Huang family in front of their house. Built ONLY with anchors: tracks first, every prop drawn
// around its own origin (bottom-centre for floor things, top-centre for hung things), rows spread with row(),
// sizes from real metres. Three cards: FAR (sky, far roofs: blurred by depth), MAIN (house, tree, sign), FRONT.
import React from 'react';
import { ANCHORS as A, At, row, m, Contact, TitlePill } from '../anchors';
import { INK, o } from '../kit';

const T = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" textAnchor="middle" {...p} />;

// ---- props, each around its own origin ----------------------------------------------------------------
/** bottom-centre: a two-storey Tainan house, ~7 m wide. Buildings go in at STAGE scale (At s 0.45-0.6), not real
 * scale: the whole house, sky and trees must fit behind people standing on the floor track */
function House() {
  const w = m(7), h = m(4.6);
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#efe3c8" {...o} />
      <path d={`M${-w / 2 - 40} ${-h} L0 ${-h - m(1.6)} L${w / 2 + 40} ${-h} Z`} fill="#b5523a" {...o} />
      {row(9, -w / 2 - 10, w / 2 + 10).map((x, i) => <line key={i} x1={x * 0.98} y1={-h} x2={0} y2={-h - m(1.5)} stroke="#9a4430" strokeWidth={3} />)}
      <rect x={-w / 2} y={-h / 2 - 10} width={w} height={20} fill="#b5523a" {...o} strokeWidth={4} />
      {row(4, -w / 2 + m(1), w / 2 - m(1)).map((x, i) => (
        <g key={i}>
          <rect x={x - m(0.45)} y={-h + m(0.6)} width={m(0.9)} height={m(1.2)} fill="#8fc6d8" {...o} />
          <line x1={x} y1={-h + m(0.6)} x2={x} y2={-h + m(1.8)} stroke={INK} strokeWidth={4} />
          {i !== 1 && i !== 2 && <rect x={x - m(0.45)} y={-m(2.2)} width={m(0.9)} height={m(1.2)} fill="#8fc6d8" {...o} />}
        </g>
      ))}
      {/* the door with red couplets, the shop sign */}
      <rect x={-m(0.6)} y={-m(2.3)} width={m(1.2)} height={m(2.3)} fill="#7a3a26" {...o} />
      <rect x={-m(0.95)} y={-m(2.3)} width={m(0.26)} height={m(1.9)} fill="#d62f2f" {...o} strokeWidth={4} />
      <rect x={m(0.69)} y={-m(2.3)} width={m(0.26)} height={m(1.9)} fill="#d62f2f" {...o} strokeWidth={4} />
      <circle cx={m(0.4)} cy={-m(1.15)} r={7} fill="#e8c34a" />
      {/* lanterns hung on the eave line */}
      {[-m(1.6), m(1.6)].map((x) => (
        <g key={x}>
          <line x1={x} y1={-h / 2 + 10} x2={x} y2={-h / 2 + 40} stroke={INK} strokeWidth={3} />
          <ellipse cx={x} cy={-h / 2 + 70} rx={m(0.16)} ry={m(0.2)} fill="#e8443a" {...o} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
}
/** bottom-centre: a banyan tree ~6 m */
function Tree() {
  return (
    <g>
      <path d={`M-28 0 L-18 ${-m(2.6)} L18 ${-m(2.6)} L28 0 Z`} fill="#6a4630" {...o} />
      {[[-110, -m(3.4), 150], [100, -m(3.5), 140], [0, -m(4.3), 170], [-60, -m(5), 120], [80, -m(4.9), 120]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#4f8f45' : '#5a9e4e'} {...o} />
      ))}
      {row(5, -120, 120).map((x, i) => <line key={i} x1={x} y1={-m(3)} x2={x + 6} y2={-m(1.4) - (i % 2) * 60} stroke="#6a4630" strokeWidth={4} />)}
    </g>
  );
}
/** bottom-centre: a street sign post 2.4 m */
function StreetSign({ text }: { text: string }) {
  return (
    <g>
      <rect x={-7} y={-m(2.4)} width={14} height={m(2.4)} fill="#6f7780" {...o} strokeWidth={4} />
      <rect x={-m(0.7)} y={-m(2.5)} width={m(1.4)} height={m(0.4)} rx={6} fill="#2f7a4a" {...o} />
      <T y={-m(2.5) + m(0.27)} fontWeight={900} fontSize={30} fill="#ffffff">{text}</T>
    </g>
  );
}
/** bottom-centre: a 1960s scooter, 1.8 m long. Detail recipe (every hero prop): base shapes, a shaded side,
 * a highlight strip, trim/chrome, small parts (lights, mirror, plate, bolts), and a contact shadow. */
function Wheel({ x }: { x: number }) {
  const r = m(0.24);
  return (
    <g transform={`translate(${x} ${-r})`}>
      <circle r={r} fill="#2b2421" {...o} />
      <circle r={r * 0.78} fill="#3a3432" />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * r * 0.8} y1={Math.sin(a) * r * 0.8} x2={Math.cos(a) * r * 0.95} y2={Math.sin(a) * r * 0.95} stroke="#4a4442" strokeWidth={4} />; })}
      <circle r={r * 0.55} fill="#c9d0d6" {...o} strokeWidth={4} />
      <circle r={r * 0.55} fill="none" stroke="#eef2f4" strokeWidth={5} strokeDasharray="20 60" />
      {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * r * 0.32} cy={Math.sin(a) * r * 0.32} r={4} fill="#8b939a" />; })}
      <circle r={r * 0.14} fill="#8b939a" {...o} strokeWidth={3} />
    </g>
  );
}
function Scooter() {
  const B = '#6cc4d8', S = '#4fa6bc', H = '#b8eaf4';
  return (
    <g>
      <ellipse cx={0} cy={0} rx={m(1)} ry={m(0.07)} fill="#000" opacity={0.18} />
      {/* rear fairing (the round body over the engine) */}
      <path d={`M${-m(0.95)} ${-m(0.3)} Q${-m(1.02)} ${-m(0.78)} ${-m(0.55)} ${-m(0.82)} L${-m(0.05)} ${-m(0.78)} Q${m(0.05)} ${-m(0.5)} ${-m(0.1)} ${-m(0.3)} Z`} fill={B} {...o} />
      <path d={`M${-m(0.9)} ${-m(0.36)} Q${-m(0.92)} ${-m(0.62)} ${-m(0.7)} ${-m(0.7)} L${-m(0.66)} ${-m(0.36)} Z`} fill={S} />
      <path d={`M${-m(0.8)} ${-m(0.74)} Q${-m(0.5)} ${-m(0.8)} ${-m(0.2)} ${-m(0.74)}`} fill="none" stroke={H} strokeWidth={8} strokeLinecap="round" />
      {/* side vents */}
      {[0, 1, 2].map((i) => <line key={i} x1={-m(0.62) + i * 22} y1={-m(0.48)} x2={-m(0.62) + i * 22 + 30} y2={-m(0.48)} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
      {/* floorboard with rubber strips */}
      <path d={`M${-m(0.15)} ${-m(0.32)} L${m(0.42)} ${-m(0.32)} L${m(0.46)} ${-m(0.4)} L${-m(0.1)} ${-m(0.4)} Z`} fill="#8b939a" {...o} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-m(0.06) + i * 32} y1={-m(0.36)} x2={-m(0.06) + i * 32 + 18} y2={-m(0.36)} stroke="#3a3432" strokeWidth={3} />)}
      {/* leg shield + front mudguard */}
      <path d={`M${m(0.4)} ${-m(0.32)} Q${m(0.55)} ${-m(0.8)} ${m(0.6)} ${-m(1.05)} L${m(0.72)} ${-m(1.05)} Q${m(0.7)} ${-m(0.6)} ${m(0.56)} ${-m(0.32)} Z`} fill={B} {...o} />
      <path d={`M${m(0.62)} ${-m(1.0)} Q${m(0.66)} ${-m(0.7)} ${m(0.6)} ${-m(0.45)}`} fill="none" stroke={H} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${m(0.52)} ${-m(0.32)} Q${m(0.68)} ${-m(0.6)} ${m(0.92)} ${-m(0.38)} L${m(0.9)} ${-m(0.3)} Z`} fill={B} {...o} strokeWidth={4} />
      {/* chrome trim along the body */}
      <path d={`M${-m(0.95)} ${-m(0.33)} L${m(0.4)} ${-m(0.33)}`} stroke="#e6ecef" strokeWidth={6} />
      {/* seat with stitching */}
      <path d={`M${-m(0.82)} ${-m(0.84)} Q${-m(0.8)} ${-m(0.96)} ${-m(0.5)} ${-m(0.96)} L${-m(0.12)} ${-m(0.94)} Q${-m(0.04)} ${-m(0.9)} ${-m(0.1)} ${-m(0.83)} Z`} fill="#5a3a2a" {...o} />
      <path d={`M${-m(0.74)} ${-m(0.9)} L${-m(0.16)} ${-m(0.89)}`} stroke="#8a6a52" strokeWidth={3} strokeDasharray="8 8" />
      {/* steering column, handlebar, headlamp, mirror, horn grille */}
      <path d={`M${m(0.64)} ${-m(1.05)} L${m(0.6)} ${-m(1.28)} L${m(0.74)} ${-m(1.28)} L${m(0.72)} ${-m(1.05)} Z`} fill={B} {...o} strokeWidth={4} />
      <line x1={m(0.45)} y1={-m(1.3)} x2={m(0.88)} y2={-m(1.3)} stroke="#c9d0d6" strokeWidth={10} strokeLinecap="round" />
      <line x1={m(0.45)} y1={-m(1.3)} x2={m(0.38)} y2={-m(1.28)} stroke="#2b2421" strokeWidth={12} strokeLinecap="round" />
      <circle cx={m(0.68)} cy={-m(1.2)} r={m(0.07)} fill="#fff6c8" {...o} strokeWidth={4} />
      <circle cx={m(0.66)} cy={-m(1.22)} r={m(0.025)} fill="#ffffff" />
      <line x1={m(0.82)} y1={-m(1.3)} x2={m(0.86)} y2={-m(1.48)} stroke="#c9d0d6" strokeWidth={4} />
      <ellipse cx={m(0.87)} cy={-m(1.5)} rx={m(0.05)} ry={m(0.035)} fill="#dff2f8" {...o} strokeWidth={3} />
      {[0, 1, 2].map((i) => <line key={i} x1={m(0.6)} y1={-m(0.86) + i * 10} x2={m(0.68)} y2={-m(0.86) + i * 10} stroke="#3a7a8a" strokeWidth={3} />)}
      {/* tail lamp and number plate */}
      <rect x={-m(1.0)} y={-m(0.62)} width={m(0.07)} height={m(0.05)} rx={3} fill="#e8443a" {...o} strokeWidth={3} />
      <rect x={-m(0.98)} y={-m(0.48)} width={m(0.16)} height={m(0.09)} fill="#fffdf6" {...o} strokeWidth={3} />
      <text x={-m(0.9)} y={-m(0.415)} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={13} fill={INK}>台南 63</text>
      <Wheel x={-m(0.62)} />
      <Wheel x={m(0.66)} />
    </g>
  );
}
/** bottom-centre: a potted plant ~0.7 m */
function Pot({ c = '#c8642c' }: { c?: string }) {
  return (
    <g>
      <path d={`M${-m(0.2)} 0 L${-m(0.26)} ${-m(0.36)} L${m(0.26)} ${-m(0.36)} L${m(0.2)} 0 Z`} fill={c} {...o} />
      {[-30, 0, 30].map((x, i) => <ellipse key={i} cx={x} cy={-m(0.55) - (i % 2) * 20} rx={34} ry={48} fill="#4f8f45" {...o} strokeWidth={4} />)}
    </g>
  );
}

// ---- the three cards ----------------------------------------------------------------------------------
export function TainanFar() {
  return (
    <g>
      <rect width={A.W} height={A.H} fill="#bfe0ee" />
      <circle cx={1650} cy={170} r={70} fill="#fff1b8" />
      {row(4, 260, 1660).map((x, i) => <ellipse key={i} cx={x} cy={150 + (i % 2) * 50} rx={130} ry={44} fill="#ffffff" opacity={0.9} />)}
      {/* far roofs, all on the horizon track */}
      {row(9, 60, 1860).map((x, i) => (
        <At key={i} x={x} y={A.HORIZON_Y - 60}>
          <rect x={-100} y={-m(3.2 + (i % 3) * 0.6)} width={200} height={m(3.2 + (i % 3) * 0.6)} fill={['#e7d9c0', '#d9cbb0', '#eadfca'][i % 3]} {...o} strokeWidth={3} />
          <path d={`M-115 ${-m(3.2 + (i % 3) * 0.6)} L0 ${-m(3.9 + (i % 3) * 0.6)} L115 ${-m(3.2 + (i % 3) * 0.6)} Z`} fill="#a84a34" {...o} strokeWidth={3} />
        </At>
      ))}
      <rect x={0} y={A.HORIZON_Y - 60} width={A.W} height={A.H} fill="#cbbd9e" />
    </g>
  );
}
export function TainanMain() {
  return (
    <g>
      {/* the pavement band the family stands on: FLOOR_Y */}
      <rect x={0} y={A.HORIZON_Y} width={A.W} height={A.FLOOR_Y - A.HORIZON_Y + 30} fill="#d8cdb6" />
      {row(13, 0, A.W).map((x, i) => <line key={i} x1={x} y1={A.HORIZON_Y} x2={x} y2={A.FLOOR_Y + 30} stroke="#c7bba2" strokeWidth={3} />)}
      <At x={960} y={A.HORIZON_Y} s={0.52}><House /></At>
      <At x={380} y={A.HORIZON_Y + 20} s={0.62}><Tree /></At>
      <At x={1540} y={A.HORIZON_Y + 20} s={0.62}><Tree /></At>
      {row(4, 760, 1160).map((x, i) => <At key={i} x={x} y={A.HORIZON_Y} s={0.8}><Pot c={i % 2 ? '#c8642c' : '#5a7ab0'} /></At>)}
      <At x={120} y={A.FLOOR_Y}><Contact w={60} /><StreetSign text="TAINAN" /></At>
      <TitlePill text="THE HUANG FAMILY" />
    </g>
  );
}
export function TainanFront() {
  return (
    <g>
      <rect x={0} y={A.FLOOR_Y + 30} width={A.W} height={A.H - A.FLOOR_Y} fill="#6f6a62" />
      {row(8, 80, 1840).map((x, i) => <rect key={i} x={x - 40} y={A.ROAD_Y + 20} width={80} height={12} fill="#e8d27a" />)}
      <At x={1700} y={A.FLOOR_Y + 26} s={0.85}><Contact w={m(1.6)} /><Scooter /></At>
    </g>
  );
}
