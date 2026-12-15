// Face check: one toon in many expressions, cropped to head and shoulders (dev tool, 1920x1080).
import React, { useEffect, useRef } from 'react';
import * as T from '../art/toon';
import * as C from '../art/cast';

const EXPRS: T.Expr[] = ['neutral', 'smug', 'grin', 'stern', 'glare', 'shock', 'raised', 'deadpan', 'grimace', 'sideeye'];
export const FaceSheet: React.FC<{ who: string }> = ({ who }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, 1920, 1080);
    if (who.includes(',')) {
      // lineup: one row per character (up to 3), five expressions each, so faces can be compared side by side
      const names = who.split(',').slice(0, 4);
      const ex: T.Expr[] = ['neutral', 'stern', 'smile', 'shock', 'sideeye'];
      names.forEach((n, row) => ex.forEach((e, i) => {
        const img = T.bust((C as Record<string, unknown>)[n] as T.Toon, e, 1).image as HTMLCanvasElement;
        const rh = 1080 / names.length;
        c.drawImage(img, 150, 0, 700, 760, i * 384, row * rh, rh * 0.92, rh);
        c.fillStyle = '#2b2421'; c.font = '900 24px sans-serif'; if (i === 0) c.fillText(n, 8, row * rh + 28);
      }));
      return;
    }
    const toon = (C as Record<string, unknown>)[who] as T.Toon;
    EXPRS.forEach((e, i) => {
      const img = T.bust(toon, e, 1).image as HTMLCanvasElement;
      c.drawImage(img, 120, 40, 760, 820, (i % 5) * 384, Math.floor(i / 5) * 540, 384, 414 * 1.3);
      c.fillStyle = '#2b2421'; c.font = '900 28px sans-serif'; c.fillText(e, (i % 5) * 384 + 16, Math.floor(i / 5) * 540 + 36);
    });
  }, [who]);
  return <canvas ref={ref} width={1920} height={1080} />;
};
