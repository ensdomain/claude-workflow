// Buffett's office, Omaha (the will Short): a modest old-school office, not a glass tower. FAR = the Omaha skyline at
// golden hour through the window; MAIN = deep green wall over a walnut wainscot with gold trim, a plaque, framed
// photos and a framed front page, a pennant, a calendar, a clock, a bookcase of annual reports. World props at true
// size (270 px = 1 m): the executive desk with a solid front (no legs ever show), the chair back, the things on the
// desk, the will (its own card, so it can slam down) and a cherry-cola can for his hand. All titles are original.
// Built from lib/room.tsx, every prop with the 4-pass detail (base + ink, shade, highlight, small parts).
import React from 'react';
import { ANCHORS as A, At, row } from '../anchors';
import { INK, o } from '../kit';
import { Sky, Skyline, Wall, Floor, WindowFrame, Bookcase, Plant, Clock, Tint, rnd } from '../lib/room';
import type { Box } from '../lib/layout';

const Tx = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" fontWeight={900} textAnchor="middle" {...p} />;
const GOLD = '#c9a24a', GOLD_D = '#8a6a26', WALNUT = '#5a3822', WALNUT_D = '#3e2616', GREEN = '#2f4a3c', GREEN_D = '#26402f';

/** every wall item's box (px on the 1920x1080 card): placement reads from here, and assertLayout checks it */
export const WALL = {
  window: { x: 110, y: 170, w: 480, h: 420 },
  plaque: { x: 740, y: 180, w: 440, h: 78 },
  frameL: { x: 730, y: 300, w: 160, h: 200 },
  frameC: { x: 912, y: 300, w: 216, h: 168 },
  frameR: { x: 1150, y: 300, w: 160, h: 200 },
  pennant: { x: 1330, y: 150, w: 200, h: 84 },
  clock: { x: 1610, y: 96, w: 120, h: 120 },
  calendar: { x: 1336, y: 300, w: 150, h: 196 },
  bookcase: { x: 1520, y: 236, w: 380, h: 504 },
};
export const wallBoxes = (): Box[] => Object.entries(WALL).map(([name, b]) => ({ name, ...b }));

