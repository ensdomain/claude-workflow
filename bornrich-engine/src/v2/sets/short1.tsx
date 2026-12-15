// Short #1 sets (2D vector, outlined, bright; night is blue, never black). Each set is depth layers; every layer's
// viewBox bottom edge stands on the floor. 1 unit = 1/300 m. Generic places and props: no logos.
import React from 'react';
import { INK, o } from '../kit';

const T = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" textAnchor="middle" {...p} />;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** a stamp: red, rotated, outlined letters (WRONG CHIP, ALONE...) */
export function Stamp({ x, y, text, rot = -10, size = 64 }: { x: number; y: number; text: string; rot?: number; size?: number }) {
  const w = text.length * size * 0.68 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={0.92}>
      <rect x={-w / 2} y={-size * 0.75} width={w} height={size * 1.5} rx={10} fill="none" stroke="#d62f2f" strokeWidth={10} />
      <T y={size * 0.36} fontWeight={900} fontSize={size} fill="#d62f2f">{text}</T>
    </g>
  );
}

// ---------------------------------------------------------------- 2026 keynote stage
/** vb 0 0 1500 1700 */
export function StageWall() {
  return (
    <g>
      <rect width={1500} height={1700} fill="#1c2a4e" />
      {range(16).map((i) => <rect key={i} x={i * 94} y={0} width={46} height={1700} fill="#22325c" />)}
      {/* the giant screen */}
      <rect x={150} y={120} width={1200} height={760} rx={16} fill="#0e1a12" {...o} strokeWidth={10} />
      <rect x={176} y={146} width={1148} height={708} fill="#13321e" />
      {range(9).map((i) => <line key={i} x1={176} y1={200 + i * 72} x2={1324} y2={200 + i * 72} stroke="#1f4a2c" strokeWidth={3} />)}
      <path d="M210 780 L380 740 L520 755 L660 680 L800 640 L930 520 L1060 470 L1180 330 L1290 220" fill="none" stroke="#7ed957" strokeWidth={14} strokeLinejoin="round" />
      <path d="M1290 220 l-48 6 l30 36 z" fill="#7ed957" />
      <T x={750} y={330} fontWeight={900} fontSize={150} fill="#ffffff">$5 TRILLION</T>
      <T x={750} y={410} fontWeight={700} fontSize={44} fill="#9fe6a0">MARKET VALUE</T>
      {/* spotlights on the truss */}
      <rect x={0} y={30} width={1500} height={36} fill="#5c6478" {...o} />
      {[200, 520, 980, 1300].map((x) => <path key={x} d={`M${x - 30} 66 L${x + 30} 66 L${x + 22} 120 L${x - 22} 120 Z`} fill="#2a2e3a" {...o} />)}
      {/* stage deck */}
      <rect x={0} y={1380} width={1500} height={320} fill="#2a3456" {...o} />
      <rect x={0} y={1380} width={1500} height={24} fill="#7ed957" />
    </g>
  );
}
/** vb 0 0 1500 360: the front rows, heads and phones held up */
export function StageCrowd() {
  return (
    <g>
      {range(14).map((i) => {
        const x = 40 + i * 106 + (i % 2) * 20, y = 170 + (i % 3) * 22;
        return (
          <g key={i}>
            <path d={`M${x - 60} 360 Q${x - 58} ${y + 70} ${x} ${y + 62} Q${x + 58} ${y + 70} ${x + 60} 360 Z`} fill={['#2b2f45', '#353a52', '#262a3c'][i % 3]} {...o} />
            <circle cx={x} cy={y + 20} r={44} fill={['#3a2a22', '#1e1a1e', '#5a3a26', '#2a2422'][i % 4]} {...o} />
            {i % 4 === 1 && <g><rect x={x + 30} y={y - 70} width={34} height={58} rx={6} fill="#14161e" {...o} strokeWidth={4} /><rect x={x + 35} y={y - 64} width={24} height={44} fill="#8fe6ff" /></g>}
          </g>
        );
      })}
    </g>
  );
}

