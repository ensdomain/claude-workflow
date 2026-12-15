// 2.5D in their grammar (16:9): flat drawn cards at depths, a straight-on camera, a slow sideways drift + push so
// the cards slide past each other, depth blur on the far card. Tracks from anchors.tsx: the MAIN card's FLOOR_Y is
// world y = 0, so our rigs (feet at y = 0) stand exactly on the drawn pavement.
import React from 'react';
import * as THREE from 'three';
import { ToonFilm, Shot, V, move } from '../_kit/toonfilm';
import { FilmDef } from '../../types';
import { STAND } from '../../art/rig';
import * as Tn from '../../art/toon';
import { DAD, MOM, BRO, J5 } from '../../art/cast';
import { layer, alignDepth } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { TainanFar, TainanMain, TainanFront } from '../../v2/sets/tainan';

const UNIT = 1 / A.PX_PER_M; // metres per SVG px
const CAM_Z = 9.4; // straight-on: fov 24 at 9.4 m shows the 1920 px card edge to edge
const CY = (A.FLOOR_Y - A.H / 2) * UNIT; // the frame's centre line, in world y
const px = (x: number) => (x - A.W / 2) * UNIT;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];

class Film extends ToonFilm {
  declare fam: [ReturnType<ToonFilm['rig']>, number, Tn.Expr][];
  static async create(c: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    const f = new Film(c, o);
    const bottom = -(A.H - A.FLOOR_Y) * UNIT; // the card's bottom edge, so FLOOR_Y lands on y = 0
    f.scene.add(
      alignDepth(await layer(<TainanFar />, VB, 0, bottom, 0, 1, UNIT), -6, 0, CY, CAM_Z),
      await layer(<TainanMain />, VB, 0, bottom, 0, 2, UNIT),
      alignDepth(await layer(<TainanFront />, VB, 0, bottom, 0, 2, UNIT), 1.2, 0, CY, CAM_Z),
    );
    f.core.collect(f.scene);
    return f;
  }
  build() {
    const mk = (who: Tn.Toon, h: number) => {
      const r = this.rig(who, 0.5);
      r.pose(STAND); r.root.updateMatrixWorld(true);
      r.scale *= h / new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
      r.root.scale.setScalar(r.scale);
      return r;
    };
    // positions in the drawing's px, on the FLOOR track
    this.fam = [[mk(DAD, 1.72), 640, 'smile'], [mk(MOM, 1.6), 1180, 'smile'], [mk(BRO, 1.25), 1330, 'neutral'], [mk(J5, 1.02), 1450, 'grin']];
  }
  shots(): Shot<this>[] {
    return [{
      id: 'family', a: 0, b: 6, bg: '#bfe0ee', hand: 0.4, fz: 0, ap: 2.2,
      cam: (t) => ({ pos: move(t, 0, 6, V(-0.25, CY, CAM_Z), V(0.25, CY, CAM_Z - 0.5)), tgt: move(t, 0, 6, V(-0.25, CY, 0), V(0.35, CY, 0)), fov: 24 }),
      act: (t, f) => { for (const [r, x, e] of f.fam) { r.place(px(x), 0, 0.05); r.pose({ ...STAND, expr: f.blink(t, x) ? 'blink' : e }); } },
    }];
  }
}

export const anchortest: FilmDef = { id: 'AnchorTest', duration: 6, words: [], width: 1920, height: 1080, noCaptions: true, create: (c, o) => Film.create(c, o) };
