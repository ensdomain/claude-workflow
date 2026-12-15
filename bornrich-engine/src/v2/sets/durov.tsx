// The messaging-app founder, 10 locations across his story and across the day. Each set: FAR card (what you see
// through the windows: sky by time of day, skyline), MAIN card (walls with real window holes, floor, furniture),
// and small world props (at true depths, so they can sit in front of people). Built from lib/room.tsx.
import React from 'react';
import { ANCHORS as A, At, row, Contact } from '../anchors';
import { INK, o } from '../kit';
import {
  Tod, TOD, Sky, Skyline, Wall, Floor, Rug, LightShape, Tint, WindowFrame, Frame, Clock, Outlet, Sconce, Bookcase, Plant,
  Desk, DeskLamp, Mug, BookStack, Radiator, Chair, rnd,
} from '../lib/room';

const Tx = (p: React.SVGProps<SVGTextElement> & { children: React.ReactNode }) => <text fontFamily="Inter" fontWeight={900} textAnchor="middle" {...p} />;
export interface SetCards { far: React.ReactElement; main: React.ReactElement; farZ?: number }

// ---- shared props -----------------------------------------------------------------------------------------
/** bottom-centre on a desk: a CRT monitor with green-on-black code (the screen is a flat light, no glow) */
function CRT() {
  return (
    <g>
      <path d="M-60 0 L-40 -40 L40 -40 L60 0 Z" fill="#cfc8b4" {...o} strokeWidth={4} />
      <rect x={-150} y={-280} width={300} height={244} rx={18} fill="#d8d2bf" {...o} />
      <rect x={110} y={-270} width={34} height={224} fill="#000" opacity={0.12} />
      <rect x={-124} y={-256} width={232} height={180} rx={14} fill="#0e1a14" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={-108 + (i % 3) * 14} y={-240 + i * 22} width={60 + ((i * 37) % 90)} height={8} fill="#5af08a" opacity={0.85} />)}
      <rect x={-118} y={-250} width={60} height={6} fill="#ffffff" opacity={0.15} />
      <circle cx={92} cy={-58} r={6} fill="#5af08a" />
      <path d="M-200 0 h170 l10 -24 h-170 Z" fill="#e4dece" {...o} strokeWidth={3} />
      {row(9, -190, -50).map((x, i) => <rect key={i} x={x} y={-18} width={12} height={6} fill="#b8b2a0" />)}
    </g>
  );
}
/** bottom-centre on a desk: an open laptop seen from its back */
function LaptopBack({ w = 220 }: { w?: number }) {
  return (
    <g>
      <rect x={-w / 2} y={-w * 0.66} width={w} height={w * 0.64} rx={6} fill="#c9ced4" {...o} strokeWidth={3} />
      <rect x={w / 2 - w * 0.12} y={-w * 0.64} width={w * 0.1} height={w * 0.6} fill="#000" opacity={0.1} />
      <circle cx={0} cy={-w * 0.34} r={w * 0.07} fill="#e4e8ec" stroke={INK} strokeWidth={2} />
      <rect x={-w / 2 - 6} y={-6} width={w + 12} height={8} rx={3} fill="#aab0b8" {...o} strokeWidth={3} />
    </g>
  );
}
/** a paper plane folded from an orange banknote (generic: no real note art) */
export function MoneyPlane() {
  return (
    <g>
      <path d="M-70 0 L70 -18 L-40 22 Z" fill="#f0a050" {...o} strokeWidth={3} />
      <path d="M-70 0 L70 -18 L-30 -6 Z" fill="#d8843a" {...o} strokeWidth={3} />
      <path d="M-40 22 L-30 -6 L-10 10 Z" fill="#c4722c" stroke={INK} strokeWidth={2} />
      <text x={2} y={6} fontFamily="Inter" fontWeight={900} fontSize={12} fill="#7a3a14" transform="rotate(-7)">5000</text>
    </g>
  );
}

