// Documentary maps in the toon hand: real coastlines (Natural Earth 1:110m, public domain, packed into geo.json by
// rounding to 0.05 degrees), parchment land with a cel shadow and ink, a deep teal sea, highlighted countries or states,
// inked labels. A region is an equirectangular window (x scaled by cos of its middle latitude); `proj` maps lon/lat to
// 0-1 texture coordinates, so routes and pins can be placed on the card.
import * as THREE from 'three';
import geo from './geo.json';
import { INK, band, canvasTex, mix } from './toon';

type Ring = number[][];
const G = geo as { countries: { n: string; r: Ring[] }[]; states: { n: string; r: Ring[] }[] };

export interface MapSpec {
  key: string;
  lon0: number; lon1: number; lat0: number; lat1: number;
  w: number; // texture width in px
  hi?: Record<string, string>; // country or state name -> fill colour
  states?: boolean; // draw US state lines
  labels?: { text: string; lon: number; lat: number; size?: number; col?: string }[];
}
export interface MapTex { tex: THREE.Texture; aspect: number; proj: (lon: number, lat: number) => [number, number] }

const cache = new Map<string, MapTex>();

export function mapTex(s: MapSpec): MapTex {
  const hit = cache.get(s.key);
  if (hit) return hit;
  const k = Math.cos((((s.lat0 + s.lat1) / 2) * Math.PI) / 180);
  const spanX = (s.lon1 - s.lon0) * k;
  const spanY = s.lat1 - s.lat0;
  const W = s.w;
  const H = Math.round((W * spanY) / spanX);
  const wrap = s.lon1 > 180; // a Pacific window: western longitudes continue past 180
  const px = (lon: number, lat: number): [number, number] => {
    const L = wrap && lon < -25 ? lon + 360 : lon; // a lone point (pins, labels): the Americas continue past 180
    return [((L - s.lon0) * k * W) / spanX, ((s.lat1 - lat) * H) / spanY];
  };
  const raw = (lon: number, lat: number): [number, number] => [((lon - s.lon0) * k * W) / spanX, ((s.lat1 - lat) * H) / spanY];
  const path = (rings: Ring[]) => {
    const p = new Path2D();
    for (const r of rings) {
      // wrap a ring as a whole: all of it if it lies west of 0, only its negative half if it straddles 180;
      // a ring across 0 (Europe, Africa) stays as it is, so nothing streaks across the map
      let lo = 999, hi = -999;
      for (const [lon] of r) (lo = Math.min(lo, lon)), (hi = Math.max(hi, lon));
      const shift = (lon: number) => (!wrap ? lon : hi < 0 ? lon + 360 : lo < -150 && hi > 150 && lon < 0 ? lon + 360 : lon);
      r.forEach(([lon, lat], i) => {
        const [x, y] = raw(shift(lon), lat);
        i ? p.lineTo(x, y) : p.moveTo(x, y);
      });
      p.closePath();
    }
    return p;
  };
  const tex = canvasTex(W, H, (c) => {
    // the sea
    const sea = c.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, '#1a4660');
    sea.addColorStop(1, '#2a6a80');
    c.fillStyle = sea;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.07)';
    c.lineWidth = Math.max(1, W / 1500);
    for (let lon = Math.ceil(s.lon0 / 10) * 10; lon <= s.lon1; lon += 10) {
      const [x] = px(lon > 180 ? lon - 360 : lon, 0);
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    for (let lat = Math.ceil(s.lat0 / 10) * 10; lat <= s.lat1; lat += 10) {
      const [, y] = px(s.lon0, lat);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    // a soft glow of shallow water round every coast
    const land = new Path2D();
    for (const ct of G.countries) land.addPath(path(ct.r));
    c.save();
    c.filter = `blur(${W / 220}px)`;
    c.strokeStyle = 'rgba(120,200,210,0.5)';
    c.lineWidth = W / 160;
    c.stroke(land);
    c.restore();
    // land: parchment, a cel shadow toward the bottom-right, ink
    const lw = Math.max(2, W / 900);
    for (const ct of G.countries) {
      const p = path(ct.r);
      const col = s.hi?.[ct.n] ?? '#e8d6ac';
      c.fillStyle = col;
      c.fill(p);
      band(c, p, W / 400, W / 300, mix(col, '#5a3a2a', 0.35), 1.5, 0.8);
    }
    if (s.states) {
      for (const st of G.states) {
        const p = path(st.r);
        if (s.hi?.[st.n]) {
          c.fillStyle = s.hi[st.n];
          c.fill(p);
        }
        c.strokeStyle = 'rgba(90,60,40,0.55)';
        c.lineWidth = lw * 0.6;
        c.stroke(p);
      }
    }
    c.strokeStyle = 'rgba(90,60,40,0.5)';
    c.lineWidth = lw * 0.7;
    for (const ct of G.countries) c.stroke(path(ct.r)); // borders
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.stroke(land); // the coast, inked
    // labels
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const l of s.labels ?? []) {
      const [x, y] = px(l.lon, l.lat);
      const fs = (l.size ?? 1) * W * 0.022;
      c.font = `900 ${fs}px Inter`;
      c.lineWidth = fs * 0.22;
      c.strokeStyle = INK;
      c.strokeText(l.text, x, y);
      c.fillStyle = l.col ?? '#f6f1e8';
      c.fillText(l.text, x, y);
    }
    // a vignette, like an old atlas page
    const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(10,20,30,0.45)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
  });
  const out: MapTex = { tex, aspect: W / H, proj: (lon, lat) => { const [x, y] = px(lon, lat); return [x / W, y / H]; } };
  cache.set(s.key, out);
  return out;
}

