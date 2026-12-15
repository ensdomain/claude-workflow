// A look test for the full-body rig (src/art/rig.ts): Jensen walking at us, the kid scrubbing beside a toilet.
import * as THREE from 'three';
import { Core, DEFAULT_GRADE } from '../../engine/core';
import { FilmDef } from '../../types';
import * as T from '../../art/toon';
import { Rig, walk, STAND } from '../../art/rig';

class Film {
  core: Core;
  scene = new THREE.Scene();
  a = new Rig(T.JENSEN, 0.42);
  b = new Rig(T.KID, 0.42);
  constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    this.core = new Core(canvas, o);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#8a7a6a' }));
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    this.a.place(-0.8, 0, 0);
    this.b.place(0.8, 0, 0);
    this.scene.add(this.a.root, this.b.root);
    this.core.collect(this.scene);
  }
  frame(t: number) {
    this.a.pose(walk(t * 1.6, 'neutral'));
    const s = Math.sin(t * 9);
    this.b.pose({ ...STAND, expr: 'worried', armR: [0.5, 0.9 + 0.25 * s, 0.2], handR: 'grip', armL: [0.15, 0.1, 0], legL: [0.08, 0], legR: [0.08, 0] });
    const cam = this.core.camera;
    cam.fov = 35;
    cam.updateProjectionMatrix();
    cam.position.set(0, 1.0, 5.2);
    cam.lookAt(0, 0.95, 0);
    cam.updateMatrixWorld();
    this.core.begin();
    this.core.setLayer(0);
    this.scene.updateMatrixWorld();
    this.core.view(this.scene, 1, { clear: new THREE.Color('#d8c8b0'), ink: 0, inkFar: 60, bloom: 0.2, bloomThreshold: 0.95 });
    this.core.finish({ ...DEFAULT_GRADE, exposure: 1.05, sat: 1.1, lift: 0.02 });
  }
  dispose() {
    this.core.dispose();
  }
}

export const rigtest: FilmDef = { id: 'RigTest', duration: 2, words: [], width: 1920, height: 1080, noCaptions: true, create: (c, o) => new Film(c, o) };