// ---- 1. dorm room, St Petersburg, night ---------------------------------------------------------------------
export function DormSet(tod: Tod = 'night'): SetCards {
  const r = rnd(21);
  return {
    far: (
      <g>
        <Sky tod={tod} />
        <Skyline tod={tod} kind="classic" seed={4} />
        <rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#1a2040" />
        {Array.from({ length: 120 }, (_, i) => <circle key={i} cx={r() * A.W} cy={r() * A.H} r={2 + r() * 3} fill="#ffffff" opacity={0.7} />)}
      </g>
    ),
    main: (
      <g>
        <Wall id="dorm" kind="dots" c="#7a8a62" c2="#6a7a54" holes={[[1260, 170, 400, 360]]} />
        <WindowFrame x={1260} y={170} w={400} h={360} curtain="#8a3a3a" />
        <At x={1460} y={A.HORIZON_Y - 10}><Radiator w={320} /></At>
        <At x={250} y={A.HORIZON_Y + 30}><Bookcase w={330} h={600} seed={3} /></At>
        <At x={620} y={130}><Frame w={170} h={230} art="portrait" c="#3a2a1e" /></At>
        <At x={960} y={70}><Clock hh={2} mm={50} /></At>
        <At x={760} y={A.HORIZON_Y - 2}><Outlet plug /></At>
        <Floor kind="planks" c="#7a5a3a" c2="#5a3e28" />
        <At x={960} y={A.HORIZON_Y + 140}><Rug w={760} h={130} c="#7a2a2a" c2="#d8b070" /></At>
        <At x={960} y={A.HORIZON_Y + 50}><Contact w={560} />
          <Desk w={640} h={220} c="#6a4a2e">
            <At x={0} y={0}><CRT /></At>
            <At x={-250} y={0}><DeskLamp on /></At>
            <At x={210} y={0}><BookStack /></At>
            <At x={-170} y={0}><Mug c="#c84a3a" /></At>
            <At x={270} y={-74}><Mug /></At>
          </Desk>
        </At>
        {/* the bed's end at the right, blanket and pillow */}
        <rect x={1700} y={A.HORIZON_Y - 60} width={260} height={150} fill="#3a4a6a" {...o} />
        <rect x={1700} y={A.HORIZON_Y - 90} width={260} height={40} rx={18} fill="#e8e2d4" {...o} strokeWidth={4} />
        <Tint tod={tod} />
        {/* the monitor's light: a flat pool on the desk and wall (it reads as the only light source) */}
        <path d="M820 440 L1100 440 L1200 770 L720 770 Z" fill="#8af0b0" opacity={0.1} />
      </g>
    ),
  };
}
export function ChairBackProp() { return <Chair back c="#3a3a44" />; }

// ---- 2. lecture hall, morning -----------------------------------------------------------------------------
export function LectureSet(tod: Tod = 'morning'): SetCards {
  return {
    far: <g><Sky tod={tod} /><Skyline tod={tod} kind="classic" seed={9} /><rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#9aa4ae" /></g>,
    main: (
      <g>
        <Wall id="lect" kind="plain" c="#efe6cf" c2="#e2d6bb" wains={{ y: 500, c: '#8a5a34' }} holes={[[110, 110, 260, 400], [1550, 110, 260, 400]]} />
        <WindowFrame x={110} y={110} w={260} h={400} arch cols={2} rows={3} />
        <WindowFrame x={1550} y={110} w={260} h={400} arch cols={2} rows={3} />
        <LightShape x={380} y={160} w={160} h={420} skew={160} tod={tod} />
        {/* the chalkboard: frame, slate, chalk notes, tray */}
        <rect x={500} y={110} width={920} height={380} fill="#5a3a24" {...o} />
        <rect x={518} y={128} width={884} height={344} fill="#2f4a3c" />
        <g fill="#eef0e8" opacity={0.9}>
          <Tx x={960} y={190} fontSize={40} fill="#eef0e8">LINGUISTICS 101</Tx>
          <Tx x={700} y={270} fontSize={30} fill="#eef0e8">λόγος → logos</Tx>
          <Tx x={700} y={330} fontSize={30} fill="#eef0e8">я пишу = I write</Tx>
          <Tx x={700} y={390} fontSize={26} fill="#eef0e8">он пишет · мы пишем</Tx>
        </g>
        <g stroke="#eef0e8" strokeWidth={4} fill="none" opacity={0.85}>
          <path d="M1180 240 L1100 320 M1180 240 L1260 320 M1100 320 L1060 400 M1100 320 L1140 400 M1260 320 L1300 400" />
          <rect x={540} y={420} width={300} height={4} />
        </g>
        <rect x={500} y={486} width={920} height={20} fill="#6a4a2e" {...o} strokeWidth={4} />
        {[620, 680, 1280].map((x, i) => <rect key={i} x={x} y={476} width={30} height={10} rx={4} fill="#f6f4ee" />)}
        <At x={1480} y={20}><Clock hh={9} mm={5} r={40} /></At>
        <At x={440} y={560}><Sconce /></At><At x={1480} y={560}><Sconce /></At>
        <At x={960} y={A.HORIZON_Y - 2}><Outlet /></At>
        <Floor kind="planks" c="#9a6a40" c2="#7a5030" />
        <Tint tod={tod} />
      </g>
    ),
  };
}
/** bottom-centre: a wooden lectern */
export function Lectern() {
  return (
    <g>
      <path d="M-150 -300 L150 -300 L120 0 L-120 0 Z" fill="#8a5a34" {...o} />
      <path d="M90 -300 L150 -300 L120 0 L70 0 Z" fill="#000" opacity={0.18} />
      <path d="M-170 -330 L170 -330 L150 -296 L-150 -296 Z" fill="#a06a40" {...o} strokeWidth={4} />
      <rect x={-90} y={-240} width={180} height={120} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
      <circle cx={0} cy={-180} r={22} fill="#c8a040" {...o} strokeWidth={3} />
      <rect x={-130} y={-320} width={120} height={8} fill="#ffffff" opacity={0.3} />
    </g>
  );
}

