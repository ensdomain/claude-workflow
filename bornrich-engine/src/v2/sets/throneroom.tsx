// The Imperial throne room, Spain, 1523: where Charles V reads Jakob Fugger's letter. A Gothic-Renaissance stone hall:
// ribbed vaulting, two tall pointed stained-glass windows with the Spanish sierra beyond, crimson tapestries with the
// Habsburg double-headed eagle, a cloth of estate behind the throne, a checkered marble floor. In front: a three-step
// marble dais with a red runner, a gilded throne, marble columns with ceremonial halberds, dark stone piers at the
// edges. Dark Renaissance palette: deep shadow, muted gold, warm daylight painted on the surfaces it touches (no glow,
// no light shafts: those wait for the user's yes).
import React from 'react';
import { INK, o } from '../kit';
import { ANCHORS as A, At } from '../anchors';
import { rnd } from '../lib/room';

const STONE = '#56493a', STONE_D = '#342a20', STONE_L = '#76664e', GOLD = '#c9a044', GOLD_D = '#8a6a24', GOLD_L = '#e6c66a';
const CRIM = '#7a1420', CRIM_D = '#4e0c14', CRIM_L = '#9a2030', EAGLE = '#1a1416';
const MARBLE = '#d6ccb8', MARBLE_D = '#a89c86';

