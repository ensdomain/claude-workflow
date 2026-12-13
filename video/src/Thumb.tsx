// The YouTube thumbnail: a split card. Left, "AGE 0": the hero swimmer from the cold open (clean mascot, no word for what
// it is), in a tiny leather jacket, furious and racing. Right: Jensen today, leather jacket, smirking, a green rim on
// dark. Drawn at 2560x1440 in 1280x720 units (rendered at --outscale 2, then downsampled). Characters come from the
// same toon code as the film, so the thumbnail matches the video.
import React, { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import { loadFonts } from './Film';
import * as T from './art/toon';
import * as E from './art/eras';
import { J5 } from './art/cast';

export interface ThumbProps { headline: string; color: string; expr: T.Expr; kidExpr: T.Expr }

const W = 1280, H = 720, S = 2;
const INK = '#141014';
const SPLIT_TOP = 668, SPLIT_BOT = 604; // the diagonal divider

function img(t: { image: unknown }) {
  return t.image as HTMLCanvasElement;
}

/** a solid silhouette of an image in one colour (for a crisp rim, not a glow) */
function silhouette(src: HTMLCanvasElement, col: string) {
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const c = cv.getContext('2d')!;
  c.drawImage(src, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = col;
  c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}

/** big thumbnail type: fill, a thick ink stroke and a hard offset shadow (no blur, no glow) */
function title(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string, rot: number) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.font = `900 ${size}px Inter`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = size * 0.2;
  c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,0.55)';
  c.strokeText(text, size * 0.05, size * 0.07);
  c.fillText(text, size * 0.05, size * 0.07);
  c.strokeText(text, 0, 0);
  c.fillStyle = fill;
  c.fillText(text, 0, 0);
  c.restore();
}

function leftHalf(c: CanvasRenderingContext2D, p: ThumbProps) {
  c.save();
  c.beginPath();
  c.moveTo(0, 0); c.lineTo(SPLIT_TOP, 0); c.lineTo(SPLIT_BOT, H); c.lineTo(0, H); c.closePath();
  c.clip();
  // bright water
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d8f0fa'); g.addColorStop(1, '#8ccae4');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // light shafts
  c.fillStyle = 'rgba(255,255,255,0.28)';
  for (const [x0, w] of [[80, 70], [260, 50], [430, 90]] as const) {
    c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + w, 0); c.lineTo(x0 + w - 160, H); c.lineTo(x0 - 160, H); c.fill();
  }
  // parallax layer 1 (far, soft): rival swimmers
  c.save();
  c.filter = 'blur(3px)';
  c.globalAlpha = 0.9;
  c.drawImage(img(E.swimmer('a', 2)), 330, 560, 330, 132);
  c.drawImage(img(E.swimmer('c', 4)), -60, 80, 300, 120);
  c.drawImage(img(E.swimmer('b', 3)), 380, 250, 230, 92);
  c.restore();
  // speed lines behind the hero
  c.strokeStyle = 'rgba(20,16,20,0.75)'; c.lineCap = 'round';
  for (const [x, y, l] of [[20, 330, 110], [0, 400, 150], [30, 470, 100]] as const) {
    c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - 10); c.stroke();
  }
  // layer 2 (the hero, sharp): a wiggly tail, a tiny leather jacket, and baby Jensen's own face as the head
  const tail: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    tail.push([300 - k * 330, 520 + k * 120 + Math.sin(k * 7) * (8 + 40 * k)]);
  }
  for (const pass of [0, 1]) {
    for (let i = 0; i < 40; i++) {
      const w = 34 * (1 - i / 40) + 5;
      c.strokeStyle = pass ? '#fff8f2' : INK;
      c.lineWidth = pass ? w : w + 10;
      c.beginPath(); c.moveTo(tail[i][0], tail[i][1]); c.lineTo(tail[i + 1][0], tail[i + 1][1]); c.stroke();
    }
  }
  // the head: the J5 bust's head, cropped at the chin
  const kid = img(T.bust(J5, p.kidExpr, 1));
  const [sx, sy, sw, sh] = [150, 90, 700, 560];
  const dw = 400, dh = dw * (sh / sw);
  c.drawImage(kid, sx, sy, sw, sh, 330 - dw / 2, 455 - dh * 0.96, dw, dh);
  // the jacket: a little torso, collar up, lapels, a zip
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7;
  c.fillStyle = '#1b1a20';
  c.beginPath();
  c.moveTo(270, 455); c.quadraticCurveTo(330, 440, 392, 455); c.quadraticCurveTo(450, 470, 455, 560); c.quadraticCurveTo(335, 605, 212, 566); c.quadraticCurveTo(212, 470, 270, 455); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#2e2c36';
  c.beginPath(); c.moveTo(300, 446); c.lineTo(330, 520); c.lineTo(270, 470); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(362, 446); c.lineTo(332, 520); c.lineTo(392, 470); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#8a8896'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(332, 522); c.lineTo(332, 584); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 6; // leather shine
  c.beginPath(); c.moveTo(262, 480); c.quadraticCurveTo(256, 520, 262, 552); c.stroke();
  // the anger mark and a sweat drop
  c.save();
  c.translate(520, 150);
  c.strokeStyle = '#e8283a'; c.lineWidth = 13; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate((i * Math.PI) / 2);
    c.beginPath(); c.moveTo(12, -40); c.quadraticCurveTo(14, -14, 40, -12); c.stroke();
    c.restore();
  }
  c.restore();
  c.fillStyle = '#9ad8ff'; c.strokeStyle = INK; c.lineWidth = 4;
  c.beginPath(); c.moveTo(168, 170); c.quadraticCurveTo(150, 204, 168, 214); c.quadraticCurveTo(186, 204, 168, 170); c.fill(); c.stroke();
  // layer 3 (near, soft): big bubbles in front
  c.save();
  c.filter = 'blur(5px)';
  c.lineWidth = 5; c.strokeStyle = 'rgba(20,16,20,0.45)'; c.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [x, y, r] of [[560, 640, 44], [40, 250, 30], [600, 420, 22]] as const) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.restore();
  // small sharp bubbles
  c.lineWidth = 3; c.strokeStyle = 'rgba(20,16,20,0.55)'; c.fillStyle = 'rgba(255,255,255,0.7)';
  for (const [x, y, r] of [[470, 300, 10], [500, 250, 7], [120, 560, 9]] as const) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.restore();
  title(c, 'AGE 0', 300, 92, 120, '#ffffff', -0.04);
}