// ---------------------------------------------------------------- Kentucky dorm bathroom, 1972
/** vb 0 0 1300 1500 */
export function BathWall() {
  return (
    <g>
      <rect width={1300} height={1500} fill="#cfe0cf" />
      {range(26).map((r) => range(23).map((c) => <rect key={`${r}_${c}`} x={c * 58} y={600 + r * 58} width={58} height={58} fill="none" stroke="#b5cbb5" strokeWidth={3} />))}
      <rect x={0} y={580} width={1300} height={22} fill="#4f7a5a" {...o} />
      {/* stalls on the left: doors, one hanging open */}
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={30 + i * 260} y={520} width={230} height={860} fill="#5f8fb0" {...o} />
          <circle cx={230 + i * 260} cy={960} r={10} fill="#c9d0d6" {...o} strokeWidth={3} />
          <rect x={30 + i * 260} y={1380} width={230} height={20} fill="none" />
        </g>
      ))}
      {/* the window high up, a buzzing tube light, the sign */}
      <rect x={640} y={160} width={300} height={200} fill="#9fd0f0" {...o} />
      <line x1={790} y1={160} x2={790} y2={360} stroke={INK} strokeWidth={5} />
      <rect x={560} y={60} width={460} height={34} rx={14} fill="#fffde0" {...o} />
      <rect x={1060} y={180} width={200} height={90} fill="#ffffff" {...o} />
      <T x={1160} y={240} fontWeight={900} fontSize={48} fill={INK}>BOYS</T>
      {/* mirror and sink on the right */}
      <rect x={1020} y={420} width={220} height={280} fill="#dff2f8" {...o} />
      <line x1={1060} y1={460} x2={1120} y2={540} stroke="#ffffff" strokeWidth={10} />
      <path d="M1010 780 L1250 780 L1230 860 L1030 860 Z" fill="#f4f4f0" {...o} />
      <rect x={1110} y={860} width={40} height={320} fill="#e8e8e2" {...o} />
      {/* chore chart */}
      <rect x={640} y={460} width={300} height={360} fill="#fffaf0" {...o} />
      <T x={790} y={510} fontWeight={900} fontSize={36} fill={INK}>CHORES</T>
      {['SWEEP', 'TRASH', 'TOILETS'].map((s, i) => (
        <g key={s}>
          <T x={740} y={580 + i * 80} fontWeight={700} fontSize={30} fill="#4a4a4a">{s}</T>
          {i === 2 && <T x={870} y={580 + i * 80} fontWeight={900} fontSize={30} fill="#d62f2f">YOU</T>}
        </g>
      ))}
    </g>
  );
}
/** vb 0 0 420 520: the toilet the kid scrubs (stands at his z) */
export function Toilet() {
  return (
    <g>
      <rect x={150} y={20} width={210} height={190} rx={14} fill="#fbfbf8" {...o} />
      <path d="M110 240 Q110 210 150 210 L360 210 Q400 210 400 240 L380 330 Q360 380 300 390 L290 510 L190 510 L180 390 Q120 380 110 330 Z" fill="#fbfbf8" {...o} />
      <ellipse cx={255} cy={250} rx={120} ry={30} fill="#d7ecf2" {...o} strokeWidth={4} />
      <path d="M70 470 q20 -30 40 0 q20 -30 40 0" fill="none" stroke="#7fc8e0" strokeWidth={6} />
    </g>
  );
}
/** vb 0 0 300 260: bucket with suds */
export function Bucket() {
  return (
    <g>
      <path d="M40 80 L260 80 L240 255 L60 255 Z" fill="#e8c34a" {...o} />
      {[80, 130, 180, 220].map((x, i) => <circle key={x} cx={x} cy={74 - (i % 2) * 12} r={26} fill="#ffffff" {...o} strokeWidth={3} />)}
    </g>
  );
}