// ---- 3. the social network's office, noon --------------------------------------------------------------
export function OfficeSet(tod: Tod = 'noon'): SetCards {
  const holes: [number, number, number, number][] = [[140, 110, 400, 470], [760, 110, 400, 470], [1380, 110, 400, 470]];
  return {
    far: (
      <g>
        <Sky tod={tod} />
        <Skyline tod={tod} kind="classic" seed={12} y={A.HORIZON_Y - 40} />
        {/* a cathedral across the avenue: colonnade, drum, dome, cross-less finial (generic) */}
        <g transform="translate(1000 700)">
          <rect x={-330} y={-200} width={660} height={200} fill="#c8bca4" {...o} strokeWidth={3} />
          {row(14, -310, 310).map((x, i) => <rect key={i} x={x - 9} y={-190} width={18} height={180} fill="#ddd2ba" stroke={INK} strokeWidth={2} />)}
          <rect x={-150} y={-330} width={300} height={130} fill="#c8bca4" {...o} strokeWidth={3} />
          <path d="M-150 -330 Q0 -520 150 -330 Z" fill="#7a8a8a" {...o} strokeWidth={3} />
          <rect x={-8} y={-470} width={16} height={40} fill="#c8a040" />
        </g>
        <rect y={A.HORIZON_Y - 40} width={A.W} height={A.H} fill="#8a8a86" />
      </g>
    ),
    main: (
      <g>
        <Wall id="office" kind="brick" c="#eeeae2" c2="#d8d2c6" holes={holes} />
        {holes.map(([x, y, w, h], i) => <WindowFrame key={i} x={x} y={y} w={w} h={h} arch cols={3} rows={3} c="#2a2a30" />)}
        <Floor kind="concrete" c="#d8d4cc" c2="#bcb6aa" />
        {holes.map(([x], i) => <LightShape key={i} x={x + 40} y={A.HORIZON_Y + 10} w={300} h={180} skew={140} tod={tod} />)}
        {/* open-plan desks: monitors, chairs, cables */}
        {[330, 960, 1590].map((x, i) => (
          <At key={i} x={x} y={A.HORIZON_Y + 40}><Contact w={420} />
            <Desk w={460} h={190} c="#e8e4dc" drawers={false}>
              {[-110, 90].map((dx, j) => (
                <g key={j} transform={`translate(${dx} 0)`}>
                  <rect x={-8} y={-40} width={16} height={40} fill="#2a2a30" /><rect x={-50} y={-6} width={100} height={6} fill="#2a2a30" />
                  <rect x={-90} y={-150} width={180} height={112} rx={6} fill="#1e2228" {...o} strokeWidth={4} />
                  <rect x={-80} y={-140} width={160} height={92} fill={j ? '#3a6aa8' : '#e8eef4'} />
                  {[0, 1, 2].map((k) => <rect key={k} x={-70} y={-130 + k * 22} width={90 - k * 20} height={8} fill={j ? '#cfe0f4' : '#5a7a9a'} />)}
                </g>
              ))}
              <At x={190} y={0}><Mug c="#4a7ab0" /></At>
            </Desk>
          </At>
        ))}
        {[645, 1275].map((x, i) => <At key={i} x={x} y={A.HORIZON_Y + 50}><Plant s={1.1} seed={i + 5} pot="#e8e4dc" /></At>)}
        {/* a whiteboard with the growth chart between the windows' tops */}
        <rect x={545} y={20} width={210} height={80} fill="#ffffff" {...o} strokeWidth={3} />
        <path d="M560 88 L610 70 L650 74 L700 44 L740 30" fill="none" stroke="#2a8a4a" strokeWidth={5} />
        <Tx x={650} y={50} fontSize={16} fill={INK}>1,000,000</Tx>
      </g>
    ),
  };
}

