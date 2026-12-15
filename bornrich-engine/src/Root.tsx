import React from 'react';
import { Composition } from 'remotion';
import { FilmPlayer, FilmProps } from './Film';
import { FILMS } from './films';
import { Thumb, ThumbProps } from './Thumb';
import { Banner } from './Banner';
import { FaceSheet } from './v2/FaceSheet';
import { V2Proto } from './v2/Proto';

// One composition per film (9x16 unless the film sets its own width and height), 30 fps, as long as its narration.
export const RemotionRoot: React.FC = () => (
  <>
    {FILMS.map((f) => (
      <Composition
        key={f.id}
        id={f.id}
        component={FilmPlayer}
        durationInFrames={Math.round(f.duration * 30)}
        fps={30}
        width={f.width ?? 1080}
        height={f.height ?? 1920}
        defaultProps={{ film: f.id, quality: 0, scale: 1, captions: true, audio: false } as FilmProps}
      />
    ))}
    {/* YouTube thumbnail variants (one frame, 1280x720; render with --outscale 2 and downsample) */}
    {([
      ['ThumbA', { headline: '$5 TRILLION', color: '#8bd400', expr: 'smug', kidExpr: 'glare' }],
      ['ThumbB', { headline: 'KING OF AI', color: '#ff5a2a', expr: 'smug', kidExpr: 'grimace' }],
      ['ThumbC', { headline: 'AGE 63', color: '#ffffff', expr: 'glare', kidExpr: 'stern' }],
    ] as [string, ThumbProps][]).map(([id, props]) => (
      <Composition key={id} id={id} component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={props} />
    ))}
    <Composition id="V2Proto" component={V2Proto} durationInFrames={1} fps={30} width={1080} height={1920} />
    {/* channel banner (render with --outscale 2 -> 2560x1440) */}
    <Composition id="BannerA" component={Banner} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ tagline: 'NOBODY IS BORN RICH' }} />
    <Composition id="BannerB" component={Banner} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ tagline: 'YOUR POV TO RICH' }} />
    <Composition id="FaceSheet" component={FaceSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ who: 'PAVEL' }} />
    </>
);