// ------------------------------------------------------------------------------------------------ far: the sierra
/** the view through the windows: a warm afternoon sky over the Spanish sierra, dry hills, a far castle */
export function SpainSky() {
  return (
    <g>
      <defs><linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a7aa4" /><stop offset="0.7" stopColor="#c8c0a4" /><stop offset="1" stopColor="#e0c890" /></linearGradient></defs>
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#sp-sky)" />
      <path d="M0 520 L120 440 L230 480 L360 380 L470 450 L600 400 L720 470 L860 360 L980 430 L1100 390 L1240 460 L1380 370 L1520 440 L1660 400 L1800 460 L1920 420 L1920 1080 L0 1080 Z" fill="#7a7c98" stroke={INK} strokeWidth={3} />
      <path d="M360 380 L392 404 L410 396 L430 420 M860 360 L894 392 L920 384 M1380 370 L1410 396 L1436 390" fill="none" stroke="#e8e8f0" strokeWidth={6} strokeLinecap="round" />
      <path d="M0 600 L180 540 L340 580 L520 530 L700 590 L880 540 L1060 600 L1240 550 L1420 600 L1600 540 L1780 590 L1920 560 L1920 1080 L0 1080 Z" fill="#a08a64" stroke={INK} strokeWidth={3} />
      {/* a far hill-top castle */}
      <path d="M1040 548 L1040 512 L1052 512 L1052 520 L1064 520 L1064 500 L1078 500 L1078 520 L1092 520 L1092 512 L1104 512 L1104 552 Z" fill="#6e5e48" stroke={INK} strokeWidth={2.5} />
      <path d="M0 660 L260 620 L520 650 L780 610 L1040 660 L1300 620 L1560 660 L1920 630 L1920 1080 L0 1080 Z" fill="#8a7450" stroke={INK} strokeWidth={3} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ heraldry
/** the Habsburg imperial eagle: two crowned heads, wings spread in feathered steps; drawn for us, centred on 0,0 */
export function Eagle({ fill = EAGLE, line = INK, crown = GOLD }: { fill?: string; line?: string; crown?: string }) {
  const half = (
    <g>
      <path d="M16 -36 C60 -80 110 -118 150 -130 L142 -104 L162 -96 L144 -74 L164 -64 L142 -44 L158 -30 L132 -16 L142 0 L110 6 C80 0 50 -6 20 0 Z" fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -40 C10 -70 22 -90 34 -104 C40 -118 56 -122 66 -112 L82 -106 L66 -98 C58 -94 48 -90 44 -80 C38 -64 30 -48 24 -30 Z" fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -42 C22 -40 32 -10 26 20 L42 72 L20 62 L12 86 L0 72 Z" fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round" />
      <path d="M20 18 L42 40 M42 40 L54 36 M42 40 L46 52" stroke={fill === EAGLE ? '#c9a044' : line} strokeWidth={5} strokeLinecap="round" />
      <path d="M44 -122 L46 -138 L54 -128 L60 -142 L66 -128 L74 -138 L74 -120 Z" fill={crown} stroke={line} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={58} cy={-110} r={3} fill={fill === EAGLE ? '#e8d8a0' : line} />
    </g>
  );
  return <g>{half}<g transform="scale(-1 1)">{half}</g></g>;
}

/** a crimson tapestry hung from a gilt rod: diaper pattern, gold border, the eagle on a gold roundel, a fringe */
function Tapestry({ w, h }: { w: number; h: number }) {
  const id = `tp${w}${h}`;
  return (
    <g>
      <defs>
        <pattern id={id} width={36} height={36} patternUnits="userSpaceOnUse">
          <rect width={36} height={36} fill={CRIM} />
          <path d="M18 2 L34 18 L18 34 L2 18 Z" fill="none" stroke={CRIM_D} strokeWidth={3} />
          <circle cx={18} cy={18} r={3} fill={GOLD_D} opacity={0.7} />
        </pattern>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0">
          {[0, 0.18, 0.34, 0.5, 0.66, 0.82, 1].map((s, i) => <stop key={i} offset={s} stopColor="#000" stopOpacity={i % 2 ? 0.28 : 0.02} />)}
        </linearGradient>
      </defs>
      <clipPath id={`${id}c`}><path d={`M${-w / 2} 0 H${w / 2} V${h - 60} L0 ${h} L${-w / 2} ${h - 60} Z`} /></clipPath>
      <g clipPath={`url(#${id}c)`}>
        <rect x={-w / 2} y={0} width={w} height={h} fill={`url(#${id})`} />
        <path d={`M${-w / 2} 0 H${w / 2} V${h - 60} L0 ${h} L${-w / 2} ${h - 60} Z`} fill="none" stroke={GOLD} strokeWidth={30} />
      </g>
      <path d={`M${-w / 2} 0 H${w / 2} V${h - 60} L0 ${h} L${-w / 2} ${h - 60} Z`} fill="none" {...o} strokeWidth={4} />
      {Array.from({ length: Math.floor((h - 90) / 30) }, (_, i) => 18 + i * 30).map((y) => [-w / 2 + 8, w / 2 - 8].map((x) => <rect key={`${x}${y}`} x={x - 4} y={y} width={8} height={12} fill={CRIM_D} />))}
      {/* a crown over the crowned eagle, the banner's charge */}
      <path d={`M-30 ${h * 0.2} L-34 ${h * 0.12} L-16 ${h * 0.16} L0 ${h * 0.09} L16 ${h * 0.16} L34 ${h * 0.12} L30 ${h * 0.2} Z`} fill={GOLD} {...o} strokeWidth={3} />
      <At x={0} y={h * 0.42} s={w * 0.0042}><Eagle /></At>
      <rect x={-w / 2} y={0} width={w} height={h} fill={`url(#${id}f)`} clipPath={`url(#${id}c)`} />
      {/* fringe along the pointed end, and the rod */}
      {Array.from({ length: Math.floor(w / 10) + 1 }, (_, i) => -w / 2 + i * 10).map((x) => { const y = h - 60 + 60 * (1 - Math.abs(x) / (w / 2)); return <line key={x} x1={x} y1={y} x2={x} y2={y + 22} stroke={GOLD} strokeWidth={5} />; })}
      <rect x={-w / 2 - 26} y={-12} width={w + 52} height={12} rx={6} fill={GOLD} {...o} strokeWidth={3} />
      {[-1, 1].map((s) => <circle key={s} cx={s * (w / 2 + 30)} cy={-6} r={12} fill={GOLD} {...o} strokeWidth={3} />)}
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ main: the hall
const WINS = [{ x: 470, w: 200 }, { x: 1250, w: 200 }]; // the two pointed windows
const WTOP = 120, WBOT = 620;
const winPath = (x: number, w: number, inset = 0) => {
  const l = x + inset, r = x + w - inset, R = w - inset * 2, ya = WTOP + inset + R * 0.866;
  return `M${l} ${WBOT - inset} L${l} ${ya} A${R} ${R} 0 0 1 ${(l + r) / 2} ${WTOP + inset} A${R} ${R} 0 0 1 ${r} ${ya} L${r} ${WBOT - inset} Z`;
};
const COLS = [430, 710, 1210, 1490]; // clustered column shafts between the bays

export function ThroneWall() {
  const r = rnd(23);
  const pane = ['#8a1c24', '#1e3a7a', '#c9a044', '#2a5a3a', '#5a2a6a', '#b04a1c'];
  const VPX = 960, VPY = 340, HZ = A.HORIZON_Y;
  const rows = Array.from({ length: 14 }, (_, i) => HZ + 16 * i + 1.6 * i * i);
  const colX = (k: number, y: number) => VPX + k * 150 * ((y - VPY) / (A.H - VPY));
  return (
    <g>
      <defs>
        {WINS.map((w, i) => <clipPath key={i} id={`tr-win${i}`}><path d={winPath(w.x, w.w, 14)} /></clipPath>)}
        <linearGradient id="tr-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0604" stopOpacity="0.82" /><stop offset="0.45" stopColor="#0a0604" stopOpacity="0.25" /><stop offset="0.66" stopColor="#0a0604" stopOpacity="0.1" /><stop offset="1" stopColor="#0a0604" stopOpacity="0.62" /></linearGradient>
        <linearGradient id="tr-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a0604" stopOpacity="0.62" /><stop offset="0.3" stopColor="#0a0604" stopOpacity="0.08" /><stop offset="0.7" stopColor="#0a0604" stopOpacity="0.08" /><stop offset="1" stopColor="#0a0604" stopOpacity="0.62" /></linearGradient>
        <pattern id="tr-brocade" width={100} height={120} patternUnits="userSpaceOnUse">
          {/* a Renaissance pomegranate damask: an ogival vine lattice, a pomegranate with its crown and seeds in each cell */}
          <rect width={100} height={120} fill={CRIM} />
          <path d="M50 0 C80 20 80 40 50 60 C20 80 20 100 50 120 M50 0 C20 20 20 40 50 60 C80 80 80 100 50 120" fill="none" stroke={CRIM_D} strokeWidth={8} />
          <path d="M50 0 C80 20 80 40 50 60 C20 80 20 100 50 120 M50 0 C20 20 20 40 50 60 C80 80 80 100 50 120" fill="none" stroke={GOLD_D} strokeWidth={2.5} opacity={0.8} />
          {[[50, 30], [0, 90], [100, 90]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} opacity={0.85}>
              <path d="M0 -14 C12 -14 16 -2 14 6 C12 14 6 16 0 16 C-6 16 -12 14 -14 6 C-16 -2 -12 -14 0 -14 Z" fill={CRIM_D} stroke={GOLD_D} strokeWidth={2.5} />
              <path d="M-7 -14 L-5 -21 L0 -16 L5 -21 L7 -14" fill="none" stroke={GOLD_D} strokeWidth={2.5} strokeLinejoin="round" />
              {[[-5, 0], [3, -3], [0, 7], [6, 5], [-6, 9]].map(([a, b], k) => <circle key={k} cx={a} cy={b} r={2.2} fill={GOLD_D} />)}
              <path d="M-14 4 C-24 0 -26 -10 -20 -16 M14 4 C24 0 26 -10 20 -16" fill="none" stroke={GOLD_D} strokeWidth={2} />
            </g>
          ))}
        </pattern>
      </defs>
      {/* the stone wall in ashlar courses, the windows cut out so the sierra shows through */}
      <path d={`M0 0 H${A.W} V${HZ} H0 Z ${WINS.map((w) => winPath(w.x, w.w)).join(' ')}`} fillRule="evenodd" fill={STONE} />
      {Array.from({ length: 16 }, (_, i) => 120 + i * 40).filter((y) => y < HZ).map((y, i) => (
        <g key={y}>
          <line x1={0} y1={y} x2={A.W} y2={y} stroke={STONE_D} strokeWidth={2.5} opacity={0.7} />
          {Array.from({ length: 21 }, (_, j) => j * 96 + (i % 2) * 48).map((x) => <line key={x} x1={x} y1={y} x2={x} y2={y + 40} stroke={STONE_D} strokeWidth={2} opacity={0.5} />)}
        </g>
      ))}
      {Array.from({ length: 70 }, () => [r() * A.W, 130 + r() * (HZ - 160)]).map(([x, y], i) => <rect key={i} x={x} y={y} width={20 + r() * 40} height={6} fill={r() < 0.5 ? STONE_L : STONE_D} opacity={0.35} />)}
      {/* the windows: deep stone reveals, stained glass in the head, clear leaded diamonds below, mullion and transom */}
      {WINS.map((w, i) => {
        const glassTo = WTOP + w.w * 0.866 + 150;
        return (
          <g key={i}>
            <path d={winPath(w.x, w.w)} fill="none" stroke={STONE_L} strokeWidth={30} />
            <path d={winPath(w.x, w.w)} fill="none" {...o} strokeWidth={4} />
            <g clipPath={`url(#tr-win${i})`}>
              {/* designed glass, not noise: a deep blue ground, red and gold diamond quarries, a medallion in each light */}
              <rect x={w.x} y={WTOP} width={w.w} height={glassTo - WTOP} fill="#1a2e5e" opacity={0.95} />
              {Array.from({ length: 10 * 14 }, (_, k) => {
                const cx = w.x + 10 + (k % 10) * 20 + (Math.floor(k / 10) % 2) * 10, cy = WTOP + 10 + Math.floor(k / 10) * 20;
                return cy < glassTo - 6 ? <path key={k} d={`M${cx} ${cy - 10} L${cx + 10} ${cy} L${cx} ${cy + 10} L${cx - 10} ${cy} Z`} fill={(k + Math.floor(k / 10)) % 3 ? '#8a1c24' : '#c9a044'} opacity={0.9} stroke="#141216" strokeWidth={2.5} /> : null;
              })}
              {[w.x + w.w * 0.25, w.x + w.w * 0.75].map((mx, j) => (
                <g key={j} transform={`translate(${mx} ${WTOP + 236})`}>
                  <circle r={34} fill="#e6c66a" stroke="#141216" strokeWidth={4} />
                  <circle r={22} fill="#2a5a3a" stroke="#141216" strokeWidth={3} />
                  <path d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill="#e8d8a0" stroke="#141216" strokeWidth={2} />
                </g>
              ))}
              {/* a quatrefoil rose in the head */}
              <g transform={`translate(${w.x + w.w / 2} ${WTOP + 120})`}>
                {[0, 90, 180, 270].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 26} cy={Math.sin((a * Math.PI) / 180) * 26} r={26} fill={pane[a / 90 % 2 ? 2 : 0]} stroke="#141216" strokeWidth={4} />)}
                <circle cx={0} cy={0} r={20} fill="#1e3a7a" stroke="#141216" strokeWidth={4} />
              </g>
              <path d={`M${w.x} ${glassTo - 6} H${w.x + w.w}`} stroke="#c9a044" strokeWidth={6} />
              <rect x={w.x} y={glassTo} width={w.w} height={WBOT - glassTo} fill="#e8e0c8" opacity={0.1} />
              {Array.from({ length: 16 }, (_, k) => w.x - 200 + k * 30).map((x) => (
                <g key={x}><line x1={x} y1={glassTo} x2={x + 300} y2={glassTo + 300} stroke="#2a2a30" strokeWidth={2} /><line x1={x + 300} y1={glassTo} x2={x} y2={glassTo + 300} stroke="#2a2a30" strokeWidth={2} /></g>
              ))}
            </g>
            <rect x={w.x + w.w / 2 - 8} y={WTOP + 150} width={16} height={WBOT - WTOP - 150} fill={STONE_L} {...o} strokeWidth={3} />
            <rect x={w.x + 14} y={glassTo - 8} width={w.w - 28} height={14} fill={STONE_L} {...o} strokeWidth={3} />
            <rect x={w.x - 26} y={WBOT} width={w.w + 52} height={24} fill={STONE_L} {...o} strokeWidth={4} />
          </g>
        );
      })}
      {/* the tapestries on the outer bays */}
      <At x={250} y={150}><Tapestry w={200} h={500} /></At>
      <At x={1670} y={150}><Tapestry w={200} h={500} /></At>
      {/* the cloth of estate behind the throne: crimson brocade under a fringed gold valance, the eagle embroidered high */}
      <rect x={760} y={130} width={400} height={HZ - 130} fill="url(#tr-brocade)" {...o} strokeWidth={4} />
      {[800, 880, 960, 1040, 1120].map((x) => <line key={x} x1={x} y1={170} x2={x + 4} y2={HZ} stroke="#000" strokeWidth={14} opacity={0.14} />)}
      <At x={960} y={300} s={0.95}><Eagle fill={GOLD} line={GOLD_D} crown={GOLD_L} /></At>
      <rect x={730} y={96} width={460} height={52} fill={CRIM_D} {...o} strokeWidth={4} />
      <rect x={730} y={96} width={460} height={12} fill={GOLD} {...o} strokeWidth={2.5} />
      {Array.from({ length: 23 }, (_, i) => 730 + i * 20).map((x) => <path key={x} d={`M${x} 148 Q${x + 10} 172 ${x + 20} 148`} fill={GOLD} {...o} strokeWidth={2.5} />)}
      {/* a marble dado along the wall's foot */}
      <rect x={0} y={HZ - 120} width={A.W} height={120} fill="#4a2422" {...o} strokeWidth={3} />
      {Array.from({ length: 16 }, (_, i) => 20 + i * 120).map((x) => <g key={x}><rect x={x} y={HZ - 104} width={100} height={88} fill="#5e302a" stroke="#2e1412" strokeWidth={3} /><path d={`M${x + 10} ${HZ - 90} C${x + 40} ${HZ - 70} ${x + 50} ${HZ - 50} ${x + 90} ${HZ - 30}`} fill="none" stroke="#7a4a40" strokeWidth={2} /></g>)}
      <rect x={0} y={HZ - 124} width={A.W} height={10} fill={GOLD_D} {...o} strokeWidth={2.5} />
      {/* clustered column shafts and the ribbed vault they carry */}
      {COLS.map((x) => (
        <g key={x}>
          <rect x={x - 26} y={60} width={52} height={HZ - 60} fill={STONE_L} {...o} strokeWidth={4} />
          <line x1={x - 9} y1={66} x2={x - 9} y2={HZ} stroke={STONE_D} strokeWidth={3} /><line x1={x + 9} y1={66} x2={x + 9} y2={HZ} stroke={STONE_D} strokeWidth={3} />
          <rect x={x - 34} y={60} width={68} height={22} fill={GOLD_D} {...o} strokeWidth={3} />
          <rect x={x - 36} y={HZ - 34} width={72} height={34} fill={STONE_D} {...o} strokeWidth={3} />
        </g>
      ))}
      <rect x={0} y={0} width={A.W} height={62} fill="#2a221a" {...o} strokeWidth={4} />
      {[[-80, 430], [430, 710], [710, 1210], [1210, 1490], [1490, 2000]].map(([a, b]) => (
        <g key={a}>
          <path d={`M${a} 62 Q${(a + b) / 2} -40 ${b} 62`} fill="none" stroke={STONE_L} strokeWidth={14} />
          <path d={`M${a} 62 Q${(a + b) / 2} -40 ${b} 62`} fill="none" {...o} strokeWidth={3} />
        </g>
      ))}
      {/* the checkered marble floor, running back to the wall */}
      <rect x={0} y={HZ} width={A.W} height={A.H - HZ} fill={MARBLE_D} />
      {rows.slice(0, -1).map((y0, i) => Array.from({ length: 34 }, (_, j) => j - 17).map((k) => {
        const y1 = Math.min(rows[i + 1], A.H);
        if (y0 >= A.H) return null;
        const d = `M${colX(k, y0)} ${y0} L${colX(k + 1, y0)} ${y0} L${colX(k + 1, y1)} ${y1} L${colX(k, y1)} ${y1} Z`;
        return <path key={`${i}${k}`} d={d} fill={(i + k) % 2 ? '#a89a80' : '#221816'} stroke="#140c0a" strokeWidth={1.5} />;
      }))}
      <rect x={0} y={HZ} width={A.W} height={8} fill="#000" opacity={0.35} />
      {/* daylight from the windows painted where it lands on the floor (no beams in the air) */}
      {WINS.map((w, i) => <path key={i} d={`M${w.x + 40} ${HZ + 8} L${w.x + w.w + 20} ${HZ + 8} L${w.x + w.w + 260} ${A.H} L${w.x + 160} ${A.H} Z`} fill="#ffd890" opacity={0.13} />)}
      {/* chiaroscuro: the vault and the corners fall into shadow */}
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#tr-dark)" />
      <rect x={0} y={0} width={A.W} height={A.H} fill="url(#tr-side)" />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ mid: dais, throne, columns
// Props are drawn around their bottom-centre origin, in px at PX_PER_M (270 px = 1 m).
// The dais is built in 3D from flat pieces: each step is a riser (a card facing us) and a tread (a card laid flat on top
// of it), so the throne stands on a real stage that runs back to the wall, and no floor shows behind it.
const STEP = 50, STEPS = [1080, 960, 840]; // three 0.185 m risers, 4 m wide at the foot
export const DAIS = { w: STEPS[0], h: STEP * STEPS.length, steps: STEPS, step: STEP };
const RUN_W = 236; // the runner's width, carried up every riser and tread

/** one riser of the dais, w wide, drawn round its bottom-centre: marble, a gilt nosing on top, the runner over it */
export function StepRiser({ w, seed = 1 }: { w: number; seed?: number }) {
  const r = rnd(31 + seed);
  return (
    <g>
      <rect x={-w / 2} y={-STEP} width={w} height={STEP} fill={MARBLE} {...o} strokeWidth={4} />
      {Array.from({ length: 6 }, () => -w / 2 + 30 + r() * (w - 60)).map((x, k) => <path key={k} d={`M${x} ${-STEP + 14} C${x + 20} ${-STEP + 24} ${x + 10} ${-STEP + 34} ${x + 40} ${-STEP + 44}`} fill="none" stroke={MARBLE_D} strokeWidth={2} />)}
      <rect x={-w / 2} y={-8} width={w} height={8} fill="#000" opacity={0.18} />
      <rect x={-RUN_W / 2} y={-STEP} width={RUN_W} height={STEP} fill={CRIM} {...o} strokeWidth={3} />
      {[-1, 1].map((s) => <line key={s} x1={s * (RUN_W / 2 - 18)} y1={-STEP} x2={s * (RUN_W / 2 - 18)} y2={0} stroke={GOLD} strokeWidth={8} />)}
      <rect x={-w / 2} y={-STEP} width={w} height={9} fill={GOLD} {...o} strokeWidth={2.5} />
    </g>
  );
}

/** a tread, w wide and d deep, laid flat (its top edge is the far end): veined marble, the runner, and for the top
 *  platform (rug) a crimson carpet under the throne */
export function StepTread({ w, d, rug = false }: { w: number; d: number; rug?: boolean }) {
  const r = rnd(47 + d);
  return (
    <g>
      <rect x={-w / 2} y={-d} width={w} height={d} fill={MARBLE} {...o} strokeWidth={3} />
      {Array.from({ length: Math.ceil((w * d) / 30000) }, () => [-w / 2 + r() * w, -d + r() * d]).map(([x, y], k) => <path key={k} d={`M${x} ${y} C${x + 30} ${y + 10} ${x + 40} ${y + 30} ${x + 80} ${y + 36}`} fill="none" stroke={MARBLE_D} strokeWidth={2.5} />)}
      {rug ? (
        <g>
          <rect x={-w / 2 + 70} y={-d} width={w - 140} height={d - 30} fill={CRIM} {...o} strokeWidth={4} />
          <rect x={-w / 2 + 90} y={-d} width={w - 180} height={d - 50} fill="none" stroke={GOLD} strokeWidth={10} />
          <rect x={-RUN_W / 2} y={-30} width={RUN_W} height={30} fill={CRIM} {...o} strokeWidth={3} />
        </g>
      ) : <rect x={-RUN_W / 2} y={-d} width={RUN_W} height={d} fill={CRIM} {...o} strokeWidth={3} />}
      {!rug && [-1, 1].map((s) => <line key={s} x1={s * (RUN_W / 2 - 18)} y1={-d} x2={s * (RUN_W / 2 - 18)} y2={0} stroke={GOLD} strokeWidth={8} />)}
      <rect x={-w / 2} y={-d} width={w} height={d} fill="#000" opacity={0.12} />
    </g>
  );
}

const TH = { w: 280, seat: 135, arm: 196, back: 480 }; // 1.04 m wide, seat top 0.5 m, arms 0.73 m, back 1.78 m
export const THRONE = { ...TH };

/** the gilded throne: lion-paw feet, a carved seat rail, scrolled arms, a tall back with a pointed crest, crimson
 *  velvet studded in gold, a crowned eagle finial */
export function Throne() {
  const { w, seat, arm, back } = TH, hw = w / 2;
  return (
    <g>
      {/* the back: gold frame, velvet panel, a pointed crest with crockets */}
      <path d={`M${-hw + 20} ${-seat} L${-hw + 20} ${-back + 120} C${-hw + 20} ${-back + 50} -40 ${-back + 30} 0 ${-back} C40 ${-back + 30} ${hw - 20} ${-back + 50} ${hw - 20} ${-back + 120} L${hw - 20} ${-seat} Z`} fill={GOLD} {...o} strokeWidth={5} />
      <path d={`M${-hw + 44} ${-seat - 10} L${-hw + 44} ${-back + 130} C${-hw + 44} ${-back + 80} -30 ${-back + 64} 0 ${-back + 40} C30 ${-back + 64} ${hw - 44} ${-back + 80} ${hw - 44} ${-back + 130} L${hw - 44} ${-seat - 10} Z`} fill={CRIM_L} {...o} strokeWidth={3.5} />
      {Array.from({ length: 5 }, (_, i) => -back + 150 + i * 56).map((y) => [-60, 0, 60].map((x) => <circle key={`${x}${y}`} cx={x + ((y / 56) % 2 ? 30 : 0) - 15} cy={y} r={5} fill={GOLD_L} stroke={GOLD_D} strokeWidth={1.5} />))}
      {[-1, 1].map((s) => [0.25, 0.5, 0.75].map((k) => <path key={`${s}${k}`} d={`M${s * (hw - 26 - k * 60)} ${-back + 122 - k * 80} c${s * 6} -18 ${s * 26} -18 ${s * 26} -4 c0 10 ${-s * 12} 12 ${-s * 14} 2 c${s * 4} 2 ${s * 8} -2 ${s * 6} -6`} fill={GOLD_L} {...o} strokeWidth={2.5} />))}
      <At x={0} y={-back - 6} s={0.22}><Eagle fill={GOLD_L} line={GOLD_D} crown={GOLD_L} /></At>
      {/* back posts with knob finials */}
      {[-1, 1].map((s) => <g key={s}><rect x={s * hw - (s > 0 ? 26 : 0)} y={-back + 100} width={26} height={back - 100} fill={GOLD_D} {...o} strokeWidth={4} /><circle cx={s * (hw - 13)} cy={-back + 90} r={18} fill={GOLD} {...o} strokeWidth={3.5} /></g>)}
      {/* arms: scrolled ends on turned posts */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s > 0 ? hw - 40 : -hw - 10} y={-arm} width={50} height={arm - 60} fill={GOLD} {...o} strokeWidth={4} />
          <path d={`M${s * (hw + 10)} ${-arm} C${s * (hw + 34)} ${-arm} ${s * (hw + 34)} ${-arm + 36} ${s * (hw + 12)} ${-arm + 36}`} fill={GOLD_L} {...o} strokeWidth={3.5} />
          <rect x={s > 0 ? hw - 44 : -hw - 14} y={-arm - 14} width={58} height={18} rx={8} fill={CRIM} {...o} strokeWidth={3} />
        </g>
      ))}
      {/* the seat: a velvet cushion lip over a carved rail */}
      <rect x={-hw - 6} y={-seat - 16} width={w + 12} height={24} rx={10} fill={CRIM} {...o} strokeWidth={4} />
      <rect x={-hw} y={-seat + 8} width={w} height={70} fill={GOLD} {...o} strokeWidth={4} />
      {[-90, -30, 30, 90].map((x) => <path key={x} d={`M${x - 18} ${-seat + 44} C${x - 8} ${-seat + 20} ${x + 8} ${-seat + 20} ${x + 18} ${-seat + 44} C${x + 8} ${-seat + 62} ${x - 8} ${-seat + 62} ${x - 18} ${-seat + 44} Z`} fill={GOLD_L} stroke={GOLD_D} strokeWidth={2.5} />)}
      {/* lion-paw feet */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * (hw - 24) - 16} y={-seat + 78} width={32} height={seat - 100} fill={GOLD_D} {...o} strokeWidth={3.5} />
          <path d={`M${s * (hw - 24) - 26} 0 C${s * (hw - 24) - 28} -26 ${s * (hw - 24) + 28} -26 ${s * (hw - 24) + 26} 0 Z`} fill={GOLD} {...o} strokeWidth={3.5} />
          {[-12, 0, 12].map((d) => <line key={d} x1={s * (hw - 24) + d} y1={-12} x2={s * (hw - 24) + d} y2={0} stroke={GOLD_D} strokeWidth={2.5} />)}
        </g>
      ))}
    </g>
  );
}