// ---- 4. the window and the money planes, golden hour ---------------------------------------------------
/** far card here is the dim room BEHIND him (he stands inside, framed by the facade's window) */
export function WindowSet(tod: Tod = 'golden'): SetCards {
  const T = TOD[tod];
  return {
    farZ: -2.5,
    far: (
      <g>
        <Wall id="behind" kind="stripes" c="#6a5a4a" c2="#5e4f40" bottom={A.H} />
        <At x={700} y={A.H}><Bookcase w={420} h={700} seed={8} /></At>
        <At x={1240} y={240}><Frame w={200} h={150} art="landscape" /></At>
        <rect width={A.W} height={A.H} fill="#1a1020" opacity={0.35} />
      </g>
    ),
    main: (
      <g>
        {/* a St Petersburg facade: yellow stucco, rustication, a pediment, pilasters, a wrought-iron balcony */}
        <Wall id="facade" kind="brick" c="#e6c27a" c2="#d4ac62" bottom={A.H} holes={[[700, 220, 520, 540]]} />
        <WindowFrame x={700} y={220} w={520} h={540} c="#f4ecd8" cols={2} rows={1} />
        <path d="M640 200 L960 80 L1280 200 Z" fill="#f2e6c6" {...o} />
        <path d="M700 192 L960 98 L1220 192 Z" fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
        {[600, 1320].map((x, i) => <g key={i}><rect x={x - 30} y={180} width={60} height={700} fill="#f2e6c6" {...o} strokeWidth={4} /><rect x={x - 40} y={170} width={80} height={24} fill="#f2e6c6" {...o} strokeWidth={4} /><rect x={x + 10} y={194} width={14} height={680} fill="#000" opacity={0.08} /></g>)}
        <rect x={620} y={760} width={680} height={24} fill="#f2e6c6" {...o} strokeWidth={4} />
        <g stroke={INK} strokeWidth={6} fill="none">
          <rect x={640} y={784} width={640} height={200} />
          {row(14, 660, 1260).map((x, i) => <line key={i} x1={x} y1={784} x2={x} y2={984} />)}
          {row(6, 700, 1220).map((x, i) => <circle key={i} cx={x} cy={884} r={26} />)}
        </g>
        <rect x={600} y={984} width={720} height={30} fill="#d8ccb0" {...o} strokeWidth={4} />
        {/* golden light raking across the facade: flat warm shapes, long shadow under the cornice */}
        <path d="M640 200 L1280 200 L1330 240 L690 240 Z" fill="#000" opacity={0.15} />
        <Tint tod={tod} />
      </g>
    ),
  };
}

