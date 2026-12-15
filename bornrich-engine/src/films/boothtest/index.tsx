// 2.5D scene test #2 (Short, 1080x1920): 1993, the diner booth. Three of our toon rigs sit between the booth back and
// the table; wall, booth, men and table are separate depths, so the push-in parts them.
import React from 'react';
import * as THREE from 'three';
import { Core, DEFAULT_GRADE } from '../../engine/core';
import { FilmDef } from '../../types';
import { Rig, STAND } from '../../art/rig';
import * as Tn from '../../art/toon';
import { J30, CO1, CO2 } from '../../art/cast';
import { layer } from '../../v2/layers';
import { BoothWall, BoothBack, BoothTable, BoothSeat } from '../../v2/sets/booth';

const SEAT = 0.46;

class Film {
  core: Core;
  scene = new THREE.Scene();
  men: [Rig, Tn.Expr][] = [[new Rig(CO1, 0.5), 'raised'], [new Rig(J30, 0.5), 'grin'], [new Rig(CO2, 0.5), 'sideeye']];
  constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    this.core = new Core(canvas, o);
  }
  async build() {
    this.scene.add(
      await layer(<BoothWall />, [0, 0, 1200, 1500], 0, 0, -1.3),
      await layer(<BoothBack />, [0, 0, 1200, 560], 0, 0, -0.6),
      await layer(<BoothSeat />, [0, 0, 1200, 160], 0, 0, -0.05),
      await layer(<BoothTable />, [0, 0, 1200, 420], 0, 0, 0.3),
    );
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ color: '#6a3a26' }));
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    this.men.forEach(([r, e], i) => {
      r.pose({ ...STAND, expr: e });
      this.scene.add(r.root);
      r.root.updateMatrixWorld(true);
      const h = new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
      r.scale *= (i === 1 ? 1.76 : 1.8) / h;
      r.root.scale.setScalar(r.scale);
      r.place((i - 1) * 0.78, SEAT - r.legHeight, -0.3); // hips on the seat: they sit, legs hidden by the table
    });
    this.core.collect(this.scene);
    return this;
  }
  frame(t: number) {
    this.men.forEach(([r, e], i) => {
      const blink = (t + i * 1.1) % 3.3 < 0.1;
      r.pose({ ...STAND, expr: blink ? 'blink' : e, armL: [0.35, 0.9, 0], armR: [0.35, 0.9, 0] });
    });
    const cam = this.core.camera;
    cam.fov = 34;
    cam.updateProjectionMatrix();
    const k = Math.min(1, t / 4) ** 0.8;
    cam.position.set(0.2 - 0.2 * k, 1.12, 4.3 - 1.5 * k); // push in on Jensen
    cam.lookAt(0, 1.18 + 0.08 * k, -1.3);
    cam.updateMatrixWorld();
    this.core.begin();
    this.core.setLayer(0);
    this.scene.updateMatrixWorld();
    this.core.view(this.scene, 1, { clear: new THREE.Color('#e9c46a'), ink: 0, inkFar: 60, bloom: 0, bloomThreshold: 1 });
    this.core.finish({ ...DEFAULT_GRADE, lift: 0 });
  }
  dispose() {
    this.core.dispose();
  }
}

export const boothtest: FilmDef = {
  id: 'BoothTest', duration: 4, words: [], width: 1080, height: 1920, noCaptions: true,
  create: (c, o) => new Film(c, o).build(),
};