/** a red-veined marble column with a gilt capital, and a ceremonial halberd in an iron floor stand beside it */
export function ColumnHalberd({ side, halberd = true, H = 1100 }: { side: 'l' | 'r'; halberd?: boolean; H?: number }) {
  const s = side === 'l' ? 1 : -1, hx = s * 120, R = '#7a3428', R_D = '#4e1e16', R_L = '#a85a48', PED = 180;
  return (
    <g>
      {/* square stone pedestal */}
      <rect x={-100} y={-PED} width={200} height={PED} fill={STONE_L} {...o} strokeWidth={5} />
      <rect x={-112} y={-PED - 20} width={224} height={24} fill={MARBLE_D} {...o} strokeWidth={4} />
      <rect x={-112} y={-26} width={224} height={26} fill={MARBLE_D} {...o} strokeWidth={4} />
      <rect x={-80} y={-PED + 26} width={160} height={PED - 60} fill="none" stroke={STONE_D} strokeWidth={4} />
      {/* the red marble shaft: a rounded shade, a lit edge, veins */}
      <rect x={-66} y={-H} width={132} height={H - PED - 20} fill={R} {...o} strokeWidth={5} />
      <rect x={20} y={-H + 40} width={46} height={H - PED - 60} fill={R_D} opacity={0.7} />
      <rect x={-46} y={-H + 40} width={16} height={H - PED - 60} fill={R_L} opacity={0.55} />
      <path d={`M-40 ${-H + 80} C-10 ${-H + 300} -50 ${-H + 500} -14 ${-H + 760} M30 ${-H + 160} C6 ${-H + 380} 44 ${-H + 560} 16 ${-H + 860} M-20 ${-H + 520} C0 ${-H + 600} 30 ${-H + 640} 40 ${-H + 720}`} fill="none" stroke="#e0b8a0" strokeWidth={3} opacity={0.5} />
      <rect x={-74} y={-PED - 40} width={148} height={22} fill={GOLD_D} {...o} strokeWidth={3.5} />
      {/* a gilt Corinthian-style capital: necking ring, two rows of leaves, corner volutes, the abacus */}
      <rect x={-72} y={-H - 4} width={144} height={14} fill={GOLD_D} {...o} strokeWidth={3} />
      <path d={`M-72 ${-H - 4} C-80 ${-H - 50} -96 ${-H - 80} -100 ${-H - 100} L100 ${-H - 100} C96 ${-H - 80} 80 ${-H - 50} 72 ${-H - 4} Z`} fill={GOLD} {...o} strokeWidth={4} />
      {[-48, -16, 16, 48].map((x) => <path key={x} d={`M${x} ${-H - 4} C${x - 14} ${-H - 30} ${x - 10} ${-H - 52} ${x} ${-H - 60} C${x + 10} ${-H - 52} ${x + 14} ${-H - 30} ${x} ${-H - 4}`} fill={GOLD_L} stroke={GOLD_D} strokeWidth={2.5} />)}
      {[-1, 1].map((v) => <g key={v}><circle cx={v * 92} cy={-H - 96} r={14} fill={GOLD_L} {...o} strokeWidth={3} /><circle cx={v * 92} cy={-H - 96} r={5} fill={GOLD_D} /></g>)}
      <rect x={-112} y={-H - 124} width={224} height={26} fill={GOLD} {...o} strokeWidth={4} />
      {halberd && (
      /* the halberd: ash shaft 2.4 m, steel head with axe blade, spike and back hook, a crimson tassel */
      <g transform={`translate(${hx * 1.4} 0)`}>
        <path d="M-30 0 L30 0 L18 -24 L-18 -24 Z" fill="#3a3a40" {...o} strokeWidth={3} />
        <rect x={-6} y={-648} width={12} height={624} fill="#7a5432" {...o} strokeWidth={3} />
        <path d="M0 -760 L8 -700 L-8 -700 Z" fill="#b8bac4" {...o} strokeWidth={3} />
        <g transform={s < 0 ? 'scale(-1 1)' : undefined}>
          <path d="M6 -700 C60 -700 70 -680 66 -640 C60 -628 40 -626 6 -628 Z" fill="#8a8c98" {...o} strokeWidth={3} />
          <path d="M6 -700 C60 -700 70 -680 66 -660 C40 -662 20 -666 6 -668 Z" fill="#c4c6d0" />
          <path d="M62 -690 C68 -676 68 -656 64 -644" fill="none" stroke="#eef0f6" strokeWidth={3} />
          <path d="M6 -700 C60 -700 70 -680 66 -640 C60 -628 40 -626 6 -628 Z" fill="none" {...o} strokeWidth={3} />
        </g>
        <path d="M-6 -690 L-40 -676 L-6 -664 Z" fill="#9a9ca6" {...o} strokeWidth={3} transform={s < 0 ? 'scale(-1 1)' : undefined} />
        <rect x={-8} y={-700} width={16} height={80} fill="#9a9ca6" {...o} strokeWidth={2.5} />
        <path d="M-6 -618 C-20 -600 -18 -580 -10 -566 M6 -618 C20 -600 18 -580 10 -566 M0 -618 L0 -560" stroke={CRIM_L} strokeWidth={7} strokeLinecap="round" />
      </g>)}
    </g>
  );
}

