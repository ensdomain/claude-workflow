// Buffett will Short, scenes 2-5: the props and the vault. All original drawings, flat colour (no glow), inked,
// 4-pass detail. Drawn larger than life where noted (placed with a matching unit in the film).
import React from 'react';
import { ANCHORS as A, row } from '../anchors';
import { INK, o } from '../kit';
import { rnd } from '../lib/room';

const Tx = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" fontWeight={900} textAnchor="middle" {...p} />;
const GOLD = '#c9a24a', GOLD_D = '#8a6a26', MONEY = '#5a9a5a', MONEY_D = '#3a6a3e';

/** the payout rows, in the order the voice reads them */
export const ROWS: { who: string; name: string; amt: string; red?: boolean }[] = [
  { who: 'ASSISTANT', name: 'DEBBIE B.', amt: '$3,000,000' },
  { who: 'CFO', name: 'MARC H.', amt: '$2,000,000' },
  { who: 'HQ STAFF', name: 'EVERY ONE', amt: '$100,000+' },
  { who: 'NEW CEO', name: 'GREG ABEL', amt: '$0', red: true },
];
/** centred, 700 x 980: a dark "receipt" of the will's payouts; rows up to `n` shown, row `n` lit */
export function Receipt({ n }: { n: number }) {
  const w = 700, h = 980;
  return (
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      <rect x={14} y={18} width={w} height={h} fill="#000" opacity={0.35} />
      <path d={`M0 0 H${w} V${h - 20} ${row(15, w, 0).map((x, i) => `L${x} ${h - (i % 2 ? 20 : 0)}`).join(' ')} Z`} fill="#1c2024" {...o} strokeWidth={6} />
      <rect x={10} y={10} width={w - 20} height={10} fill="#fff" opacity={0.08} />
      <Tx x={w / 2} y={86} fontSize={44} fill="#f2ede2" letterSpacing={4}>THE WILL</Tx>
      <Tx x={w / 2} y={128} fontSize={22} fill="#9aa4a0" fontWeight={700} letterSpacing={6}>WHO GETS WHAT</Tx>
      <path d={`M40 160 H${w - 40}`} stroke="#4a5450" strokeWidth={3} strokeDasharray="12 10" />
      {ROWS.map((r, i) => {
        if (i > n) return null;
        const y = 190 + i * 170, lit = i === n;
        const c = r.red ? '#ff3a3a' : '#2ee87a';
        return (
          <g key={i}>
            {lit && <rect x={26} y={y - 10} width={w - 52} height={150} rx={14} fill={r.red ? '#4a1416' : '#123a24'} stroke={c} strokeWidth={5} />}
            <text x={52} y={y + 46} fontSize={34} fontFamily="Inter" fontWeight={900} fill="#f2ede2" letterSpacing={2}>{r.who}</text>
            <text x={52} y={y + 86} fontSize={24} fontFamily="Inter" fontWeight={700} fill="#9aa4a0" letterSpacing={3}>{r.name}</text>
            <text x={w - 52} y={y + 74} fontSize={r.red ? 84 : 56} fontFamily="Inter" fontWeight={900} textAnchor="end" fill={lit || r.red ? c : '#c8d0cc'}>{r.amt}</text>
            <path d={`M40 ${y + 146} H${w - 40}`} stroke="#3a4440" strokeWidth={2} strokeDasharray="8 8" />
          </g>
        );
      })}
      <Tx x={w / 2} y={h - 60} fontSize={22} fill="#5a6460" fontWeight={700} letterSpacing={5}>OMAHA · NEBRASKA</Tx>
    </g>
  );
}
/** centred: a red rubber stamp, rotated, with a worn double border */
export function Stamp({ text, size = 120, rot = -12, c = '#d8262a' }: { text: string; size?: number; rot?: number; c?: string }) {
  const w = text.length * size * 0.66 + 80, h = size * 1.3;
  return (
    <g transform={`rotate(${rot})`} opacity={0.94}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none" stroke={c} strokeWidth={14} />
      <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={8} fill="none" stroke={c} strokeWidth={5} />
      <Tx x={0} y={size * 0.36} fontSize={size} fill={c} letterSpacing={4}>{text}</Tx>
      {Array.from({ length: 18 }, (_, i) => { const r = rnd(i + 3); return <circle key={i} cx={(r() - 0.5) * w} cy={(r() - 0.5) * h} r={3 + r() * 6} fill="#f4efe4" opacity={0.7} />; })}
    </g>
  );
}
/** centred, 300 x 130: an original banknote (no real currency): green, a big 100, a laurel medallion, a serial */
export function Bill() {
  const w = 300, h = 130;
  return (
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      <rect width={w} height={h} rx={6} fill="#b8d8a8" stroke={INK} strokeWidth={4} />
      <rect x={8} y={8} width={w - 16} height={h - 16} rx={4} fill="none" stroke={MONEY_D} strokeWidth={3} />
      <ellipse cx={w / 2} cy={h / 2} rx={40} ry={46} fill="#9ac08a" stroke={MONEY_D} strokeWidth={3} />
      <path d={`M${w / 2 - 22} ${h / 2 + 30} C${w / 2 - 40} ${h / 2} ${w / 2 - 30} ${h / 2 - 30} ${w / 2 - 10} ${h / 2 - 36} M${w / 2 + 22} ${h / 2 + 30} C${w / 2 + 40} ${h / 2} ${w / 2 + 30} ${h / 2 - 30} ${w / 2 + 10} ${h / 2 - 36}`} stroke={MONEY_D} strokeWidth={3} fill="none" />
      <Tx x={w / 2} y={h / 2 + 14} fontSize={38} fill={MONEY_D}>$</Tx>
      <Tx x={44} y={46} fontSize={30} fill={MONEY_D}>100</Tx><Tx x={w - 44} y={h - 22} fontSize={30} fill={MONEY_D}>100</Tx>
      <text x={w - 22} y={36} fontSize={13} fontFamily="Inter" fontWeight={700} textAnchor="end" fill={MONEY_D}>OB 0420 1965</text>
      <rect x={6} y={6} width={w - 12} height={6} fill="#fff" opacity={0.3} />
    </g>
  );
}
/** bottom-centre, drawn 2x (place at UNIT/2): a first-aid briefcase with a $20M tag and a "28 PEOPLE" luggage label */
export function MedCase() {
  const w = 300, h = 210;
  return (
    <g>
      <ellipse cx={0} cy={-4} rx={w * 0.56} ry={14} fill="#000" opacity={0.3} />
      <path d={`M-50 ${-h - 4} V${-h - 40} H50 V${-h - 4}`} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
      <path d={`M-50 ${-h - 4} V${-h - 40} H50 V${-h - 4}`} fill="none" stroke="#e8e4dc" strokeWidth={7} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={18} fill="#f2efe8" {...o} strokeWidth={6} />
      <rect x={-w / 2 + 8} y={-h + 8} width={w - 16} height={10} rx={5} fill="#fff" opacity={0.7} />
      <rect x={w / 2 - 40} y={-h + 12} width={30} height={h - 24} fill="#000" opacity={0.08} />
      <rect x={-w / 2} y={-h * 0.55} width={w} height={10} fill="#c8c0b0" stroke={INK} strokeWidth={2} />
      <path d={`M-20 ${-h + 40} h40 v40 h40 v40 h-40 v40 h-40 v-40 h-40 v-40 h40 Z`} fill="#d8262a" stroke={INK} strokeWidth={4} />
      {[-w / 2 + 30, w / 2 - 30].map((x) => <rect key={x} x={x - 16} y={-h * 0.6} width={32} height={20} rx={4} fill={GOLD} stroke={INK} strokeWidth={2.5} />)}
      {/* the money tag hanging off the handle */}
      <g transform={`translate(64 ${-h - 30}) rotate(14)`}>
        <path d="M0 0 L20 40" stroke={INK} strokeWidth={3} />
        <rect x={6} y={36} width={120} height={64} rx={8} fill={GOLD} stroke={INK} strokeWidth={4} />
        <circle cx={20} cy={50} r={6} fill="#f2efe8" stroke={INK} strokeWidth={2} />
        <Tx x={70} y={84} fontSize={36} fill="#2a1a0a">$20M</Tx>
      </g>
      <g transform={`translate(-120 ${-h * 0.25}) rotate(-8)`}>
        <rect x={-6} y={0} width={150} height={44} rx={6} fill="#efe6d4" stroke={INK} strokeWidth={3} />
        <Tx x={69} y={31} fontSize={24} fill="#2a2a2a">28 PEOPLE</Tx>
      </g>
    </g>
  );
}
/** bottom-centre at table height, true size: the near edge of a green-felt bridge table, cards fanned, a score pad,
 *  a short stack of gold coins */