// ---- wall pieces ----------------------------------------------------------------------------------------------
/** top-centre: a gilt frame with a dark inner lip and a shine; `children` is the art, drawn in 0..w, 0..h */
function GiltFrame({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${-w / 2} 0)`}>
      <rect x={8} y={10} width={w} height={h} fill="#000" opacity={0.28} />
      <rect width={w} height={h} fill={GOLD} {...o} strokeWidth={4} />
      <rect x={6} y={6} width={w - 12} height={4} fill="#fff4c8" opacity={0.6} />
      <rect x={14} y={14} width={w - 28} height={h - 28} fill="#1e1a16" />
      <g transform="translate(18 18)">
        <clipPath id={`gf${w}${h}`}><rect width={w - 36} height={h - 36} /></clipPath>
        <g clipPath={`url(#gf${w}${h})`}>{children}</g>
      </g>
      <rect x={w - 12} y={4} width={8} height={h - 8} fill={GOLD_D} opacity={0.7} />
      <circle cx={w / 2} cy={-14} r={4} fill={INK} /><path d={`M${w / 2} -14 L14 2 M${w / 2} -14 L${w - 14} 2`} stroke={INK} strokeWidth={2} />
    </g>
  );
}
/** an old mentor's portrait: a grey-haired man in glasses and a dark suit on a teal studio ground (original) */
function MentorPhoto({ w, h }: { w: number; h: number }) {
  return (
    <g>
      <rect width={w} height={h} fill="#4a6a6a" /><rect width={w} height={h * 0.5} fill="#5a7a7a" />
      <path d={`M${w * 0.1} ${h} C${w * 0.14} ${h * 0.7} ${w * 0.86} ${h * 0.7} ${w * 0.9} ${h} Z`} fill="#24242a" />
      <path d={`M${w * 0.42} ${h * 0.74} L${w / 2} ${h} L${w * 0.58} ${h * 0.74} Z`} fill="#e8e4dc" />
      <ellipse cx={w / 2} cy={h * 0.46} rx={w * 0.2} ry={h * 0.2} fill="#e8c0a0" />
      <path d={`M${w * 0.3} ${h * 0.38} C${w * 0.32} ${h * 0.2} ${w * 0.68} ${h * 0.2} ${w * 0.7} ${h * 0.38} C${w * 0.6} ${h * 0.3} ${w * 0.4} ${h * 0.3} ${w * 0.3} ${h * 0.38} Z`} fill="#c8c8c8" />
      <rect x={w * 0.34} y={h * 0.42} width={w * 0.13} height={h * 0.06} rx={4} fill="none" stroke="#1a1a1a" strokeWidth={3} />
      <rect x={w * 0.53} y={h * 0.42} width={w * 0.13} height={h * 0.06} rx={4} fill="none" stroke="#1a1a1a" strokeWidth={3} />
      <path d={`M${w * 0.43} ${h * 0.58} Q${w / 2} ${h * 0.61} ${w * 0.57} ${h * 0.58}`} stroke="#8a4a3a" strokeWidth={3} fill="none" />
      <rect width={w} height={h} fill="#e8d8a8" opacity={0.12} />
    </g>
  );
}
/** a framed front page: masthead, a big headline, a photo block, columns of text lines (original paper and story) */
function FrontPage({ w, h }: { w: number; h: number }) {
  return (
    <g>
      <rect width={w} height={h} fill="#ece4d0" />
      <Tx x={w / 2} y={22} fontSize={18} fill="#1a1a1a" fontFamily="Inter">THE PLAINS LEDGER</Tx>
      <rect x={8} y={28} width={w - 16} height={2} fill="#1a1a1a" />
      <Tx x={w / 2} y={52} fontSize={17} fill="#1a1a1a">OMAHA MAN BUYS</Tx>
      <Tx x={w / 2} y={70} fontSize={17} fill="#1a1a1a">TEXTILE MILL</Tx>
      <rect x={10} y={80} width={w * 0.42} height={h - 92} fill="#8a8678" /><path d={`M10 ${h - 12} L40 100 L70 ${h - 40} L${10 + w * 0.42} ${h - 12} Z`} fill="#6a6658" />
      {row(7, 88, h - 18).map((y, i) => <g key={i}><rect x={w * 0.5} y={y} width={w * 0.44} height={4} fill="#5a5650" /></g>)}
      <rect width={w} height={h} fill="#c8a868" opacity={0.15} />
    </g>
  );
}
/** a lake photo (his summer place, a generic one): water, far hills, a dock */
function LakePhoto({ w, h }: { w: number; h: number }) {
  return (
    <g>
      <rect width={w} height={h} fill="#9ac0d8" /><path d={`M0 ${h * 0.45} C${w * 0.3} ${h * 0.32} ${w * 0.6} ${h * 0.4} ${w} ${h * 0.36} V${h * 0.55} H0 Z`} fill="#5a7a5a" />
      <rect y={h * 0.55} width={w} height={h * 0.45} fill="#4a7a9a" />
      {row(4, h * 0.62, h * 0.9).map((y, i) => <rect key={i} x={w * 0.15 + i * 8} y={y} width={w * 0.3} height={3} fill="#cfe4ee" opacity={0.6} />)}
      <path d={`M${w * 0.55} ${h} L${w * 0.7} ${h * 0.6} L${w * 0.78} ${h * 0.6} L${w * 0.72} ${h} Z`} fill="#8a6a4a" stroke={INK} strokeWidth={2} />
    </g>
  );
}
/** top-centre: the carved company plaque, gold letters on walnut with brass screws */
function Plaque({ w, h }: { w: number; h: number }) {
  return (
    <g transform={`translate(${-w / 2} 0)`}>
      <rect x={6} y={8} width={w} height={h} rx={8} fill="#000" opacity={0.3} />
      <rect width={w} height={h} rx={8} fill={WALNUT} {...o} strokeWidth={4} />
      <rect x={8} y={8} width={w - 16} height={h - 16} rx={5} fill="none" stroke={GOLD} strokeWidth={3} />
      <rect x={10} y={6} width={w - 20} height={4} fill="#fff" opacity={0.18} />
      <Tx x={w / 2} y={h / 2 + 4} fontSize={30} fill={GOLD} letterSpacing={3}>BERKSHIRE HATHAWAY INC.</Tx>
      <Tx x={w / 2} y={h / 2 + 26} fontSize={12} fill="#e0c880" letterSpacing={5} fontWeight={700}>OMAHA · NEBRASKA</Tx>
      {[[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={4} fill="#d8b860" stroke={INK} strokeWidth={1.5} /><line x1={x - 3} y1={y} x2={x + 3} y2={y} stroke={INK} strokeWidth={1} /></g>)}
    </g>
  );
}
/** top-left on a nail: a red felt pennant with stitching */
function Pennant({ w, h }: { w: number; h: number }) {
  return (
    <g>
      <path d={`M0 0 L${w} ${h / 2} L0 ${h} Z`} fill="#b8262a" {...o} strokeWidth={4} />
      <rect x={-8} y={-4} width={14} height={h + 8} rx={4} fill="#efe6d4" stroke={INK} strokeWidth={3} />
      <path d={`M12 8 L${w - 22} ${h / 2} L12 ${h - 8}`} fill="none" stroke="#f4d0c8" strokeWidth={2} strokeDasharray="6 5" />
      <path d={`M0 ${h * 0.62} L${w} ${h / 2} L0 ${h} Z`} fill="#000" opacity={0.15} />
      <Tx x={w * 0.36} y={h / 2 + 9} fontSize={26} fill="#f6efe2" letterSpacing={2} transform={`rotate(12 ${w * 0.36} ${h / 2})`}>OMAHA</Tx>
    </g>
  );
}
/** top-centre: a wall calendar, DECEMBER 2026, a ring binding, the grid, one date circled in red */
function Calendar({ w, h }: { w: number; h: number }) {
  return (
    <g transform={`translate(${-w / 2} 0)`}>
      <rect x={6} y={8} width={w} height={h} fill="#000" opacity={0.25} />
      <rect width={w} height={h} fill="#f4efe4" {...o} strokeWidth={4} />
      <rect width={w} height={50} fill="#2a4a6a" stroke={INK} strokeWidth={3} />
      {row(6, 18, w - 18).map((x, i) => <circle key={i} cx={x} cy={4} r={5} fill="#c8c8cc" stroke={INK} strokeWidth={2} />)}
      <Tx x={w / 2} y={32} fontSize={20} fill="#f4efe4" letterSpacing={2}>DEC 2026</Tx>
      {Array.from({ length: 35 }, (_, i) => <rect key={i} x={10 + (i % 7) * ((w - 20) / 7)} y={60 + Math.floor(i / 7) * ((h - 70) / 5)} width={(w - 20) / 7 - 3} height={(h - 70) / 5 - 3} fill="none" stroke="#a8a090" strokeWidth={1.5} />)}
      <ellipse cx={10 + 1.5 * ((w - 20) / 7)} cy={60 + 2.5 * ((h - 70) / 5)} rx={14} ry={13} fill="none" stroke="#c8262a" strokeWidth={3} />
      <rect x={w - 10} width={10} height={h} fill="#000" opacity={0.08} />
    </g>
  );
}
/** bottom-centre: the bookcase, top shelves of navy binders with year labels, lower shelves of books and a trophy */
function ReportCase({ w, h }: { w: number; h: number }) {
  const years = ['1965', '1975', '1985', '1995', '2005', '2015', '2025'];
  const sh = (h - 30) / 4;
  return (
    <g>
      <Bookcase w={w} h={h} shelves={4} seed={21} c={WALNUT} />
      {/* top two shelves: annual-report binders, cream labels with years */}
      {[0, 1].map((s) => {
        const base = -h + 14 + sh * (s + 1);
        return <g key={s}><rect x={-w / 2 + 14} y={base - sh + 6} width={w - 28} height={sh - 6} fill="#2a1c14" />
          {row(7, -w / 2 + 40, w / 2 - 40).map((x, i) => <g key={i}>
            <rect x={x - 21} y={base - sh * 0.86} width={42} height={sh * 0.86} fill={s ? '#2a3a5a' : '#24344e'} stroke={INK} strokeWidth={2} />
            <rect x={x - 15} y={base - sh * 0.6} width={30} height={34} fill="#ece4d0" stroke={INK} strokeWidth={1.5} />
            <text x={x} y={base - sh * 0.6 + 22} fontSize={11} fontFamily="Inter" fontWeight={900} textAnchor="middle" fill="#2a2a2a">{s ? years[(i + 3) % 7] : years[i]}</text>
            <rect x={x - 19} y={base - sh * 0.84} width={6} height={sh * 0.8} fill="#fff" opacity={0.18} />
          </g>)}
          <rect x={-w / 2 + 14} y={base} width={w - 28} height={12} fill={WALNUT} stroke={INK} strokeWidth={3} />
        </g>;
      })}
      {/* a small brass trophy on the third shelf */}
      <g transform={`translate(${w / 2 - 70} ${-h + 14 + sh * 3})`}>
        <rect x={-18} y={-12} width={36} height={12} fill={WALNUT_D} stroke={INK} strokeWidth={2} />
        <path d="M-14 -50 C-14 -24 14 -24 14 -50 Z" fill={GOLD} stroke={INK} strokeWidth={2} /><rect x={-3} y={-30} width={6} height={18} fill={GOLD} stroke={INK} strokeWidth={1.5} />
        <path d="M-14 -46 C-26 -46 -24 -32 -12 -34 M14 -46 C26 -46 24 -32 12 -34" fill="none" stroke={GOLD_D} strokeWidth={3} />
      </g>
    </g>
  );
}

/** the office cards: `far` = Omaha at golden hour (seen through the window), `main` = the wall plane */
export function OfficeSet() {
  const r = rnd(5);
  const W = WALL;
  return {
    far: (
      <g>
        <Sky tod="golden" />
        <Skyline tod="golden" kind="towers" seed={9} />
        <rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#4a5a4a" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={r() * A.W} y={A.HORIZON_Y + 10 + r() * 120} width={40 + r() * 60} height={14} fill="#6a7a5a" />)}
      </g>
    ),
    main: (
      <g>
        <Wall id="bwo" kind="stripes" c={GREEN} c2={GREEN_D} holes={[[W.window.x, W.window.y, W.window.w, W.window.h]]} wains={{ y: 520, c: WALNUT }} />
        {/* gold picture rail and crown */}
        <rect y={60} width={A.W} height={12} fill={GOLD} stroke={INK} strokeWidth={3} /><rect y={60} width={A.W} height={4} fill="#fff4c8" opacity={0.5} />
        <rect y={0} width={A.W} height={60} fill="#1e2e24" /><rect y={44} width={A.W} height={16} fill={WALNUT} stroke={INK} strokeWidth={3} />
        <WindowFrame x={W.window.x} y={W.window.y} w={W.window.w} h={W.window.h} cols={3} rows={2} c="#efe6d4" curtain="#7a2a2a" />
        <At x={W.plaque.x + W.plaque.w / 2} y={W.plaque.y}><Plaque w={W.plaque.w} h={W.plaque.h} /></At>
        <At x={W.frameL.x + W.frameL.w / 2} y={W.frameL.y}><GiltFrame w={W.frameL.w} h={W.frameL.h}><MentorPhoto w={W.frameL.w - 36} h={W.frameL.h - 36} /></GiltFrame></At>
        <At x={W.frameC.x + W.frameC.w / 2} y={W.frameC.y}><GiltFrame w={W.frameC.w} h={W.frameC.h}><FrontPage w={W.frameC.w - 36} h={W.frameC.h - 36} /></GiltFrame></At>
        <At x={W.frameR.x + W.frameR.w / 2} y={W.frameR.y}><GiltFrame w={W.frameR.w} h={W.frameR.h}><LakePhoto w={W.frameR.w - 36} h={W.frameR.h - 36} /></GiltFrame></At>
        <At x={W.pennant.x} y={W.pennant.y}><Pennant w={W.pennant.w} h={W.pennant.h} /></At>
        <At x={W.clock.x + W.clock.w / 2} y={W.clock.y + W.clock.h / 2}><Clock r={W.clock.w / 2} hh={4} mm={50} /></At>
        <At x={W.calendar.x + W.calendar.w / 2} y={W.calendar.y}><Calendar w={W.calendar.w} h={W.calendar.h} /></At>
        <At x={W.bookcase.x + W.bookcase.w / 2} y={W.bookcase.y + W.bookcase.h}><ReportCase w={W.bookcase.w} h={W.bookcase.h} /></At>
        {/* wall details: an outlet and its cord, a light switch, a thermostat */}
        <rect x={680} y={640} width={26} height={40} rx={3} fill="#efe6d4" stroke={INK} strokeWidth={2} /><circle cx={693} cy={652} r={3} fill={INK} /><circle cx={693} cy={668} r={3} fill={INK} />
        <rect x={640} y={330} width={30} height={48} rx={3} fill="#efe6d4" stroke={INK} strokeWidth={2} /><rect x={651} y={344} width={8} height={18} rx={2} fill="#c8c0b0" stroke={INK} strokeWidth={1.5} />
        <circle cx={1250} cy={480} r={22} fill="#efe6d4" stroke={INK} strokeWidth={2.5} /><circle cx={1250} cy={480} r={12} fill="none" stroke="#8a8478" strokeWidth={2} />
        <Floor kind="carpet" c="#6a2e2e" c2="#5a2626" />
        <At x={640} y={A.HORIZON_Y + 10}><Plant s={1.1} pot="#8a6a3a" seed={7} /></At>
        <Tint tod="golden" />
      </g>
    ),
  };
}

// ---- world props (true size: 270 px = 1 m) ---------------------------------------------------------------------
export const DESK = { w: 520, h: 205 }; // 1.93 m wide, 0.76 m high
/** bottom-centre: the executive desk seen from the front: a solid raised-panel front (so no legs show), walnut, a
 *  gold inlay line, a leather writing pad edge on the top, brass feet */
export function ExecDesk() {
  const { w, h } = DESK;
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={WALNUT} {...o} strokeWidth={4} />
      {/* three raised panels with a shaded lower edge and a lit upper edge */}
      {row(3, -w / 3, w / 3).map((x, i) => <g key={i}>
        <rect x={x - w / 7} y={-h + 46} width={(w * 2) / 7} height={h - 70} fill={WALNUT} stroke={WALNUT_D} strokeWidth={5} />
        <rect x={x - w / 7 + 6} y={-h + 52} width={(w * 2) / 7 - 12} height={5} fill="#fff" opacity={0.14} />
        <rect x={x - w / 7 + 6} y={-34} width={(w * 2) / 7 - 12} height={8} fill="#000" opacity={0.2} />
        {/* wood grain */}
        {[0, 1, 2].map((k) => <path key={k} d={`M${x - w / 8} ${-h + 70 + k * 30} C${x - 20} ${-h + 62 + k * 30} ${x + 20} ${-h + 80 + k * 30} ${x + w / 8} ${-h + 70 + k * 30}`} stroke={WALNUT_D} strokeWidth={2} fill="none" opacity={0.6} />)}
      </g>)}
      {/* the top slab, its lit lip and a gold inlay line */}
      <rect x={-w / 2 - 10} y={-h} width={w + 20} height={30} fill={WALNUT} {...o} strokeWidth={4} />
      <rect x={-w / 2 - 6} y={-h + 3} width={w + 12} height={6} fill="#fff" opacity={0.22} />
      <rect x={-w / 2} y={-h + 34} width={w} height={4} fill={GOLD} />
      <rect x={w / 2 - 40} y={-h} width={40} height={h} fill="#000" opacity={0.16} />
      {/* brass feet */}
      {[-w / 2 + 16, w / 2 - 16].map((x) => <rect key={x} x={x - 14} y={-10} width={28} height={10} fill={GOLD} stroke={INK} strokeWidth={2} />)}
    </g>
  );
}
/** bottom-centre on the desktop (y 0 = the top): what sits on his desk, left to right; all true size */
export function DeskTop() {
  return (
    <g>
      {/* a green banker's lamp */}
      <g transform="translate(-220 0)">
        <rect x={-26} y={-10} width={52} height={10} rx={3} fill={GOLD} stroke={INK} strokeWidth={2.5} />
        <rect x={-3} y={-92} width={6} height={84} fill={GOLD_D} stroke={INK} strokeWidth={1.5} />
        <path d="M-48 -92 C-48 -112 48 -112 48 -92 Z" fill="#1f6a42" stroke={INK} strokeWidth={3} /><path d="M-40 -104 C-20 -110 20 -110 40 -104" stroke="#fff" strokeWidth={3} opacity={0.35} fill="none" />
        <path d="M-48 -92 L48 -92" stroke={GOLD} strokeWidth={3} />
      </g>
      {/* a stack of newspapers, folded, the top one with a masthead */}
      <g transform="translate(-130 0)">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-46 + (i % 2) * 4} y={-8 - i * 7} width={92} height={7} fill={i % 2 ? '#e6dcc4' : '#efe6d0'} stroke={INK} strokeWidth={1.5} />)}
        <rect x={-46} y={-34} width={92} height={4} fill="#2a2a2a" opacity={0.6} />
      </g>
      {/* the nameplate, angled walnut with a brass face */}
      <g transform="translate(-20 0)">
        <path d="M-62 0 L-56 -26 L56 -26 L62 0 Z" fill={WALNUT} stroke={INK} strokeWidth={2.5} />
        <rect x={-52} y={-24} width={104} height={18} fill={GOLD} stroke={INK} strokeWidth={1.5} />
        <text x={0} y={-11} fontSize={10} fontFamily="Inter" fontWeight={900} textAnchor="middle" fill="#2a1a0a" letterSpacing={1}>WARREN E. BUFFETT</text>
      </g>
      {/* two cherry-cola cans (one opened) */}
      {[[84, 0], [104, 1]].map(([x, open]) => <g key={x} transform={`translate(${x} 0)`}>
        <rect x={-9} y={-33} width={18} height={33} rx={2} fill="#b81e2a" stroke={INK} strokeWidth={2} />
        <rect x={-9} y={-33} width={18} height={4} fill="#c8c8cc" /><rect x={-6} y={-27} width={4} height={24} fill="#fff" opacity={0.3} />
        <path d="M-9 -16 C-3 -20 3 -12 9 -16" stroke="#f4f0ea" strokeWidth={2.5} fill="none" />
        {open ? <ellipse cx={2} cy={-33} rx={4} ry={1.5} fill={INK} /> : null}
      </g>)}
      {/* an old desk phone, cream, a coiled cord */}
      <g transform="translate(176 0)">
        <path d="M-34 0 L-28 -22 L28 -22 L34 0 Z" fill="#e8e0cc" stroke={INK} strokeWidth={2.5} />
        <path d="M-36 -26 C-36 -40 36 -40 36 -26 L28 -22 L-28 -22 Z" fill="#ddd4be" stroke={INK} strokeWidth={2.5} />
        {row(3, -12, 12).map((x, i) => <rect key={i} x={x - 3} y={-14} width={6} height={5} fill="#8a8478" />)}
        <path d="M-34 -10 c-8 2 -6 8 -12 8 c-6 0 -4 -6 -10 -6" stroke={INK} strokeWidth={2} fill="none" />
      </g>
      {/* a pen cup */}
      <g transform="translate(236 0)">
        <rect x={-10} y={-26} width={20} height={26} fill={WALNUT_D} stroke={INK} strokeWidth={2} />
        <line x1={-4} y1={-26} x2={-8} y2={-44} stroke="#2a4a8a" strokeWidth={3} /><line x1={3} y1={-26} x2={6} y2={-46} stroke="#1a1a1a" strokeWidth={3} />
      </g>
    </g>
  );
}
/** bottom-centre at the seat: the high back of a tufted oxblood leather chair, seen behind him */
export function ChairBack() {
  return (
    <g>
      <path d="M-92 0 L-96 -140 C-96 -172 96 -172 96 -140 L92 0 Z" fill="#6a2424" {...o} strokeWidth={4} />
      {[0, 1].map((j) => row(4, -60, 60).map((x, i) => <g key={`${i}${j}`}><circle cx={x + (j % 2) * 10} cy={-124 + j * 56} r={4} fill="#4a1616" /><path d={`M${x + (j % 2) * 10 - 12} ${-134 + j * 56} L${x + (j % 2) * 10} ${-124 + j * 56}`} stroke="#4a1616" strokeWidth={2} /></g>))}
      <path d="M-86 -144 C-86 -164 86 -164 86 -144" stroke="#a84a44" strokeWidth={6} fill="none" opacity={0.6} />
      <rect x={62} y={-150} width={30} height={150} fill="#000" opacity={0.18} />
      {row(9, -88, 88).map((x, i) => <circle key={i} cx={x} cy={-158 + Math.abs(x) * 0.06} r={3} fill={GOLD} />)}
    </g>
  );
}
/** bottom-centre, drawn 3x (place at UNIT/3): the will, a thick cream document with a gold border, a red ribbon and a
 *  wax seal, and a gold $160B band across it. Flat gold, no glow. */