// ---------------------------------------------------------------- airport gate, 1972
/** vb 0 0 1400 1500 */
export function GateWall() {
  return (
    <g>
      <rect width={1400} height={1500} fill="#e6dccb" />
      {/* the big window, a plane on the tarmac */}
      <rect x={60} y={260} width={1280} height={760} fill="#8cc8ec" {...o} strokeWidth={8} />
      <rect x={60} y={800} width={1280} height={220} fill="#9aa1a8" />
      <line x1={60} y1={800} x2={1340} y2={800} stroke={INK} strokeWidth={4} />
      {range(5).map((i) => <line key={i} x1={60 + i * 320} y1={260} x2={60 + i * 320} y2={1020} stroke="#d8d2c4" strokeWidth={18} />)}
      <g transform="translate(700 700)">
        <path d="M-420 20 Q-430 -40 -360 -50 L360 -50 Q460 -40 480 10 Q460 50 360 50 L-360 50 Q-420 50 -420 20 Z" fill="#fbfbf8" {...o} />
        <path d="M-330 -50 L-380 -190 L-290 -190 L-220 -50 Z" fill="#d62f2f" {...o} />
        <path d="M-60 20 L-200 140 L-110 140 L80 20 Z" fill="#e2e2dc" {...o} />
        {range(14).map((i) => <circle key={i} cx={-280 + i * 44} cy={-10} r={11} fill="#3a5a7a" />)}
        <rect x={-430} y={-6} width={910} height={14} fill="#d62f2f" />
      </g>
      {/* departures board */}
      <rect x={380} y={40} width={640} height={190} fill="#1c1c22" {...o} />
      <T x={700} y={96} fontWeight={900} fontSize={34} fill="#ffd34a">DEPARTURES</T>
      <T x={700} y={150} fontWeight={700} fontSize={32} fill="#ffffff">BANGKOK → SEATTLE</T>
      <T x={700} y={198} fontWeight={700} fontSize={28} fill="#7ed957">BOARDING</T>
      {/* clock */}
      <circle cx={180} cy={140} r={70} fill="#fffdf6" {...o} strokeWidth={7} />
      <line x1={180} y1={140} x2={180} y2={95} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <line x1={180} y1={140} x2={215} y2={150} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <rect x={0} y={1180} width={1400} height={320} fill="#b9ad98" />
    </g>
  );
}
/** vb 0 0 1400 330: a row of gate seats behind the kid */
export function GateSeats() {
  return (
    <g>
      <rect x={40} y={250} width={1320} height={24} fill="#8b939a" {...o} />
      {range(8).map((i) => (
        <g key={i}>
          <rect x={60 + i * 162} y={60} width={140} height={170} rx={20} fill="#e07a3a" {...o} />
          <rect x={60 + i * 162} y={200} width={140} height={50} rx={10} fill="#c8642c" {...o} />
          <rect x={120 + i * 162} y={274} width={20} height={56} fill="#6f7780" />
        </g>
      ))}
    </g>
  );
}
/** vb 0 0 300 300: a big old suitcase with travel stickers */
export function Suitcase() {
  return (
    <g>
      <path d="M110 40 L110 10 L190 10 L190 40" fill="none" {...o} strokeWidth={10} />
      <rect x={20} y={40} width={260} height={240} rx={18} fill="#8a5a34" {...o} />
      <rect x={20} y={130} width={260} height={18} fill="#5e3a20" />
      <circle cx={90} cy={90} r={30} fill="#ffd34a" {...o} strokeWidth={4} />
      <rect x={170} y={180} width={80} height={60} rx={6} fill="#7fc8e0" {...o} strokeWidth={4} transform="rotate(-10 210 210)" />
      <rect x={40} y={280} width={30} height={16} fill={INK} /><rect x={230} y={280} width={30} height={16} fill={INK} />
    </g>
  );
}

