// The YouTube channel banner (2560x1440, drawn in 1280x720 units at S=2). Phones show only the centre safe strip
// (1546x423 px, units x 253-1027, y 254-466); desktop shows the full width of that height. So the name and tagline
// sit in the safe strip, and the flying bills fill the desktop sides. Flat type, no glow.
import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import { loadFonts } from './Film';

export interface BannerProps { tagline: string }

const W = 1280, H = 720, S = 2;
const GREEN = '#7fd14a';

/** a generic cartoon bill (not a real banknote design) */
function bill(c: CanvasRenderingContext2D, x: number, y: number, rot: number, s: number, blur: number) {
  c.save();
  c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (blur) c.filter = `blur(${blur}px)`;
  const w = 120, h = 56;
  c.fillStyle = '#4f8f3a'; c.strokeStyle = '#0b120c'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 5); c.fill(); c.stroke();
  c.strokeStyle = '#a9dc86'; c.lineWidth = 2;
  c.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
  c.fillStyle = '#a9dc86';
  c.beginPath(); c.ellipse(0, 0, 17, 20, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2f6a24'; c.font = '900 26px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('$', 0, 1);
  c.fillStyle = '#a9dc86'; c.font = '900 11px Inter';
  c.fillText('100', -w / 2 + 18, -h / 2 + 16); c.fillText('100', w / 2 - 18, h / 2 - 15);
  c.restore();
}

function draw(c: CanvasRenderingContext2D, p: BannerProps) {
  // deep money-green to black
  const g = c.createRadialGradient(640, 360, 40, 640, 360, 760);
  g.addColorStop(0, '#15291a'); g.addColorStop(1, '#050806');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // faint rising chart behind everything
  c.strokeStyle = 'rgba(127,209,74,0.14)'; c.lineWidth = 4; c.lineJoin = 'round';
  c.beginPath();
  [[0, 520], [160, 490], [300, 505], [450, 440], [600, 455], [760, 380], [900, 395], [1060, 300], [1280, 230]]
    .forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  // bills: far ones small and soft, near ones big and sharp (depth)
  const far: [number, number, number][] = [[90, 300, 0.5], [205, 430, -0.7], [1070, 290, 0.9], [1190, 420, -0.3], [40, 470, 1.2], [1245, 330, 0.2]];
  for (const [x, y, r] of far) bill(c, x, y, r, 0.6, 2.5);
  const near: [number, number, number, number][] = [[150, 360, -0.35, 1.05], [1125, 365, 0.3, 1.1], [255, 268, 0.6, 0.7], [1010, 455, -0.5, 0.75]];
  for (const [x, y, r, s] of near) bill(c, x, y, r, s, 0);
  // the name
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = '900 112px Inter';
  const a = 'BORN ', b = 'RICH';
  const wa = c.measureText(a).width, wb = c.measureText(b).width;
  const x0 = 640 - (wa + wb) / 2, base = 382;
  c.textAlign = 'left';
  c.fillStyle = '#000'; c.globalAlpha = 0.5;
  c.fillText(a + b, x0 + 5, base + 6);
  c.globalAlpha = 1;
  c.fillStyle = '#ffffff'; c.fillText(a, x0, base);
  c.fillStyle = GREEN; c.fillText(b, x0 + wa, base);
  // the tagline, with thin rules either side
  c.font = '700 26px Inter';
  c.letterSpacing = '6px';
  c.textAlign = 'center';
  const tw = c.measureText(p.tagline).width;
  c.fillStyle = '#d9e3d4'; c.fillText(p.tagline, 640, 432);
  c.strokeStyle = GREEN; c.lineWidth = 3;
  c.beginPath(); c.moveTo(640 - tw / 2 - 70, 423); c.lineTo(640 - tw / 2 - 22, 423); c.stroke();
  c.beginPath(); c.moveTo(640 + tw / 2 + 22, 423); c.lineTo(640 + tw / 2 + 70, 423); c.stroke();
}

export const Banner: React.FC<BannerProps> = (p) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender('banner'));
  useLayoutEffect(() => {
    loadFonts().then(() => {
      const c = ref.current!.getContext('2d')!;
      c.setTransform(S, 0, 0, S, 0, 0);
      draw(c, p);
      continueRender(h);
    });
  }, [h, p]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={ref} width={W * S} height={H * S} style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};