export function BridgeTable({ w = 600 }: { w?: number }) {
  return (
    <g>
      <rect x={-w / 2} y={-14} width={w} height={210} fill="#5a3822" {...o} strokeWidth={4} />
      {row(4, -w / 2 + 60, w / 2 - 60).map((x, i) => <rect key={i} x={x - 50} y={20} width={100} height={150} fill="none" stroke="#3e2616" strokeWidth={4} />)}
      <rect x={-w / 2 - 12} y={-34} width={w + 24} height={30} rx={8} fill="#2a6a44" {...o} strokeWidth={4} />
      <rect x={-w / 2 - 6} y={-32} width={w + 12} height={6} fill="#fff" opacity={0.18} />
      <rect x={-w / 2 - 12} y={-6} width={w + 24} height={8} fill="#8a6a26" stroke={INK} strokeWidth={2} />
      {/* fanned cards on the near edge */}
      {[-14, -5, 4, 13].map((r, i) => <g key={i} transform={`translate(${-160 + i * 6} -34) rotate(${r})`}><rect x={-16} y={-46} width={32} height={46} rx={3} fill="#f8f6f0" stroke={INK} strokeWidth={2} /><text x={-10} y={-32} fontSize={11} fontFamily="Inter" fontWeight={900} fill={i % 2 ? '#c8262a' : '#1a1a1a'}>{['A', 'K', 'Q', 'J'][i]}</text></g>)}
      {/* score pad and pencil */}
      <g transform="translate(40 -34)"><rect x={-30} y={-10} width={60} height={10} fill="#f4efe4" stroke={INK} strokeWidth={2} /><line x1={-26} y1={-14} x2={20} y2={-20} stroke="#e8b84a" strokeWidth={4} /></g>
      {/* gold coins */}
      <g transform="translate(170 -34)">{[0, 1, 2, 3].map((k) => <ellipse key={k} cx={0} cy={-5 - k * 6} rx={18} ry={6} fill={GOLD} stroke={INK} strokeWidth={2} />)}</g>
    </g>
  );
}
/** the vault: FAR = the round vault door and steel walls; the money mountain is its own card */
export function VaultWall() {
  const r = rnd(4);
  return (
    <g>
      <rect width={A.W} height={A.H} fill="#3a4a44" />
      {row(13, 0, A.W).map((x, i) => <rect key={i} x={x - 2} y={0} width={4} height={A.H} fill="#2e3c38" />)}
      {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={(i % 24) * 80 + 40} cy={Math.floor(i / 24) * 150 + 60} r={4} fill="#5a6a64" />)}
      {/* the open vault door, left */}
      <g transform="translate(330 420)">
        <circle r={300} fill="#8a949a" {...o} strokeWidth={8} /><circle r={250} fill="#6a747a" stroke={INK} strokeWidth={5} />
        <circle r={70} fill="#b8c0c4" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos((k * Math.PI) / 3) * 160} y2={Math.sin((k * Math.PI) / 3) * 160} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
        {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={Math.cos((k * Math.PI) / 3) * 160} cy={Math.sin((k * Math.PI) / 3) * 160} r={16} fill={GOLD} stroke={INK} strokeWidth={3} />)}
        <path d="M-210 -150 A250 250 0 0 1 150 -200" stroke="#fff" strokeWidth={10} opacity={0.25} fill="none" />
      </g>
      {/* deposit boxes, right */}
      {Array.from({ length: 36 }, (_, i) => { const x = 1180 + (i % 6) * 120, y = 120 + Math.floor(i / 6) * 100; return <g key={i}><rect x={x} y={y} width={110} height={90} fill="#9aa2a6" stroke={INK} strokeWidth={3} /><circle cx={x + 55} cy={y + 45} r={8} fill={GOLD} stroke={INK} strokeWidth={2} /><rect x={x + 40} y={y + 12} width={30} height={10} fill="#efe6d4" /><rect x={x + 4} y={y + 4} width={102} height={5} fill="#fff" opacity={0.3} /></g>; })}
      <rect y={A.HORIZON_Y} width={A.W} height={A.H - A.HORIZON_Y} fill="#5a5450" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={r() * A.W} y={A.HORIZON_Y + 20 + r() * 300} width={120} height={4} fill="#4a4440" />)}
    </g>
  );
}
/** bottom-centre, 1400 x 1100: a mountain of banded cash bundles with a $157B flag on top */
export function MoneyMountain() {
  const r = rnd(12);
  const bundles: React.ReactNode[] = [];
  for (let j = 0; j < 22; j++) {
    const yy = -40 - j * 44, half = 640 * (1 - j / 23);
    for (let x = -half; x < half; x += 104) {
      const xx = x + (r() - 0.5) * 20, rot = (r() - 0.5) * 8;
      bundles.push(<g key={`${j},${x}`} transform={`translate(${xx} ${yy}) rotate(${rot})`}>
        <rect x={-52} y={-22} width={104} height={44} rx={4} fill={r() < 0.5 ? MONEY : '#6aaa66'} stroke={INK} strokeWidth={3} />
        <rect x={-10} y={-22} width={20} height={44} fill="#e8dcb8" stroke={INK} strokeWidth={2} />
        <rect x={-48} y={-18} width={30} height={5} fill="#fff" opacity={0.3} />
      </g>);
    }
  }
  return (
    <g>
      {bundles}
      <g transform="translate(0 -1010)">
        <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={10} />
        <path d="M0 -160 L230 -120 L0 -80 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
        <Tx x={96} y={-108} fontSize={36} fill="#2a1a0a">$157B</Tx>
      </g>
    </g>
  );
}
/** centred: a padlock, red (locked) or green (open) */
export function Padlock({ open }: { open?: boolean }) {
  const c = open ? '#2ec86a' : '#d8262a';
  return (
    <g>
      <path d={open ? 'M-40 -40 V-90 C-40 -140 40 -140 40 -90 V-80' : 'M-40 -40 V-90 C-40 -140 40 -140 40 -90 V-40'} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" transform={open ? 'translate(0 -30)' : undefined} />
      <path d={open ? 'M-40 -40 V-90 C-40 -140 40 -140 40 -90 V-80' : 'M-40 -40 V-90 C-40 -140 40 -140 40 -90 V-40'} fill="none" stroke="#b8c0c4" strokeWidth={14} strokeLinecap="round" transform={open ? 'translate(0 -30)' : undefined} />
      <rect x={-70} y={-50} width={140} height={120} rx={18} fill={c} {...o} strokeWidth={6} />
      <rect x={-60} y={-42} width={120} height={10} rx={5} fill="#fff" opacity={0.3} />
      <circle cx={0} cy={0} r={14} fill={INK} /><rect x={-5} y={0} width={10} height={34} fill={INK} />
    </g>
  );
}
/** bottom-centre, 360 x 640: an hourglass in a walnut frame, sand running, a 2034 plate on its base */
export function Hourglass({ k = 0.5 }: { k?: number }) {
  const top = 150 * (1 - k), bot = 150 * k;
  return (
    <g>
      <rect x={-170} y={-40} width={340} height={40} fill="#5a3822" {...o} strokeWidth={5} />
      <rect x={-170} y={-640} width={340} height={40} fill="#5a3822" {...o} strokeWidth={5} />
      {[-140, 140].map((x) => <rect key={x} x={x - 12} y={-600} width={24} height={560} fill="#6a4428" stroke={INK} strokeWidth={4} />)}
      <path d="M-110 -600 C-110 -420 -14 -360 -14 -320 C-14 -280 -110 -220 -110 -40 H110 C110 -220 14 -280 14 -320 C14 -360 110 -420 110 -600 Z" fill="#dfeef2" opacity={0.85} stroke={INK} strokeWidth={5} />
      {/* sand: what's left on top, the stream, the pile below */}
      <path d={`M${-60 - top * 0.2} ${-340 - top} Q0 ${-350 - top * 1.1} ${60 + top * 0.2} ${-340 - top} L14 -330 L-14 -330 Z`} fill="#e0b860" stroke={INK} strokeWidth={2} />
      <rect x={-3} y={-330} width={6} height={290 - bot} fill="#e0b860" />
      <path d={`M-104 -40 Q0 ${-40 - bot * 1.3} 104 -40 Z`} fill="#e0b860" stroke={INK} strokeWidth={3} />
      <path d="M-90 -580 C-80 -460 -30 -400 -20 -350" stroke="#fff" strokeWidth={8} opacity={0.5} fill="none" />
      <rect x={-60} y={-32} width={120} height={26} rx={4} fill="#c9a24a" stroke={INK} strokeWidth={3} />
      <Tx x={0} y={-12} fontSize={22} fill="#2a1a0a">2034</Tx>
    </g>
  );
}
/** centred, 460 x 520: a tear-off desk calendar page, month on top, the day huge */
export function CalPage({ month, day, year }: { month: string; day: string; year: string }) {
  const w = 460, h = 520;
  return (
    <g transform={`translate(${-w / 2} ${-h / 2})`}>
      <rect x={12} y={14} width={w} height={h} fill="#000" opacity={0.3} />
      <rect width={w} height={h} rx={10} fill="#f8f4ea" {...o} strokeWidth={6} />
      <rect width={w} height={130} rx={10} fill="#c8262a" stroke={INK} strokeWidth={5} />
      {row(7, 40, w - 40).map((x, i) => <circle key={i} cx={x} cy={6} r={9} fill="#c8c8cc" stroke={INK} strokeWidth={3} />)}
      <Tx x={w / 2} y={92} fontSize={64} fill="#f8f4ea" letterSpacing={6}>{month}</Tx>
      <Tx x={w / 2} y={370} fontSize={230} fill="#1a1a1a">{day}</Tx>
      <Tx x={w / 2} y={470} fontSize={54} fill="#c8262a" letterSpacing={8}>{year}</Tx>
      <rect x={w - 18} y={130} width={18} height={h - 130} fill="#000" opacity={0.08} />
    </g>
  );
}