/** A live overlay for a map: dashed travelled routes with a plane at the head, and pulsing pins. */
export function drawRoutes(
  c: CanvasRenderingContext2D, W: number, H: number, map: MapTex,
  routes: { from: [number, number]; to: [number, number]; k: number; col?: string; plane?: boolean }[],
  pins: { at: [number, number]; label?: string; pulse: number; col?: string }[],
) {
  c.clearRect(0, 0, W, H);
  for (const r of routes) {
    if (r.k <= 0) continue;
    const [x0, y0] = map.proj(...r.from).map((v, i) => v * (i ? H : W)) as [number, number];
    const [x1, y1] = map.proj(...r.to).map((v, i) => v * (i ? H : W)) as [number, number];
    // an arc bowed upward (north), like a great circle on a flat map
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - Math.hypot(x1 - x0, y1 - y0) * 0.25;
    const pt = (u: number): [number, number] => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1];
    c.lineCap = 'round';
    for (const pass of [0, 1]) {
      c.strokeStyle = pass ? r.col ?? '#ffd24a' : INK;
      c.lineWidth = pass ? W / 260 : W / 150;
      c.setLineDash(pass ? [W / 70, W / 110] : []);
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const [x, y] = pt((i / 60) * Math.min(1, r.k));
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    c.setLineDash([]);
    if (r.plane && r.k < 1) {
      const u = Math.min(1, r.k);
      const [x, y] = pt(u);
      const [xa, ya] = pt(Math.min(1, u + 0.01));
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(ya - y, xa - x));
      const s = W / 40;
      c.fillStyle = '#ffffff';
      c.strokeStyle = INK;
      c.lineWidth = s * 0.12;
      c.beginPath();
      c.moveTo(s, 0);
      c.lineTo(-s * 0.6, -s * 0.18);
      c.lineTo(-s * 0.3, -s * 0.9);
      c.lineTo(-s * 0.05, -s * 0.9);
      c.lineTo(0.1 * s, -s * 0.15);
      c.lineTo(0.1 * s, s * 0.15);
      c.lineTo(-s * 0.05, s * 0.9);
      c.lineTo(-s * 0.3, s * 0.9);
      c.lineTo(-s * 0.6, s * 0.18);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
  }
  for (const p of pins) {
    if (p.pulse < 0) continue;
    const [x, y] = map.proj(...p.at).map((v, i) => v * (i ? H : W)) as [number, number];
    const r = W / 120;
    const ring = (p.pulse * 1.5) % 1;
    c.strokeStyle = p.col ?? '#ff4a4a';
    c.globalAlpha = 1 - ring;
    c.lineWidth = r * 0.4;
    c.beginPath();
    c.arc(x, y, r * (1 + ring * 3), 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = p.col ?? '#ff4a4a';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = r * 0.35;
    c.strokeStyle = INK;
    c.stroke();
    if (p.label) {
      const fs = W * 0.024;
      c.font = `900 ${fs}px Inter`;
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.lineWidth = fs * 0.22;
      c.strokeStyle = INK;
      c.strokeText(p.label, x + r * 2.2, y);
      c.fillStyle = '#e6dfd0'; // under the bloom threshold: a flat label, no halo
      c.fillText(p.label, x + r * 2.2, y);
    }
  }
}
