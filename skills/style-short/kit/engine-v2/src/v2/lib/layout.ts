// Layout checks that fail loud: a set or shot with colliding items refuses to build and names every clash, so
// overlaps (a guitar across a poster's title, a name tag over a face) are caught by code, not by eye.
export interface Box { name: string; x: number; y: number; w: number; h: number }

/** every pair of boxes that overlap by more than `pad` px on both axes */
export function overlaps(items: Box[], pad = 6): string[] {
  const out: string[] = [];
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > pad && oy > pad) out.push(`${a.name} x ${b.name}`);
    }
  return out;
}
/** throw if any boxes overlap; `where` names the set or shot in the error */
export function assertLayout(where: string, items: Box[], pad = 6) {
  const o = overlaps(items, pad);
  if (o.length) throw new Error(`LAYOUT ${where}: ${o.join('; ')}`);
}
