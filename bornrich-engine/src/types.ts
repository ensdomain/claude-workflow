// What a film gives the player: its length, its words (for the captions), and an engine that draws any time.
export interface Word {
  w: string; // the word
  s: number; // start, seconds
  e: number; // end, seconds
  p: string; // punctuation after it
}

/** Frame-wide speed lines on a panic beat: from a to b seconds, round a clear oval at (cx, cy) (0-1 of the frame). */
export interface Burst {
  a: number;
  b: number;
  cx: number;
  cy: number;
}

/** How the captions look and move: set these from the teardown's caption section (reverse-video). */
export interface CaptionStyle {
  words: number; // words a caption (the worked example's reference: 1; the cold test's: 3)
  minHold: number; // with words > 1: a caption that would be gone sooner (s) takes one more word
  y: number; // the caption's centre, 0-1 of the frame height
  lead: number; // seconds a caption comes up before its first word is spoken
  font: string; // 'CapSans' (Archivo Black) or 'Inter' (open fonts in public/fonts)
  weight: number;
  size: number; // px at 1080 wide
  color: string;
  stroke: number; // outline width, px (0: none)
  strokeColor: string;
  shadow: string; // CSS text-shadow
  upper?: boolean; // ALL CAPS
  /** words (case-insensitive regex source) drawn in `greenColor` (money and numbers) and `redColor` (shock words; red wins) */
  green?: string;
  red?: string;
  greenColor?: string;
  redColor?: string;
  /** each caption pops in from this scale (1.15 = 115%) over 0.12 s; a caption with a green word pops from greenPop */
  pop?: number;
  greenPop?: number;
  /** per-caption heights worked out by the film (each [on, off) span gets its own y; outside them `y`) */
  at?: { a: number; b: number; y: number }[];
}

export interface FilmEngine {
  /** draw the film at t seconds; quality 0 = one subframe (previews), 1 = each shot's motion blur */
  frame(t: number, fps: number, quality: number): void;
  dispose(): void;
}

/** A clean on-screen callout (HUD): drawn over the render as plain text and panels, so it's never bloomed, blurred
 * or out of frame. x, y: its anchor, 0-1 of the frame (kept inside the 5% title-safe margin). */
export interface Callout {
  a: number; // in, seconds
  b: number; // out, seconds
  kind: 'title' | 'box' | 'stat' | 'place';
  text: string;
  sub?: string;
  x: number;
  y: number;
  color?: string; // the accent (box bar, stat number)
  count?: [number, number]; // a live number: '#' in text counts from..to (log scale) over a..b
}

export interface FilmDef {
  id: string; // the Remotion composition id
  duration: number; // seconds
  words: Word[];
  bursts?: Burst[];
  /** the captions, if they differ from the worked example's (src/Captions.tsx, DEFAULT_CAPTIONS) */
  captions?: Partial<CaptionStyle>;
  /** the narration under public/, e.g. 'mill/voice.wav' (played when the audio prop is on) */
  voice?: string;
  /** the frame, if not the Shorts' 1080x1920 (long-form YouTube: 1920x1080) */
  width?: number;
  height?: number;
  /** no burned-in captions (Born in Lore's long-form has none) */
  noCaptions?: boolean;
  /** 0-1: darken the frame's edges and corners (a flat darkening, never a glow) */
  vignette?: number;
  /** clean HUD callouts (Hud.tsx) */
  callouts?: Callout[];
  create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }): FilmEngine | Promise<FilmEngine>;
}