// ---------------------------------------------------------------- the Kentucky school, outside
/** vb 0 0 1500 1500 */
export function SchoolWall() {
  return (
    <g>
      <rect width={1500} height={1500} fill="#a8d4ee" />
      <path d="M0 760 Q250 560 520 700 Q760 520 1040 690 Q1280 560 1500 680 L1500 1500 L0 1500 Z" fill="#6f9a5a" />
      <path d="M0 860 Q300 720 640 840 Q980 720 1500 820 L1500 1500 L0 1500 Z" fill="#5a8a4a" />
      {/* brick building */}
      <rect x={260} y={420} width={980} height={720} fill="#b0533a" {...o} />
      {range(16).map((r) => <line key={r} x1={260} y1={440 + r * 44} x2={1240} y2={440 + r * 44} stroke="#9a4430" strokeWidth={3} />)}
      <path d="M220 430 L750 220 L1280 430 Z" fill="#5a4a46" {...o} />
      {range(2).map((r) => range(6).map((c) => (
        <g key={`${r}${c}`}>
          <rect x={320 + c * 150} y={520 + r * 230} width={90} height={140} fill="#fff4c8" {...o} />
          <line x1={365 + c * 150} y1={520 + r * 230} x2={365 + c * 150} y2={660 + r * 230} stroke={INK} strokeWidth={4} />
        </g>
      )))}
      <rect x={690} y={960} width={120} height={180} fill="#4a2e22" {...o} />
      <rect x={460} y={330} width={580} height={70} fill="#fffaf0" {...o} />
      <T x={750} y={378} fontWeight={900} fontSize={34} fill={INK}>BAPTIST INSTITUTE</T>
      {/* a flagpole, trees */}
      <line x1={1340} y1={1140} x2={1340} y2={500} stroke="#8b939a" strokeWidth={10} />
      <path d="M1340 510 L1450 540 L1340 570 Z" fill="#d62f2f" {...o} strokeWidth={4} />
      {[110, 170].map((x, i) => <g key={x}><rect x={x - 12} y={900} width={24} height={240} fill="#6a4630" {...o} /><circle cx={x} cy={840 - i * 40} r={110} fill="#3f7a3a" {...o} /></g>)}
      <rect x={0} y={1140} width={1500} height={360} fill="#c9b48a" />
    </g>
  );
}
/** vb 0 0 1500 300: a chain-link fence in front */
export function Fence() {
  return (
    <g>
      {range(7).map((i) => <rect key={i} x={i * 250} y={20} width={16} height={280} fill="#8b939a" {...o} strokeWidth={4} />)}
      <line x1={0} y1={30} x2={1500} y2={30} stroke="#8b939a" strokeWidth={10} />
      {range(60).map((i) => <line key={i} x1={i * 26} y1={40} x2={i * 26 + 120} y2={300} stroke="#9aa1a8" strokeWidth={3} />)}
      {range(60).map((i) => <line key={`b${i}`} x1={i * 26 + 120} y1={40} x2={i * 26} y2={300} stroke="#9aa1a8" strokeWidth={3} />)}
    </g>
  );
}

