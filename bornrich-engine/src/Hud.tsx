// Clean callouts over the render: plain DOM text and panels, so they stay crisp (no bloom, no depth-of-field blur,
// no tone mapping) and inside the title-safe area. Each pops in with a small overshoot and fades out.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Callout } from './types';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
function backOut(k: number) {
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
}

export const Hud: React.FC<{ callouts: Callout[] }> = ({ callouts }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = Math.max(width, height) / 1920; // sizes are set for a 1920 long side (so a vertical Short gets full-size tags)
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {callouts
        .filter((c) => t >= c.a && t < c.b)
        .map((c0, i) => {
          let c = c0;
          const kin = clamp((t - c.a) / 0.28, 0, 1);
          const kout = clamp((c.b - t) / 0.2, 0, 1);
          const s = backOut(kin);
          const x = clamp(c.x, 0.05, 0.95) * width;
          const y = clamp(c.y, 0.06, 0.94) * height;
          if (c.count) {
            const k = clamp((t - c.a) / Math.max(0.1, c.b - c.a - 0.35), 0, 1);
            const v = Math.round(Math.exp(Math.log(c.count[0]) + (Math.log(c.count[1]) - Math.log(c.count[0])) * (1 - Math.pow(1 - k, 2))));
            c = { ...c, text: c.text.replace('#', v.toLocaleString('en-US')) };
          }
          const base: React.CSSProperties = {
            position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity: kout * Math.min(1, kin * 3),
            fontFamily: 'Inter', whiteSpace: 'nowrap', textAlign: 'center',
          };
          if (c.kind === 'title')
            return (
              // flat premium title: clean type on a dark plate (the old thick ink outline read as glowy and busy)
              <div key={i} style={{ ...base, fontWeight: 800, fontSize: 92 * u, color: '#F6F1E8', letterSpacing: 3 * u, lineHeight: 1.1,
                background: 'rgba(16,12,14,0.84)', borderRadius: 16 * u, padding: `${16 * u}px ${40 * u}px`, borderBottom: `${6 * u}px solid #e0b050` }}>{c.text}</div>
            );
          if (c.kind === 'stat')
            return (
              <div key={i} style={{ ...base, background: 'rgba(16,12,14,0.86)', borderRadius: 14 * u, padding: `${18 * u}px ${34 * u}px`, borderTop: `${6 * u}px solid ${c.color ?? '#e0b050'}` }}>
                <div style={{ fontWeight: 900, fontSize: 76 * u, color: c.color ?? '#F6F1E8', lineHeight: 1.05 }}>{c.text}</div>
                {c.sub ? <div style={{ fontWeight: 700, fontSize: 28 * u, color: '#d8d2c8', letterSpacing: 3 * u, marginTop: 6 * u }}>{c.sub}</div> : null}
              </div>
            );
          if (c.kind === 'place')
            return (
              <div key={i} style={{ ...base, textAlign: 'left', transform: `translate(0, -50%) scale(${s})`, transformOrigin: 'left center',
                background: 'rgba(16,12,14,0.84)', borderRadius: 12 * u, padding: `${12 * u}px ${28 * u}px`, borderLeft: `${6 * u}px solid #e0b050` }}>
                <div style={{ fontWeight: 800, fontSize: 48 * u, color: '#F6F1E8', letterSpacing: 3 * u }}>{c.text}</div>
                {c.sub ? <div style={{ fontWeight: 600, fontSize: 26 * u, color: '#d8c8a8', letterSpacing: 2 * u }}>{c.sub}</div> : null}
              </div>
            );
          return (
            <div key={i} style={{ ...base, display: 'flex', alignItems: 'stretch', background: 'rgba(16,12,14,0.86)', borderRadius: 10 * u, overflow: 'hidden' }}>
              <div style={{ width: 9 * u, background: c.color ?? '#e0b050' }} />
              <div style={{ padding: `${14 * u}px ${26 * u}px`, textAlign: 'left' }}>
                <div style={{ fontWeight: 900, fontSize: 46 * u, color: '#F6F1E8', lineHeight: 1.1 }}>{c.text}</div>
                {c.sub ? <div style={{ fontWeight: 700, fontSize: 24 * u, color: '#cfc8bd', letterSpacing: 2 * u, marginTop: 4 * u }}>{c.sub}</div> : null}
              </div>
            </div>
          );
        })}
    </AbsoluteFill>
  );
};
