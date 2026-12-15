// Layout by anchors, never by guessed pixels. Every scene declares its tracks first; every prop is drawn around its
// own origin and placed ON a track:
//   floor things (people, furniture, signs, houses):  origin = bottom-centre  -> placed on FLOOR_Y / HORIZON_Y
//   wall things (frames, clocks, calendars, masks):    origin = top-centre (the nail) -> hung on WALL_HANG_Y
//   table things (mugs, lamps, papers):                origin = bottom-centre -> placed on a table's TOP_Y
// Rows are spread by row(), never placed one by one. Sizes come from real metres x PX_PER_M, so a mug is a mug.
import React from 'react';

/** the scene grid for a 1920x1080 frame (scale these for a 1080x1920 Short with SHORT_ANCHORS) */
export const ANCHORS = {
  W: 1920, H: 1080,
  TITLE_Y: 65, // title pill centre
  WALL_HANG_Y: 180, // nails for frames, masks, calendars
  WINDOW_TOP: 160,
  HORIZON_Y: 740, // house foundations, tree trunks, far bushes
  FLOOR_Y: 890, // feet, furniture legs, sign posts, mailboxes
  ROAD_Y: 1000, // cars, foreground props
  PX_PER_M: 270, // a 1.75 m person is ~470 px tall standing on FLOOR_Y
};
export type Anchors = typeof ANCHORS;
export const SHORT_ANCHORS: Anchors = { ...ANCHORS, W: 1080, H: 1920, TITLE_Y: 230, WALL_HANG_Y: 420, WINDOW_TOP: 380, HORIZON_Y: 1320, FLOOR_Y: 1560, ROAD_Y: 1700, PX_PER_M: 420 };

/** metres to px */
export const m = (metres: number, a: Anchors = ANCHORS) => metres * a.PX_PER_M;

/** put something drawn around its origin at (x, y), optionally scaled */
export function At({ x, y, s = 1, rot = 0, children }: { x: number; y: number; s?: number; rot?: number; children: React.ReactNode }) {
  return <g transform={`translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${s})` : ''}`}>{children}</g>;
}

/** n centres spread evenly between x0 and x1 (both inclusive when n > 1) */
export function row(n: number, x0: number, x1: number) {
  return Array.from({ length: n }, (_, i) => (n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1)));
}

/** a staircase: step i's tread centre; put a character's feet on step(k) and they stand on it */
export function stairs(x0: number, y0: number, stepW: number, stepH: number) {
  return (i: number) => ({ x: x0 + i * stepW, y: y0 - i * stepH });
}

/** a soft contact shadow under anything standing on a track (stops the "floating" look) */
export function Contact({ w }: { w: number }) {
  return <ellipse cx={0} cy={0} rx={w / 2} ry={w / 12} fill="#000" opacity={0.18} />;
}

/** the title pill (their look: white, rounded, dark outline, bold), centred on TITLE_Y */
export function TitlePill({ text, a = ANCHORS, size = 34 }: { text: string; a?: Anchors; size?: number }) {
  const w = text.length * size * 0.66 + size * 1.6;
  const h = size * 1.7;
  return (
    <g transform={`translate(${a.W / 2} ${a.TITLE_Y})`}>
      <rect x={-w / 2 + 4} y={-h / 2 + 5} width={w} height={h} rx={h * 0.22} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.22} fill="#fffdf8" stroke="#2b2421" strokeWidth={4} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} letterSpacing={1.5} fill="#2b2421">{text}</text>
    </g>
  );
}

/** debug: draw the tracks (turn on while composing, off for renders) */
export function Tracks({ a = ANCHORS }: { a?: Anchors }) {
  const ys: [string, number][] = [['TITLE', a.TITLE_Y], ['WALL_HANG', a.WALL_HANG_Y], ['HORIZON', a.HORIZON_Y], ['FLOOR', a.FLOOR_Y], ['ROAD', a.ROAD_Y]];
  return <g>{ys.map(([n, y]) => <g key={n}><line x1={0} y1={y} x2={a.W} y2={y} stroke="#ff00aa" strokeWidth={2} strokeDasharray="12 8" /><text x={8} y={y - 6} fontSize={18} fill="#ff00aa">{n}</text></g>)}</g>;
}