/** a tall gilt floor candelabrum, 1.9 m: tripod lion feet, a turned stem, five arms with wax candles (painted flames,
 *  no glow) */
export function Candelabrum() {
  const arms = [-96, -48, 0, 48, 96];
  return (
    <g>
      {[-1, 0, 1].map((s) => <path key={s} d={`M${s * 10} -60 C${s * 30} -40 ${s * 50} -20 ${s * 56} 0 L${s * 56 + (s ? -s * 18 : 14)} 0 C${s * 40} -24 ${s * 20} -40 ${-s * 0 - 6} -54 Z`} fill={GOLD} {...o} strokeWidth={3} />)}
      <rect x={-10} y={-440} width={20} height={390} fill={GOLD} {...o} strokeWidth={3.5} />
      {[-90, -200, -320].map((y) => <ellipse key={y} cx={0} cy={y} rx={22} ry={12} fill={GOLD_L} {...o} strokeWidth={3} />)}
      <path d="M-96 -440 C-96 -400 96 -400 96 -440" fill="none" stroke={GOLD} strokeWidth={10} />
      <path d="M-96 -440 C-96 -400 96 -400 96 -440" fill="none" {...o} strokeWidth={2.5} />
      {arms.map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-444} rx={18} ry={7} fill={GOLD_L} {...o} strokeWidth={3} />
          <rect x={x - 8} y={-500} width={16} height={56} fill="#f0e8d4" {...o} strokeWidth={3} />
          <path d={`M${x - 8} -500 C${x - 8} -494 ${x - 2} -492 ${x - 2} -484`} fill="none" stroke="#d8ccb0" strokeWidth={3} />
          <path d={`M${x} -538 C${x + 9} -524 ${x + 8} -506 ${x} -502 C${x - 8} -506 ${x - 9} -524 ${x} -538 Z`} fill="#f4c040" {...o} strokeWidth={2.5} />
          <path d={`M${x} -524 C${x + 4} -516 ${x + 3} -508 ${x} -506 C${x - 3} -508 ${x - 4} -516 ${x} -524 Z`} fill="#fff4c8" />
        </g>
      ))}
    </g>
  );
}