export function Will() {
  const w = 270, h = 350;
  return (
    <g transform={`translate(${-w / 2} ${-h})`}>
      <rect x={10} y={12} width={w} height={h} fill="#000" opacity={0.3} />
      {[8, 4].map((d) => <rect key={d} x={d} y={-d} width={w} height={h} fill="#e4d8bc" stroke={INK} strokeWidth={3} />)}
      <rect width={w} height={h} fill="#f2e8d0" stroke={INK} strokeWidth={4} />
      <rect x={12} y={12} width={w - 24} height={h - 24} fill="none" stroke={GOLD} strokeWidth={5} />
      <rect x={20} y={20} width={w - 40} height={h - 40} fill="none" stroke={GOLD} strokeWidth={1.5} />
      <text x={w / 2} y={62} fontSize={22} fontFamily="Georgia, serif" fontWeight={700} textAnchor="middle" fill="#2a1a0a" letterSpacing={2}>LAST WILL</text>
      <text x={w / 2} y={86} fontSize={14} fontFamily="Georgia, serif" textAnchor="middle" fill="#2a1a0a" letterSpacing={3}>AND TESTAMENT</text>
      <rect x={40} y={98} width={w - 80} height={2} fill="#2a1a0a" />
      {row(6, 196, 300).map((y, i) => <rect key={i} x={36} y={y} width={i % 3 === 2 ? w * 0.5 : w - 72} height={4} fill="#8a7a5a" opacity={0.6} />)}
      {/* the gold band with the number */}
      <rect x={-14} y={112} width={w + 28} height={66} fill={GOLD} stroke={INK} strokeWidth={4} />
      <rect x={-10} y={116} width={w + 20} height={8} fill="#fff4c8" opacity={0.55} />
      <rect x={-10} y={166} width={w + 20} height={8} fill={GOLD_D} opacity={0.6} />
      <text x={w / 2} y={162} fontSize={50} fontFamily="Inter" fontWeight={900} textAnchor="middle" fill="#2a1a0a">$160B</text>
      {/* red ribbon and the wax seal */}
      <path d={`M${w - 70} ${h - 40} l-14 54 l14 -12 l14 12 Z`} fill="#a8202a" stroke={INK} strokeWidth={2.5} />
      <path d={`M${w - 70} ${h - 40} l14 54 l14 -12 l0 -30 Z`} fill="#8a1820" stroke={INK} strokeWidth={2.5} />
      <circle cx={w - 62} cy={h - 44} r={26} fill="#b8202a" stroke={INK} strokeWidth={3} />
      <circle cx={w - 62} cy={h - 44} r={17} fill="none" stroke="#e05a5a" strokeWidth={2} />
      <text x={w - 62} y={h - 38} fontSize={18} fontFamily="Georgia, serif" fontWeight={700} textAnchor="middle" fill="#e8b0a8">WB</text>
    </g>
  );
}
/** centred, drawn 4x (place at UNIT/4): the cherry-cola can in his hand */
export function Can() {
  return (
    <g>
      <rect x={-36} y={-66} width={72} height={132} rx={8} fill="#b81e2a" stroke={INK} strokeWidth={5} />
      <rect x={-36} y={-66} width={72} height={14} rx={4} fill="#c8c8cc" stroke={INK} strokeWidth={3} />
      <rect x={-36} y={54} width={72} height={12} rx={4} fill="#b8b8bc" stroke={INK} strokeWidth={3} />
      <rect x={-26} y={-48} width={14} height={98} fill="#fff" opacity={0.3} />
      <rect x={18} y={-50} width={12} height={100} fill="#000" opacity={0.18} />
      <path d="M-36 -2 C-12 -18 12 14 36 -4" stroke="#f4f0ea" strokeWidth={8} fill="none" />
      <text x={0} y={34} fontSize={15} fontFamily="Inter" fontWeight={900} textAnchor="middle" fill="#f4f0ea">CHERRY</text>
    </g>
  );
}