// ---------------------------------------------------------------- the office at night, 1996
/** vb 0 0 1400 1500 */
export function OfficeWall() {
  return (
    <g>
      <rect width={1400} height={1500} fill="#3f5a8a" />
      {/* the night window: city lights */}
      <rect x={80} y={180} width={560} height={560} fill="#1f2c56" {...o} />
      {range(5).map((i) => <rect key={i} x={100 + i * 106} y={420 - (i % 3) * 80} width={86} height={320 + (i % 3) * 80} fill="#2c3a68" />)}
      {range(40).map((i) => <rect key={i} x={112 + (i % 10) * 52} y={460 + Math.floor(i / 10) * 60} width={16} height={22} fill={(i * 7) % 5 < 2 ? '#ffd76e' : '#24305a'} />)}
      <circle cx={560} cy={250} r={30} fill="#f4eccc" />
      {/* whiteboard with a chip sketch and a falling arrow */}
      <rect x={720} y={160} width={600} height={380} fill="#fbfbf8" {...o} />
      <rect x={780} y={220} width={160} height={160} fill="none" stroke="#2a5ad6" strokeWidth={6} />
      <path d="M1000 240 L1080 300 L1140 280 L1260 460" fill="none" stroke="#d62f2f" strokeWidth={10} strokeLinejoin="round" />
      <path d="M1260 460 l-40 -10 l26 -32 z" fill="#d62f2f" />
      <T x={1020} y={500} fontWeight={900} fontSize={34} fill="#d62f2f">CASH: ↓↓↓</T>
      {/* the wall calendar, 30 days */}
      <rect x={760} y={640} width={360} height={430} fill="#fffaf0" {...o} />
      <rect x={760} y={640} width={360} height={90} fill="#d62f2f" {...o} />
      <T x={940} y={702} fontWeight={900} fontSize={44} fill="#ffffff">CASH LEFT</T>
      <T x={940} y={940} fontWeight={900} fontSize={210} fill="#d62f2f">30</T>
      <T x={940} y={1040} fontWeight={900} fontSize={50} fill={INK}>DAYS</T>
      <rect x={0} y={1160} width={1400} height={340} fill="#3a3f52" />
    </g>
  );
}
/** vb 0 0 1400 520: a desk with a CRT and a tower of returned boxes */
export function OfficeDesk() {
  return (
    <g>
      <rect x={60} y={250} width={760} height={34} fill="#9a6a44" {...o} />
      <rect x={90} y={284} width={30} height={236} fill="#7a5034" /><rect x={760} y={284} width={30} height={236} fill="#7a5034" />
      <rect x={180} y={60} width={250} height={190} rx={14} fill="#d8d2c4" {...o} />
      <rect x={204} y={84} width={202} height={140} fill="#1b3a2a" />
      <T x={305} y={168} fontWeight={900} fontSize={40} fill="#7ed957">ERROR</T>
      <rect x={480} y={170} width={70} height={80} fill="#fffdf6" {...o} strokeWidth={4} />
      <path d="M560 170 q-10 -30 4 -50" fill="none" stroke="#c9c2b6" strokeWidth={6} />
      {range(3).map((r) => range(3 - r).map((c) => (
        <g key={`${r}${c}`}>
          <rect x={900 + c * 150 + r * 75} y={380 - r * 120} width={140} height={116} fill="#e8d6b0" {...o} />
          <T x={970 + c * 150 + r * 75} y={448 - r * 120} fontWeight={900} fontSize={26} fill="#d62f2f">RETURNED</T>
        </g>
      )))}
    </g>
  );
}

// ---------------------------------------------------------------- the Tokyo boardroom
/** vb 0 0 1500 1500 */
export function BoardWall() {
  return (
    <g>
      <rect width={1500} height={1500} fill="#e9e2d2" />
      <rect x={100} y={140} width={1300} height={720} fill="#bfe2f4" {...o} strokeWidth={8} />
      <path d="M520 860 L760 430 L1000 860 Z" fill="#8aa6c8" />
      <path d="M690 556 L760 430 L830 556 Q800 540 760 560 Q720 540 690 556 Z" fill="#ffffff" />
      {range(12).map((i) => <rect key={i} x={110 + i * 108} y={860 - 120 - (i % 4) * 60} width={84} height={120 + (i % 4) * 60} fill={i % 2 ? '#6e86a8' : '#7c94b6'} />)}
      {range(4).map((i) => <line key={i} x1={100 + i * 433} y1={140} x2={100 + i * 433} y2={860} stroke="#d8d2c4" strokeWidth={16} />)}
      <rect x={640} y={40} width={220} height={70} fill="#ffffff" {...o} />
      <T x={750} y={90} fontWeight={900} fontSize={40} fill={INK}>TOKYO</T>
      <rect x={0} y={960} width={1500} height={540} fill="#7a5a44" />
    </g>
  );
}
/** vb 0 0 1500 420: the long table with name plates, water, a contract */
export function BoardTable() {
  return (
    <g>
      <path d="M40 160 L1460 160 L1500 230 L0 230 Z" fill="#5a3a26" {...o} />
      <rect x={0} y={230} width={1500} height={190} fill="#4a2e1e" {...o} />
      {[300, 750, 1200].map((x) => (
        <g key={x}>
          <rect x={x - 50} y={130} width={100} height={30} fill="#f4eee0" {...o} strokeWidth={4} />
          <path d={`M${x + 110} 160 L${x + 104} 92 L${x + 140} 92 L${x + 134} 160 Z`} fill="#cfeaf4" opacity={0.9} {...o} strokeWidth={4} />
        </g>
      ))}
      <g transform="rotate(-4 560 150)">
        <rect x={500} y={118} width={150} height={44} fill="#fffdf6" {...o} strokeWidth={4} />
        <T x={575} y={150} fontWeight={900} fontSize={22} fill={INK}>CONTRACT</T>
      </g>
    </g>
  );
}