/** the crimson runner lying on the floor from the dais toward us (a card laid flat): gold borders, a woven edge */
export const RUNNER = { w: 236, l: 900 };
export function Runner() {
  const { w, l } = RUNNER;
  return (
    <g>
      <rect x={-w / 2} y={-l} width={w} height={l} fill={CRIM} {...o} strokeWidth={4} />
      {[-1, 1].map((s) => <line key={s} x1={s * (w / 2 - 18)} y1={-l} x2={s * (w / 2 - 18)} y2={0} stroke={GOLD} strokeWidth={8} />)}
      {Array.from({ length: Math.floor(l / 60) }, (_, i) => -30 - i * 60).map((y) => <path key={y} d={`M0 ${y - 14} L14 ${y} L0 ${y + 14} L-14 ${y} Z`} fill="none" stroke={GOLD_D} strokeWidth={3} />)}
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ near: stone piers
/** a dark stone pier with the spring of an arch, framing the frame's edge (soft in the depth of field) */
export function Pier({ side, h = 1080 }: { side: 'l' | 'r'; h?: number }) {
  const s = side === 'l' ? 1 : -1, w = 240;
  return (
    <g transform={side === 'r' ? 'scale(-1 1)' : undefined}>
      <rect x={0} y={0} width={w} height={h} fill="#1e1a16" {...o} strokeWidth={5} />
      {Array.from({ length: 14 }, (_, i) => i * 80).map((y, i) => <line key={y} x1={0} y1={y} x2={w} y2={y} stroke="#0e0c0a" strokeWidth={3} opacity={i % 2 ? 0.8 : 0.5} />)}
      <path d={`M${w} 0 C${w + 160} 0 ${w + 300} 60 ${w + 360} 160 L${w + 360} 0 Z`} fill="#1e1a16" {...o} strokeWidth={5} />
      <rect x={w - 30} y={0} width={30} height={h} fill="#3a3028" opacity={0.6} />
      <rect x={0} y={0} width={w} height={h} fill="#000" opacity={s ? 0.1 : 0} />
    </g>
  );
}

// ------------------------------------------------------------------------------------------------ the floor, laid flat
/** the checkered marble floor as a real floor card (laid flat by the film), w x d px, top edge = the far wall: cream and
 *  near-black squares, faint veins, deeper shadow toward the back wall, daylight pooled under the windows */
export function MarbleFloor({ w, d, tile = 135 }: { w: number; d: number; tile?: number }) {
  const r = rnd(59);
  const nx = Math.ceil(w / tile), ny = Math.ceil(d / tile);
  return (
    <g>
      <defs>
        <linearGradient id="mf-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0604" stopOpacity="0.55" /><stop offset="0.35" stopColor="#0a0604" stopOpacity="0.15" /><stop offset="1" stopColor="#0a0604" stopOpacity="0.3" /></linearGradient>
        <linearGradient id="mf-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a0604" stopOpacity="0.5" /><stop offset="0.3" stopColor="#0a0604" stopOpacity="0" /><stop offset="0.7" stopColor="#0a0604" stopOpacity="0" /><stop offset="1" stopColor="#0a0604" stopOpacity="0.5" /></linearGradient>
      </defs>
      {Array.from({ length: nx * ny }, (_, k) => {
        const i = k % nx, j = Math.floor(k / nx);
        return <rect key={k} x={-w / 2 + i * tile} y={-d + j * tile} width={tile} height={tile} fill={(i + j) % 2 ? '#a89a80' : '#221816'} stroke="#140c0a" strokeWidth={2} />;
      })}
      {Array.from({ length: Math.round((w * d) / 60000) }, () => [-w / 2 + r() * w, -d + r() * d]).map(([x, y], k) => <path key={k} d={`M${x} ${y} C${x + 40} ${y + 14} ${x + 50} ${y + 40} ${x + 100} ${y + 48}`} fill="none" stroke="#7a6e5a" strokeWidth={2} opacity={0.35} />)}
      {[-1, 1].map((s) => <path key={s} d={`M${s * 520} ${-d} L${s * 1000} ${-d} L${s * 1300} ${-d + 900} L${s * 700} ${-d + 900} Z`} fill="#ffd890" opacity={0.1} />)}
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#mf-back)" />
      <rect x={-w / 2} y={-d} width={w} height={d} fill="url(#mf-side)" />
    </g>
  );
}
