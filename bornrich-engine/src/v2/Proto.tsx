// Prototype still for approval: young Jensen (15) on the late shift, full-body in the v2 2D style, in a dressed diner
// kitchen. Vertical Short frame 1080x1920. No animation yet.
import React, { useState, useLayoutEffect } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import { loadFonts } from '../Film';
import * as T from '../art/toon';
import { J15 } from '../art/cast';
import { Head, INK, o, NameTag, PlaceCard, YearCard, SKIN_A, Look } from './kit';

const TEEN: Look = { ...SKIN_A, hair: '#1d1a1c', iris: '#5a3a22', hairStyle: 'teenPart' };

/** teen dishwasher: white short-sleeve shirt, long apron, paper cap, holding a stack of plates. Feet at (0,0), ~1100 tall */
function Dishwasher({ face }: { face: string }) {
  return (
    <g>
      {/* legs: dark trousers with a crease, black shoes */}
      <path d="M-70 -560 L-82 -40 L-20 -40 L-6 -400 L6 -400 L20 -40 L82 -40 L70 -560 Z" fill="#2f3340" {...o} />
      <path d="M-50 -380 L-52 -60 M50 -380 L52 -60" stroke="#454a5a" strokeWidth={4} />
      <path d="M-90 -44 L-16 -44 L-14 -4 L-104 -4 Q-108 -30 -90 -44 Z" fill="#1a1718" {...o} />
      <path d="M90 -44 L16 -44 L14 -4 L104 -4 Q108 -30 90 -44 Z" fill="#1a1718" {...o} />
      {/* shirt torso */}
      <path d="M-112 -880 Q-120 -870 -118 -820 L-92 -560 L92 -560 L118 -820 Q120 -870 112 -880 Q60 -906 0 -906 Q-60 -906 -112 -880 Z" fill="#f7f4ee" {...o} />
      {/* collar */}
      <path d="M-34 -900 L0 -858 L-12 -836 L-48 -880 Z M34 -900 L0 -858 L12 -836 L48 -880 Z" fill="#ffffff" {...o} strokeWidth={4} />
      {/* shirt folds */}
      <path d="M-70 -800 Q-60 -760 -74 -720 M70 -790 Q62 -750 72 -716" fill="none" stroke="#cfc8bd" strokeWidth={4} strokeLinecap="round" />
      {/* apron: long, wet patches, ties */}
      <path d="M-84 -720 L84 -720 L96 -250 Q0 -232 -96 -250 Z" fill="#e8e2d6" {...o} />
      <path d="M-84 -720 L-112 -740 M84 -720 L112 -740" stroke={INK} strokeWidth={5} />
      <ellipse cx={-30} cy={-430} rx={40} ry={26} fill="#c9d6dd" opacity={0.7} />
      <ellipse cx={34} cy={-330} rx={28} ry={18} fill="#c9d6dd" opacity={0.6} />
      <path d="M-40 -640 L40 -640 L40 -560 L-40 -560 Z" fill="#ddd6c8" {...o} strokeWidth={4} />
      {/* sleeves + arms bent forward holding the plates */}
      <path d="M-112 -880 Q-150 -860 -158 -770 L-104 -756 L-104 -830 Z" fill="#f7f4ee" {...o} />
      <path d="M112 -880 Q150 -860 158 -770 L104 -756 L104 -830 Z" fill="#f7f4ee" {...o} />
      <path d="M-150 -770 L-132 -640 Q-110 -610 -60 -620 L-56 -656 L-104 -660 L-110 -766 Z" fill={SKIN_A.skin} {...o} />
      <path d="M150 -770 L132 -640 Q110 -610 60 -620 L56 -656 L104 -660 L110 -766 Z" fill={SKIN_A.skin} {...o} />
      {/* plates: a tall wobbly stack */}
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i} transform={`translate(${(i % 3 - 1) * 4} ${-650 - i * 16})`}>
          <ellipse cx={0} cy={0} rx={96} ry={16} fill="#fbfbf8" {...o} strokeWidth={4} />
          <ellipse cx={0} cy={-2} rx={60} ry={8} fill="none" stroke="#c6dbe6" strokeWidth={3} />
        </g>
      ))}
      {/* hands in front of the stack */}
      <ellipse cx={-62} cy={-640} rx={24} ry={20} fill={SKIN_A.skin} {...o} />
      <ellipse cx={62} cy={-640} rx={24} ry={20} fill={SKIN_A.skin} {...o} />
      {/* head + paper cap */}
      <g transform="translate(0 -1010)">
        <path d="M-24 60 L-22 112 L22 112 L24 60 Z" fill={SKIN_A.skinShade} {...o} />
        <image href={face} x={-350 * FACE_K} y={-340 * FACE_K} width={700 * FACE_K} height={640 * FACE_K} />
        <path d="M-74 -76 L-66 -122 L66 -122 L74 -76 Q0 -90 -74 -76 Z" fill="#ffffff" {...o} />
        <path d="M-70 -96 L70 -96" stroke="#d9473b" strokeWidth={8} />
      </g>
      {/* sweat */}
      <path d="M82 -1060 Q72 -1040 82 -1032 Q92 -1040 82 -1060 Z" fill="#9fd6f5" {...o} strokeWidth={3} />
    </g>
  );
}