// ---------------------------------------------------------------- the server room, AI
/** vb 0 0 1500 1500 */
export function ServerWall() {
  return (
    <g>
      <rect width={1500} height={1500} fill="#1d3a3a" />
      {range(6).map((i) => (
        <g key={i}>
          <rect x={40 + i * 245} y={240} width={210} height={980} fill="#2a2e3a" {...o} />
          {range(16).map((r) => (
            <g key={r}>
              <rect x={56 + i * 245} y={262 + r * 60} width={178} height={46} fill="#353a4a" {...o} strokeWidth={3} />
              <circle cx={80 + i * 245} cy={285 + r * 60} r={6} fill={(r + i) % 3 ? '#7ed957' : '#ffd34a'} />
              <circle cx={100 + i * 245} cy={285 + r * 60} r={6} fill={(r * i) % 4 ? '#7ed957' : '#5ac8f0'} />
              <rect x={130 + i * 245} y={280} width={0} height={0} />
            </g>
          ))}
        </g>
      ))}
      {/* a neural-net banner above */}
      <rect x={300} y={50} width={900} height={150} rx={12} fill="#0f2222" {...o} />
      {range(4).map((c) => range(3).map((r) => <circle key={`${c}${r}`} cx={420 + c * 220} cy={90 + r * 36} r={12} fill={['#7ed957', '#5ac8f0', '#ffd34a', '#ff7a8a'][c]} />))}
      {range(3).map((c) => range(3).map((r) => range(3).map((q) => <line key={`${c}${r}${q}`} x1={420 + c * 220} y1={90 + r * 36} x2={640 + c * 220} y2={90 + q * 36} stroke="#3a6a6a" strokeWidth={3} />)))}
      <rect x={0} y={1220} width={1500} height={280} fill="#2a3a44" />
    </g>
  );
}

// ---------------------------------------------------------------- the end card
/** vb 0 0 1300 1500 */
export function EndWall() {
  return (
    <g>
      <rect width={1300} height={1500} fill="#132a1a" />
      {range(14).map((i) => <rect key={i} x={i * 100} y={0} width={50} height={1500} fill="#16301e" />)}
      {[[160, 300, -20], [1110, 360, 25], [240, 780, 15], [1060, 860, -15], [120, 1100, 30], [1180, 1160, -30]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x={-110} y={-50} width={220} height={100} rx={8} fill="#4f8f3a" {...o} />
          <rect x={-98} y={-38} width={196} height={76} fill="none" stroke="#a9dc86" strokeWidth={4} />
          <ellipse rx={28} ry={34} fill="#a9dc86" />
          <T y={14} fontWeight={900} fontSize={40} fill="#2f6a24">$</T>
        </g>
      ))}
      <rect x={0} y={1240} width={1300} height={260} fill="#0e2014" />
    </g>
  );
}