// ---- 5. boardroom, dusk ---------------------------------------------------------------------------------
export function BoardSet(tod: Tod = 'dusk'): SetCards {
  return {
    far: <g><Sky tod={tod} /><Skyline tod={tod} kind="city" seed={15} /><rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#2a2a44" /></g>,
    main: (
      <g>
        <Wall id="board" kind="planks" c="#5a3a28" c2="#4a2e1e" holes={[[200, 120, 1520, 460]]} />
        <WindowFrame x={200} y={120} w={1520} h={460} cols={6} rows={1} c="#2a2220" blind={0.22} />
        <At x={110} y={160}><Frame w={130} h={170} art="portrait" /></At>
        <At x={1810} y={160}><Frame w={130} h={170} art="cert" c="#2a2220" /></At>
        <Floor kind="carpet" c="#3a2a3a" c2="#2a1e2a" />
        <Tint tod={tod} />
      </g>
    ),
  };
}
/** bottom-centre: the long boardroom table with glasses, folders and name plates (a world prop) */
export function BoardTable() {
  return (
    <g>
      <rect x={-760} y={-200} width={1520} height={34} rx={8} fill="#3a2418" {...o} />
      <rect x={-756} y={-196} width={1512} height={8} fill="#ffffff" opacity={0.18} />
      <rect x={-700} y={-166} width={1400} height={166} fill="#2a1a12" stroke={INK} strokeWidth={4} />
      {[-560, -180, 200, 560].map((x, i) => (
        <g key={i}>
          <rect x={x - 70} y={-214} width={120} height={14} fill={i % 2 ? '#e8e0cc' : '#3a5a8a'} stroke={INK} strokeWidth={2} />
          <path d={`M${x + 70} -200 v-40 h20 v40 Z`} fill="#cfe4f0" stroke={INK} strokeWidth={2} opacity={0.9} />
          <rect x={x - 40} y={-232} width={70} height={18} fill="#c8a040" stroke={INK} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
}

// ---- 6. airport departures, night -------------------------------------------------------------------------
export function AirportSet(tod: Tod = 'night'): SetCards {
  const r = rnd(33);
  return {
    far: (
      <g>
        <Sky tod={tod} y1={560} />
        <rect y={560} width={A.W} height={A.H} fill="#1a1e2a" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={i * 50 + 10} cy={600 + (i % 2) * 40} r={4} fill={i % 3 ? '#4a8af0' : '#f0d04a'} />)}
        {/* a parked jet: fuselage, wing, tail, cabin windows lit */}
        <g transform="translate(980 590)">
          <rect x={-420} y={-70} width={840} height={90} rx={45} fill="#d8dce4" {...o} strokeWidth={3} />
          <path d="M300 -70 L420 -230 L470 -230 L420 -40 Z" fill="#c8ccd4" {...o} strokeWidth={3} />
          <path d="M-100 0 L160 80 L230 80 L60 0 Z" fill="#b8bcc4" {...o} strokeWidth={3} />
          {row(18, -330, 300).map((x, i) => <rect key={i} x={x} y={-44} width={14} height={18} rx={6} fill={r() < 0.8 ? '#ffd98a' : '#3a4050'} />)}
          <path d="M-420 -25 Q-470 -15 -440 10" fill="#d8dce4" stroke={INK} strokeWidth={3} />
        </g>
      </g>
    ),
    main: (
      <g>
        <Wall id="air" kind="concrete" c="#c8ccd0" c2="#b4b8bc" holes={[[0, 80, A.W, 560]]} />
        <WindowFrame x={-10} y={80} w={A.W + 20} h={560} cols={8} rows={2} c="#3a4048" />
        {/* the departures board, hanging from the ceiling */}
        <g transform="translate(1380 110)">
          {[-200, 200].map((x, i) => <line key={i} x1={x} y1={-110} x2={x} y2={0} stroke={INK} strokeWidth={4} />)}
          <rect x={-300} y={0} width={600} height={300} rx={10} fill="#16181e" {...o} />
          <rect x={-288} y={12} width={576} height={50} fill="#f0c030" />
          <Tx x={0} y={48} fontSize={30} fill="#16181e">DEPARTURES</Tx>
          {[['DUBAI', '23:55', 'BOARDING', '#5af08a'], ['BERLIN', '00:20', 'ON TIME', '#e8e8e8'], ['HELSINKI', '00:45', 'ON TIME', '#e8e8e8'], ['LONDON', '01:10', 'DELAYED', '#f06a5a']].map(([c, t, s, col], i) => (
            <g key={i} fontFamily="Inter" fontWeight={700} fontSize={26}>
              {row(14, -270, 260).map((x, j) => <rect key={j} x={x - 16} y={80 + i * 54} width={32} height={40} fill="#22252c" />)}
              <text x={-270} y={110 + i * 54} fill="#f4f0e0">{c}</text>
              <text x={20} y={110 + i * 54} fill="#f4f0e0">{t}</text>
              <text x={130} y={110 + i * 54} fill={col}>{s}</text>
            </g>
          ))}
        </g>
        <rect x={160} y={30} width={260} height={64} rx={8} fill="#24406a" {...o} strokeWidth={4} />
        <Tx x={290} y={74} fontSize={34} fill="#ffffff">GATE D14</Tx>
        <Floor kind="tiles" c="#d8dade" c2="#c2c6cc" />
        {/* a row of linked seats on the left, one bag left on them */}
        <g transform={`translate(460 ${A.HORIZON_Y + 60})`}>
          {[-160, -54, 52, 158].map((x, i) => <g key={i}><rect x={x - 48} y={-150} width={96} height={90} rx={10} fill="#3a5a8a" {...o} strokeWidth={4} /><rect x={x - 50} y={-70} width={100} height={22} rx={6} fill="#2f4a74" {...o} strokeWidth={3} /></g>)}
          <rect x={-220} y={-48} width={440} height={12} fill="#8a9098" stroke={INK} strokeWidth={3} />
          {[-190, 190].map((x, i) => <rect key={i} x={x - 6} y={-36} width={12} height={36} fill="#8a9098" stroke={INK} strokeWidth={3} />)}
          <rect x={20} y={-120} width={80} height={56} rx={8} fill="#6a3a2a" {...o} strokeWidth={3} />
        </g>
        <At x={1700} y={A.HORIZON_Y + 40}><Plant s={1.2} seed={9} pot="#5a5a60" /></At>
        <Tint tod={tod} />
      </g>
    ),
  };
}
/** bottom-centre: a black rolling suitcase */
export function Suitcase() {
  return (
    <g>
      <rect x={-10} y={-300} width={8} height={120} fill="#8a9098" /><rect x={14} y={-300} width={8} height={120} fill="#8a9098" />
      <rect x={-20} y={-310} width={52} height={14} rx={6} fill="#2a2a30" {...o} strokeWidth={3} />
      <rect x={-70} y={-190} width={150} height={176} rx={16} fill="#1e1e24" {...o} />
      {[-30, 10, 50].map((x, i) => <line key={i} x1={x} y1={-180} x2={x} y2={-24} stroke="#3a3a44" strokeWidth={5} />)}
      <rect x={-60} y={-182} width={40} height={6} fill="#ffffff" opacity={0.2} />
      <circle cx={-48} cy={-6} r={10} fill="#3a3a40" stroke={INK} strokeWidth={3} /><circle cx={58} cy={-6} r={10} fill="#3a3a40" stroke={INK} strokeWidth={3} />
    </g>
  );
}

// ---- 7. Dubai office, morning -----------------------------------------------------------------------------
export function DubaiSet(tod: Tod = 'morning'): SetCards {
  return {
    far: (
      <g>
        <Sky tod={tod} />
        <rect y={A.HORIZON_Y - 120} width={A.W} height={140} fill="#3a8ab8" />
        {row(10, 60, 1860).map((x, i) => <rect key={i} x={x} y={A.HORIZON_Y - 100 + (i % 3) * 30} width={80} height={4} fill="#ffffff" opacity={0.5} />)}
        <Skyline tod={tod} kind="towers" seed={22} y={A.HORIZON_Y + 20} />
        {/* the tallest tower: a stepped needle (generic) */}
        <g transform={`translate(560 ${A.HORIZON_Y + 20})`}>
          <path d="M-70 0 L-50 -300 L-30 -300 L-24 -480 L-10 -480 L-6 -640 L0 -720 L6 -640 L10 -480 L24 -480 L30 -300 L50 -300 L70 0 Z" fill="#c8d4e0" {...o} strokeWidth={3} />
          <path d="M10 -480 L24 -480 L30 -300 L50 -300 L70 0 L20 0 Z" fill="#000" opacity={0.1} />
        </g>
        <rect y={A.HORIZON_Y + 20} width={A.W} height={A.H} fill="#d8c8a8" />
      </g>
    ),
    main: (
      <g>
        <Wall id="dubai" kind="plain" c="#f4f2ee" c2="#e8e4dc" holes={[[80, 40, 1760, 680]]} />
        <WindowFrame x={80} y={40} w={1760} h={680} cols={5} rows={1} c="#2a2a30" />
        <Floor kind="marble" c="#efebe4" c2="#cfc6b8" />
        {[300, 1000, 1600].map((x, i) => <LightShape key={i} x={x} y={A.HORIZON_Y + 10} w={280} h={300} skew={200} tod={tod} />)}
        <At x={220} y={A.HORIZON_Y + 60}><Plant s={1.5} seed={14} pot="#2a2a30" /></At>
        {/* a white origami-plane sculpture on a plinth (generic) */}
        <g transform={`translate(1680 ${A.HORIZON_Y + 60})`}>
          <rect x={-60} y={-260} width={120} height={260} fill="#ffffff" {...o} strokeWidth={4} />
          <rect x={20} y={-256} width={36} height={252} fill="#000" opacity={0.08} />
          <path d="M-90 -300 L110 -340 L-40 -262 Z" fill="#f8f8f8" {...o} strokeWidth={4} />
          <path d="M-90 -300 L110 -340 L-20 -300 Z" fill="#dfe4ea" {...o} strokeWidth={3} />
        </g>
      </g>
    ),
  };
}
/** bottom-centre: a white standing desk with a laptop (seen from the front, laptop back to us) and a cup */
export function StandingDesk() {
  return (
    <g>
      <rect x={-12} y={-270} width={24} height={270} fill="#d8d8dc" {...o} strokeWidth={3} />
      <rect x={-120} y={-12} width={240} height={12} rx={4} fill="#c8c8cc" {...o} strokeWidth={3} />
      <rect x={-260} y={-290} width={520} height={24} rx={6} fill="#ffffff" {...o} strokeWidth={4} />
      <rect x={-256} y={-286} width={510} height={6} fill="#000" opacity={0.06} />
      <At x={-40} y={-290}><LaptopBack w={100} /></At>
      <At x={190} y={-290}><g transform="scale(0.55)"><Mug c="#2a2a30" /></g></At>
    </g>
  );
}

// ---- 8. ice bath on a balcony, dawn -----------------------------------------------------------------------
export function IceSet(tod: Tod = 'dawn'): SetCards {
  return {
    far: (
      <g>
        <Sky tod={tod} />
        <rect y={A.HORIZON_Y - 160} width={A.W} height={200} fill="#6a6a9a" />
        {row(12, 40, 1880).map((x, i) => <rect key={i} x={x} y={A.HORIZON_Y - 140 + (i % 4) * 30} width={70} height={4} fill="#ffd6a0" opacity={0.6} />)}
        <Skyline tod={tod} kind="towers" seed={31} y={A.HORIZON_Y + 40} />
      </g>
    ),
    main: (
      <g>
        <Floor kind="planks" c="#a87a54" c2="#8a6040" top={A.HORIZON_Y} />
        {/* glass balustrade: steel posts, a handrail, glass panels with glints */}
        <rect y={520} width={A.W} height={220} fill="#cfe4ee" opacity={0.35} />
        {row(7, 0, A.W).map((x, i) => <g key={i}><rect x={x - 8} y={510} width={16} height={230} fill="#9aa3ab" stroke={INK} strokeWidth={3} /><path d={`M${x + 40} 720 l50 -170 h18 l-50 170 Z`} fill="#ffffff" opacity={0.35} /></g>)}
        <rect y={500} width={A.W} height={18} rx={6} fill="#b8c0c8" {...o} strokeWidth={4} />
        {/* a towel over the rail, a stool with a timer */}
        <path d="M1420 500 h150 v170 l-20 10 l-20 -10 l-20 10 l-20 -10 l-20 10 l-20 -10 l-30 10 Z" fill="#f4f0e8" {...o} strokeWidth={4} />
        {[0, 1, 2].map((i) => <line key={i} x1={1430} y1={600 + i * 20} x2={1560} y2={600 + i * 20} stroke="#4a7ab0" strokeWidth={6} />)}
        <Tint tod={tod} />
      </g>
    ),
  };
}
/** bottom-centre: a steel ice tub, water line, floating ice, a thermometer reading 1°C */
export function IceTub() {
  const r = rnd(41);
  return (
    <g>
      <path d="M-330 -280 L330 -280 L300 0 L-300 0 Z" fill="#a8b4be" {...o} />
      <path d="M220 -280 L330 -280 L300 0 L200 0 Z" fill="#000" opacity={0.15} />
      {row(4, -250, 250).map((x, i) => <line key={i} x1={x} y1={-270} x2={x * 0.92} y2={-10} stroke="#8a96a0" strokeWidth={4} />)}
      <rect x={-350} y={-300} width={700} height={30} rx={14} fill="#c8d2da" {...o} strokeWidth={4} />
      <rect x={-340} y={-296} width={300} height={6} fill="#ffffff" opacity={0.5} />
      <path d="M-330 -300 Q0 -330 330 -300" fill="#bfe6f4" opacity={0.9} stroke={INK} strokeWidth={3} />
      {Array.from({ length: 9 }, (_, i) => { const x = -300 + i * 72 + r() * 20, s = 16 + r() * 8; return <g key={i} transform={`rotate(${r() * 40 - 20} ${x} -316)`}><rect x={x - s / 2} y={-316 - s / 2} width={s} height={s} rx={4} fill="#eef8fc" {...o} strokeWidth={3} /><rect x={x - s / 2 + 4} y={-316 - s / 2 + 4} width={s / 3} height={4} fill="#ffffff" /></g>; })}
      <rect x={160} y={-230} width={110} height={60} rx={8} fill="#ffffff" {...o} strokeWidth={3} />
      <Tx x={215} y={-188} fontSize={30} fill="#2a6ab0">1°C</Tx>
    </g>
  );
}

// ---- 9. server hall, cold light ---------------------------------------------------------------------------
function Rack({ seed }: { seed: number }) {
  const r = rnd(seed);
  return (
    <g>
      <rect x={-110} y={-640} width={220} height={640} fill="#1c2026" {...o} />
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i}>
          <rect x={-96} y={-626 + i * 31} width={192} height={26} fill="#2a3038" stroke="#12151a" strokeWidth={2} />
          {row(5, -60, 60).map((x, j) => <rect key={j} x={x - 8} y={-620 + i * 31} width={16} height={14} fill="#161a20" />)}
          {[0, 1, 2].map((k) => <circle key={k} cx={70 + k * 9} cy={-613 + i * 31} r={3} fill={r() < 0.6 ? '#4af08a' : r() < 0.7 ? '#4ab0f0' : '#f0b04a'} />)}
        </g>
      ))}
      <rect x={-110} y={-640} width={20} height={640} fill="#ffffff" opacity={0.06} />
    </g>
  );
}
export function ServerSet(tod: Tod = 'noon'): SetCards {
  return {
    far: (
      <g>
        <rect width={A.W} height={A.H} fill="#10141c" />
        <g transform="translate(0 40) scale(1)">{row(16, 60, 1860).map((x, i) => <At key={i} x={x} y={A.HORIZON_Y}><g transform="scale(0.55)"><Rack seed={i + 50} /></g></At>)}</g>
        <rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#2a3340" />
      </g>
    ),
    main: (
      <g>
        {/* two rows of racks with the cold aisle between them (the aisle is a hole down to the far card) */}
        {[...row(4, 120, 720), ...row(4, 1200, 1800)].map((x, i) => <At key={i} x={x} y={A.HORIZON_Y + 30}><Rack seed={i + 1} /></At>)}
        {/* overhead cable tray with drooping bundles */}
        <rect y={40} width={A.W} height={22} fill="#f0c030" {...o} strokeWidth={4} />
        {row(12, 60, 1860).map((x, i) => <path key={i} d={`M${x} 62 q60 ${30 + (i % 3) * 14} 120 0`} fill="none" stroke={['#3a7ad0', '#e05a3a', '#4ab06a'][i % 3]} strokeWidth={6} />)}
        <Floor kind="raised" c="#b8c0c8" c2="#8a929a" top={A.HORIZON_Y + 30} />
        <rect width={A.W} height={A.H} fill="#3a6ab0" opacity={0.12} />
        <rect x={0} y={0} width={A.W} height={30} fill="#0e1218" />
        {void tod}
      </g>
    ),
  };
}