export type KLayer = 'wall' | 'sink' | 'floor' | 'front';
export function Kitchen({ layers }: { layers?: KLayer[] } = {}) {
  const has = (k: KLayer) => !layers || layers.includes(k);
  const tiles = [];
  for (let y = 0; y < 1300; y += 60) for (let x = (y / 60) % 2 ? -60 : 0; x < 1080; x += 120)
    tiles.push(<rect key={`${x}_${y}`} x={x} y={y} width={120} height={60} fill="none" stroke="#c9d3cf" strokeWidth={3} />);
  const floor = [];
  for (let y = 1560; y < 1920; y += 90) for (let x = 0; x < 1080; x += 90)
    floor.push(<rect key={`${x}_${y}`} x={x} y={y} width={90} height={90} fill={(x / 90 + (y - 1560) / 90) % 2 ? '#c0453b' : '#f1e9dc'} />);
  return (
    <g>
      {has('wall') && <>
      {/* wall: mint subway tiles, a darker wainscot band */}
      <rect x={0} y={0} width={1080} height={1560} fill="#dfeae5" />
      {tiles}
      <rect x={0} y={1180} width={1080} height={380} fill="#8fb3a8" />
      <line x1={0} y1={1180} x2={1080} y2={1180} {...o} />
      {/* the pass window with heat lamps and the ticket rail */}
      <rect x={300} y={120} width={480} height={300} fill="#3a2f2c" {...o} />
      <rect x={316} y={136} width={448} height={268} fill="#f3c27a" />
      <rect x={316} y={330} width={448} height={74} fill="#b9b2a7" />
      {[380, 540, 700].map((x) => (
        <g key={x}>
          <line x1={x} y1={136} x2={x} y2={186} stroke={INK} strokeWidth={4} />
          <path d={`M${x - 40} 220 L${x - 26} 186 L${x + 26} 186 L${x + 40} 220 Z`} fill="#d9473b" {...o} />
          <ellipse cx={x} cy={222} rx={34} ry={7} fill="#ffd27a" />
        </g>
      ))}
      {[340, 410, 470, 560, 640, 700].map((x, i) => (
        <g key={x} transform={`rotate(${(i % 2 ? 4 : -3)} ${x} 96)`}>
          <rect x={x} y={96} width={46} height={78} fill="#fffdf2" {...o} strokeWidth={3} />
          <line x1={x + 8} y1={116} x2={x + 38} y2={116} stroke="#8a7f73" strokeWidth={3} />
          <line x1={x + 8} y1={132} x2={x + 32} y2={132} stroke="#8a7f73" strokeWidth={3} />
          <line x1={x + 8} y1={148} x2={x + 36} y2={148} stroke="#8a7f73" strokeWidth={3} />
        </g>
      ))}
      <line x1={300} y1={96} x2={780} y2={96} stroke="#8b8f96" strokeWidth={8} />
      {/* plates and burgers waiting on the pass */}
      {[420, 600].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={350} rx={60} ry={13} fill="#fff" {...o} strokeWidth={4} />
          <path d={`M${x - 34} 344 Q${x} 300 ${x + 34} 344 Z`} fill="#d99a4e" {...o} strokeWidth={4} />
          <rect x={x - 36} y={340} width={72} height={8} fill="#6b3d22" />
        </g>
      ))}
      {/* left: steel shelves with pots, stacked bowls, jars */}
      <g>
        {[300, 470, 640].map((y) => <rect key={y} x={30} y={y} width={230} height={14} fill="#b4bac0" {...o} strokeWidth={4} />)}
        <line x1={44} y1={260} x2={44} y2={1180} stroke="#9aa1a8" strokeWidth={8} />
        <line x1={246} y1={260} x2={246} y2={1180} stroke="#9aa1a8" strokeWidth={8} />
        <path d="M60 300 L60 236 L150 236 L150 300 Z" fill="#9ea6ad" {...o} />
        <rect x={52} y={226} width={106} height={14} rx={6} fill="#7d858c" {...o} strokeWidth={4} />
        <path d="M170 300 L176 250 L240 250 L246 300 Z" fill="#c26a3a" {...o} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${66 + i * 46} 470 L${74 + i * 46} 420 L${102 + i * 46} 420 L${108 + i * 46} 470 Z`} fill={['#e7c34a', '#7fb2d6', '#d9473b', '#86b86a'][i]} {...o} strokeWidth={4} />)}
        {[0, 1, 2].map((i) => <ellipse key={i} cx={110} cy={630 - i * 14} rx={56} ry={12} fill="#fff" {...o} strokeWidth={4} />)}
        <rect x={180} y={566} width={50} height={74} rx={8} fill="#f0d37a" {...o} strokeWidth={4} />
        <rect x={180} y={556} width={50} height={14} fill="#d9473b" {...o} strokeWidth={3} />
      </g>
      {/* right: wall clock at 2:10 a.m., a calendar 1978, a hand-wash sign, fire extinguisher */}
      <g>
        <circle cx={930} cy={210} r={78} fill="#fffdf6" {...o} strokeWidth={7} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={930 + Math.sin(a) * 60} y1={210 - Math.cos(a) * 60} x2={930 + Math.sin(a) * 70} y2={210 - Math.cos(a) * 70} stroke={INK} strokeWidth={4} />;
        })}
        <line x1={930} y1={210} x2={930 + 34} y2={210 - 20} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={930} y1={210} x2={930 + 52} y2={210 + 14} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <rect x={850} y={360} width={170} height={210} fill="#fffdf6" {...o} />
        <rect x={850} y={360} width={170} height={56} fill="#d9473b" {...o} />
        <text x={935} y={400} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">1978</text>
        {Array.from({ length: 20 }).map((_, i) => (
          <g key={i}>
            <rect x={862 + (i % 5) * 30} y={428 + Math.floor(i / 5) * 32} width={24} height={26} fill="none" stroke="#bfb6aa" strokeWidth={2} />
            {i < 13 && <path d={`M${864 + (i % 5) * 30} ${430 + Math.floor(i / 5) * 32} l20 22 m0 -22 l-20 22`} stroke="#d9473b" strokeWidth={3} />}
          </g>
        ))}
        <rect x={830} y={640} width={210} height={110} fill="#ffffff" {...o} />
        <text x={935} y={684} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill={INK}>EMPLOYEES MUST</text>
        <text x={935} y={716} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#d9473b">WASH HANDS</text>
        <g transform="translate(-60 380)"><rect x={960} y={900} width={50} height={130} rx={18} fill="#d9473b" {...o} />
        <path d="M972 900 L972 870 L1000 870 L1000 900" fill="#2b2421" />
        <path d="M1000 880 Q1040 880 1030 940" fill="none" stroke={INK} strokeWidth={6} /></g>
      </g>
      </>}
      {has('sink') && <>
      {/* the sink and the mountain of dirty dishes, right side, with steam */}
      <g>
        <rect x={620} y={1010} width={460} height={250} fill="#b9c1c7" {...o} />
        <rect x={650} y={1000} width={400} height={30} fill="#d2d8dc" {...o} />
        <path d="M820 1000 L820 900 Q820 870 860 870 L900 870" fill="none" stroke="#8b939a" strokeWidth={16} strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={720 + (i % 3) * 18} cy={996 - i * 18} rx={70} ry={13} fill={i % 2 ? '#f6f1e6' : '#fffdf6'} {...o} strokeWidth={4} />)}
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={950 - (i % 2) * 14} cy={996 - i * 18} rx={60} ry={12} fill="#f3ead8" {...o} strokeWidth={4} />)}
        <ellipse cx={720} cy={890} rx={30} ry={8} fill="#d99a4e" opacity={0.8} />
        <rect x={1006} y={890} width={16} height={60} rx={5} fill="#d6d2c8" {...o} strokeWidth={3} transform="rotate(14 1014 920)" />
        {[700, 790, 900].map((x, i) => <path key={x} d={`M${x} 850 q-20 -40 0 -80 q20 -40 0 -80`} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={0.65 - i * 0.1} />)}
      </g>
      </>}
      {has('floor') && <>
      {/* floor: red and cream checker, a drain, a mop bucket, a trash can, a crate of glasses */}
      {floor}
      <line x1={0} y1={1560} x2={1080} y2={1560} {...o} />
      </>}
      {has('front') && <>
      <circle cx={360} cy={1700} r={26} fill="#8b939a" {...o} strokeWidth={4} />
      <g transform="translate(150 1820)">
        <path d="M-80 -150 L80 -150 L66 0 L-66 0 Z" fill="#e8c34a" {...o} />
        <ellipse cx={0} cy={-150} rx={80} ry={14} fill="#8fb7c9" {...o} strokeWidth={4} />
        <line x1={20} y1={-150} x2={90} y2={-560} stroke="#a87a4a" strokeWidth={14} strokeLinecap="round" />
        <path d="M-6 -140 Q20 -190 46 -140" fill="none" stroke={INK} strokeWidth={5} />
      </g>
      <g transform="translate(960 1830)">
        <path d="M-70 -200 L70 -200 L60 0 L-60 0 Z" fill="#6f7780" {...o} />
        <rect x={-82} y={-222} width={164} height={28} rx={6} fill="#5c636b" {...o} />
        <path d="M-40 -180 L-40 -20 M0 -180 L0 -20 M40 -180 L40 -20" stroke="#5c636b" strokeWidth={5} />
      </g>
      </>}
    </g>
  );
}

/** our film's toon face (same as the long video + thumbnails), cropped from the bust canvas: head centre at (0,0) */
function faceURL(who: T.Toon, e: T.Expr) {
  const src = T.bust(who, e, 1).image as HTMLCanvasElement;
  const cv = document.createElement('canvas');
  cv.width = 700; cv.height = 640;
  cv.getContext('2d')!.drawImage(src, 150, 60, 700, 640, 0, 0, 700, 640);
  return cv.toDataURL('image/png');
}
const FACE_K = 0.42; // bust px -> svg units

export const V2Proto: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  const [ok, setOk] = useState(false);
  const [face, setFace] = useState('');
  useLayoutEffect(() => { loadFonts().then(() => { setFace(faceURL(J15, 'deadpan')); setOk(true); continueRender(h); }); }, [h]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {ok && (
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <Kitchen />
          <g transform="translate(470 1800)"><Dishwasher face={face} /></g>
          <NameTag x={250} y={620} name="JENSEN" role="15, dishwasher" toX={430} toY={760} />
          <PlaceCard x={700} y={560} text="THE LATE SHIFT" rot={3} />
          <YearCard x={180} y={150} year="1978" />
        </svg>
      )}
    </AbsoluteFill>
  );
};