function rightHalf(c: CanvasRenderingContext2D, p: ThumbProps) {
  c.save();
  c.beginPath();
  c.moveTo(SPLIT_TOP, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(SPLIT_BOT, H); c.closePath();
  c.clip();
  c.fillStyle = '#0b0d0c';
  c.fillRect(0, 0, W, H);
  // a green light behind him
  const g = c.createRadialGradient(980, 380, 40, 980, 380, 480);
  g.addColorStop(0, 'rgba(118,185,0,0.55)'); g.addColorStop(0.5, 'rgba(60,110,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // a faint chip grid
  c.strokeStyle = 'rgba(140,200,60,0.12)'; c.lineWidth = 2;
  for (let x = 640; x < W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(600, y); c.lineTo(W, y); c.stroke(); }
  // a market line shooting up behind him
  c.strokeStyle = '#8bd400'; c.lineWidth = 10; c.lineJoin = 'round'; c.lineCap = 'round';
  const pts = [[690, 640], [760, 600], [810, 620], [880, 520], [930, 545], [1010, 400], [1060, 430], [1150, 230], [1230, 120]];
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  c.fillStyle = '#8bd400';
  c.beginPath(); c.moveTo(1262, 80); c.lineTo(1206, 108); c.lineTo(1250, 146); c.closePath(); c.fill();
  // Jensen, big: a crisp green rim (the silhouette offset round him), then the bust
  const b = img(T.bust(T.JENSEN, p.expr, 1));
  const bw = 560, bh = bw * (b.height / b.width), bx = 700, by = 150;
  const rim = silhouette(b, '#8bd400');
  for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [0, 7], [-5, -5], [5, -5]]) c.drawImage(rim, bx + dx, by + dy, bw, bh);
  c.drawImage(b, bx, by, bw, bh);
  c.restore();
  title(c, p.headline, 960, 96, p.headline.length > 8 ? 92 : 110, p.color, -0.03);
}

export const Thumb: React.FC<ThumbProps> = (p) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender('thumb'));
  useLayoutEffect(() => {
    loadFonts().then(() => {
      const c = ref.current!.getContext('2d')!;
      c.setTransform(S, 0, 0, S, 0, 0);
      c.lineJoin = 'round'; c.lineCap = 'round';
      leftHalf(c, p);
      rightHalf(c, p);
      // the divider: a white stripe with ink edges
      c.lineCap = 'butt';
      c.strokeStyle = INK; c.lineWidth = 22;
      c.beginPath(); c.moveTo(SPLIT_TOP, -10); c.lineTo(SPLIT_BOT, H + 10); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 12;
      c.beginPath(); c.moveTo(SPLIT_TOP, -10); c.lineTo(SPLIT_BOT, H + 10); c.stroke();
      continueRender(h);
    });
  }, [h, p]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={ref} width={W * S} height={H * S} style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};