// ---- 10. Paris airfield, sunset ---------------------------------------------------------------------------
export function TarmacSet(tod: Tod = 'golden'): SetCards {
  return {
    far: (
      <g>
        <Sky tod={tod} />
        {/* terminal and control tower, low on the horizon */}
        <rect x={100} y={A.HORIZON_Y - 120} width={1100} height={120} fill="#8a7a8a" {...o} strokeWidth={3} />
        {row(22, 130, 1170).map((x, i) => <rect key={i} x={x - 18} y={A.HORIZON_Y - 100} width={36} height={60} fill="#e8b878" opacity={0.7} />)}
        <g transform={`translate(1500 ${A.HORIZON_Y})`}>
          <rect x={-24} y={-340} width={48} height={340} fill="#9a8a98" {...o} strokeWidth={3} />
          <path d="M-80 -340 L80 -340 L64 -410 L-64 -410 Z" fill="#5a6a8a" {...o} strokeWidth={3} />
          <rect x={-70} y={-430} width={140} height={22} fill="#8a7a8a" {...o} strokeWidth={3} />
        </g>
        <rect y={A.HORIZON_Y} width={A.W} height={A.H} fill="#6a6066" />
      </g>
    ),
    main: (
      <g>
        <Floor kind="concrete" c="#8a8480" c2="#6e6864" top={A.HORIZON_Y} />
        <path d={`M0 ${A.FLOOR_Y + 80} H${A.W}`} stroke="#f0c030" strokeWidth={10} />
        {/* a private jet, side view: fuselage, oval windows, wing, rear engine, T-tail, airstair down */}
        <g transform={`translate(760 ${A.HORIZON_Y + 10})`}>
          <path d="M-640 -150 Q-700 -150 -720 -110 Q-700 -60 -620 -60 L520 -60 L640 -130 L520 -190 L-560 -190 Q-620 -190 -640 -150 Z" fill="#f4f2ee" {...o} />
          <path d="M-640 -110 L560 -110 L520 -60 L-620 -60 Z" fill="#000" opacity={0.08} />
          <path d="M-700 -130 L-690 -150 L-660 -160 L-650 -132 Z" fill="#2a3040" />
          <rect x={-650} y={-120} width={1180} height={10} fill="#2a4a7a" />
          {row(9, -420, 260).map((x, i) => <ellipse key={i} cx={x} cy={-150} rx={16} ry={20} fill="#2a3040" stroke={INK} strokeWidth={2} />)}
          <path d="M-100 -80 L240 -20 L320 -20 L80 -84 Z" fill="#d8d8dc" {...o} strokeWidth={4} />
          <rect x={300} y={-230} width={170} height={56} rx={28} fill="#e4e4e8" {...o} strokeWidth={4} />
          <path d="M440 -190 L540 -400 L600 -400 L560 -190 Z" fill="#eeeeee" {...o} strokeWidth={4} />
          <rect x={500} y={-420} width={190} height={26} rx={8} fill="#2a4a7a" {...o} strokeWidth={3} />
          {[-480, 120].map((x, i) => <g key={i}><rect x={x - 6} y={-60} width={12} height={56} fill="#4a4a50" /><circle cx={x} cy={-10} r={16} fill="#1e1e22" stroke={INK} strokeWidth={3} /></g>)}
          {/* the door open and the airstair */}
          <rect x={-560} y={-186} width={60} height={124} fill="#2a2a30" stroke={INK} strokeWidth={3} />
          {row(6, -500, -300).map((x, i) => <rect key={i} x={x - 6} y={-62 + i * 12} width={50} height={8} fill="#c8c8cc" stroke={INK} strokeWidth={2} />)}
          <path d="M-500 -62 L-280 10" stroke="#9a9aa0" strokeWidth={6} />
        </g>
        {/* cones and a luggage cart */}
        {[1500, 1640].map((x, i) => <g key={i} transform={`translate(${x} ${A.HORIZON_Y + 70})`}><path d="M-24 0 L-8 -70 L8 -70 L24 0 Z" fill="#f07a2a" {...o} strokeWidth={3} /><rect x={-16} y={-44} width={32} height={10} fill="#ffffff" /><rect x={-30} y={-4} width={60} height={8} fill="#2a2a30" /></g>)}
        <Tint tod={tod} />
      </g>
    ),
  };
}
