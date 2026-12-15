// BornRich v2 kit: flat 2D vector, outlines on everything (characters AND props), bright grade.
// Shared by Shorts (1080x1920) and long videos (1920x1080). Drawn as SVG so it renders without WebGL.
import React from 'react';

export const INK = '#2b2421';
export const LW = 5; // outline width at 1080-wide scale

export const o = { stroke: INK, strokeWidth: LW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export interface Look {
  skin: string; skinShade: string; hair: string; iris: string;
  hairStyle: 'teenPart' | 'slick' | 'bald';
}

export const SKIN_A = { skin: '#efc59d', skinShade: '#dba67e' };

/** a face, centred at (0,0): head ~170 tall. Expressions are face-only (no talking mouths). */
export function Head({ look, expr = 'calm' }: { look: Look; expr?: 'calm' | 'tired' | 'determined' | 'smirk' }) {
  const brow = expr === 'determined' ? 8 : expr === 'tired' ? -4 : 0;
  return (
    <g>
      {/* neck */}
      <path d="M-24 60 L-22 112 L22 112 L24 60 Z" fill={look.skinShade} {...o} />
      {/* ears */}
      <ellipse cx={-66} cy={8} rx={14} ry={22} fill={look.skin} {...o} />
      <ellipse cx={66} cy={8} rx={14} ry={22} fill={look.skin} {...o} />
      {/* head */}
      <path d="M-64 -30 C-66 -96 66 -96 64 -30 L62 28 C58 74 30 92 0 92 C-30 92 -58 74 -62 28 Z" fill={look.skin} {...o} />
      {/* soft shade, right side */}
      <path d="M40 -40 C56 0 54 56 18 86 C46 72 60 44 62 10 Z" fill={look.skinShade} opacity={0.7} />
      {/* hair */}
      {look.hairStyle === 'teenPart' && (
        <path d="M-70 -6 C-78 -70 -40 -104 6 -102 C52 -100 80 -70 70 -4 C66 -30 58 -44 44 -50 C20 -34 -14 -40 -36 -54 C-50 -40 -60 -26 -70 -6 Z"
          fill={look.hair} {...o} />
      )}
      {look.hairStyle === 'slick' && (
        <path d="M-68 -10 C-74 -84 -30 -110 10 -106 C56 -102 78 -74 68 -8 C60 -44 40 -64 0 -66 C-36 -66 -58 -44 -68 -10 Z" fill={look.hair} {...o} />
      )}
      {/* brows */}
      <path d={`M-46 ${-24 + brow * 0.3} Q-30 ${-34 + brow * 0.2} -14 ${-26 + brow}`} fill="none" {...o} strokeWidth={7} />
      <path d={`M46 ${-24 + brow * 0.3} Q30 ${-34 + brow * 0.2} 14 ${-26 + brow}`} fill="none" {...o} strokeWidth={7} />
      {/* eyes: whites, iris, pupil, catch-light; tired = heavy lids */}
      {[-30, 30].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-4} rx={15} ry={11} fill="#fffaf2" {...o} strokeWidth={3.5} />
          <circle cx={x + 1} cy={-3} r={7.5} fill={look.iris} />
          <circle cx={x + 1} cy={-3} r={3.6} fill="#160f0c" />
          <circle cx={x + 4} cy={-6} r={2.2} fill="#fff" />
          {expr === 'tired' && <path d={`M${x - 16} -8 Q${x} -16 ${x + 16} -8 L${x + 16} -14 Q${x} -20 ${x - 16} -14 Z`} fill={look.skinShade} {...o} strokeWidth={3} />}
        </g>
      ))}
      {/* nose */}
      <path d="M2 4 L-6 30 Q0 36 10 31" fill="none" {...o} strokeWidth={3.5} />
      {/* blush */}
      <ellipse cx={-38} cy={30} rx={12} ry={6} fill="#e88f7a" opacity={0.35} />
      <ellipse cx={38} cy={30} rx={12} ry={6} fill="#e88f7a" opacity={0.35} />
      {/* mouth */}
      {expr === 'smirk' ? <path d="M-16 54 Q4 60 20 48" fill="none" {...o} strokeWidth={4} />
        : expr === 'tired' ? <path d="M-14 56 Q0 52 14 56" fill="none" {...o} strokeWidth={4} />
          : <path d="M-16 54 Q0 60 16 54" fill="none" {...o} strokeWidth={4} />}
      <path d="M-8 66 Q0 69 8 66" fill="none" stroke={look.skinShade} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** a pointer name tag: NAME big, role small italic, a line to the point it labels */
export function NameTag({ x, y, name, role, toX, toY, rot = -3 }: { x: number; y: number; name: string; role: string; toX: number; toY: number; rot?: number }) {
  return (
    <g>
      <line x1={x} y1={y + 40} x2={toX} y2={toY} stroke="#fff" strokeWidth={4} />
      <circle cx={toX} cy={toY} r={6} fill="#fff" />
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <rect x={-150} y={-52} width={300} height={104} rx={10} fill="#fffdf8" {...o} />
        <text x={0} y={2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill={INK}>{name}</text>
        <text x={0} y={36} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={24} fill="#5d524c">{role}</text>
      </g>
    </g>
  );
}

/** an angled place card ("THE LATE SHIFT") */
export function PlaceCard({ x, y, text, rot = 3 }: { x: number; y: number; text: string; rot?: number }) {
  const w = text.length * 26 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={8} fill="#fffdf8" {...o} />
      <text x={0} y={13} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill={INK}>{text}</text>
    </g>
  );
}

/** a tilted year stamp */
export function YearCard({ x, y, year }: { x: number; y: number; year: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-6)`}>
      <rect x={-104} y={-50} width={208} height={100} rx={8} fill="#fffdf8" {...o} />
      <text x={0} y={22} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={66} fill={INK}>{year}</text>
    </g>
  );
}
