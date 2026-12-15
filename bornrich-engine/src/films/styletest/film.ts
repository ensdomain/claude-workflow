// A look test for the detailed cartoon style (toon.ts): two short shots of the Senate hearing. Shot 1: Jensen at
// the witness table, the camera pushing in, a blink, then worry. Shot 2: a senator at the dais, talking.
import * as THREE from 'three';
import { Core, DEFAULT_GRADE, Grade } from '../../engine/core';
import { easeInOutSine, noise1, remap } from '../../engine/util';
import * as T from '../../art/toon';

export const DURATION = 4;
const BW = 2.0; // bust width, metres (canvas 1000 x 1200 at 500 px a metre)
const BH = 3.4; // canvas 1000 x 1700

export class Film {
  core: Core;
  scene = new THREE.Scene();
  jensen!: THREE.Mesh;
  senA!: THREE.Mesh;
  senB!: THREE.Mesh;

  static create(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    return new Film(canvas, o);
  }
  private constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    this.core = new Core(canvas, o);
    this.build();
    this.core.collect(this.scene);
  }

  card(map: THREE.Texture, w: number, h: number, x: number, y: number, z: number, o: { center?: boolean; additive?: boolean } = {}) {
    const g = new THREE.PlaneGeometry(w, h);
    if (!o.center) g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map, transparent: true, alphaTest: o.additive ? 0 : 0.02, depthWrite: !o.additive,
      blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
    }));
    // the depth pass (DOF) must see the drawing's silhouette, not the whole rectangle; glows write no depth at all
    m.userData.normalMaterial = new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, cut: { value: o.additive ? 2 : 0.5 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform float cut; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < cut) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }',
    });
    m.position.set(x, y, z);
    this.scene.add(m);
    return m;
  }
  /** Swap a card's drawing (both the colour and the depth pass). */
  setMap(m: THREE.Mesh, map: THREE.Texture) {
    (m.material as THREE.MeshBasicMaterial).map = map;
    (m.userData.normalMaterial as THREE.ShaderMaterial).uniforms.map.value = map;
  }

  build() {
    const bg = T.galleryBG();
    // shot 1: Jensen at the witness table
    this.card(bg, 8.4, 4.725, 0, 0.3, -5, { center: true });
    this.card(T.glowTex('#ff9a50'), 2.6, 2.6, 0, 0.62, -0.4, { center: true, additive: true });
    this.jensen = this.card(T.bust(T.JENSEN, 'neutral'), BW, BH, 0, -2.09, 0);
    this.card(T.tableFront('MR. HUANG', 1520), 4, 1.28, 0, -1.6, 0.5);
    this.card(T.microphone(), 0.3, 0.7, -0.42, -0.8, 0.7);
    // shot 2: a senator at the dais, a colleague behind
    const X = 100;
    this.card(bg, 8.4, 4.725, X, 0.3, -5, { center: true });
    this.senB = this.card(T.bust(T.SEN_B, 'stern'), BW * 0.9, BH * 0.9, X + 1.35, -2.05, -1.4);
    this.card(T.glowTex('#ffb070'), 2.4, 2.4, X, 0.62, -0.4, { center: true, additive: true });
    this.senA = this.card(T.bust(T.SEN_A, 'neutral'), BW, BH, X, -2.09, 0);
    this.card(T.tableFront('SENATOR', 520), 4, 1.28, X, -1.6, 0.5);
    this.card(T.microphone(), 0.3, 0.7, X + 0.42, -0.8, 0.7);
  }

  frame(t: number, fps: number, quality: number) {
    const shot2 = t >= 2;
    const u = shot2 ? remap(t, 2, 4) : remap(t, 0, 2);
    const X = shot2 ? 100 : 0;
    // a slow push with a sideways drift (the parallax), and a tiny handheld wobble
    const z = 4.3 - 0.4 * easeInOutSine(u);
    const dx = (shot2 ? -0.12 : 0.12) * (u - 0.5);
    const cam = this.core.camera;
    cam.fov = 30;
    cam.updateProjectionMatrix();
    cam.position.set(X + dx + noise1(t * 1.3, 1) * 0.01, 0.3 + noise1(t * 1.1, 2) * 0.008, z);
    cam.lookAt(X + dx * 0.4, 0.22, 0);
    cam.updateMatrixWorld();
    // acting: Jensen blinks, then worries; the senator talks
    this.setMap(this.jensen, T.bust(T.JENSEN, t > 0.55 && t < 0.66 ? 'blink' : t > 1.05 ? 'worried' : 'neutral'));
    this.setMap(this.senA, T.bust(T.SEN_A, Math.floor(t / 0.11) % 3 === 0 ? 'stern' : 'talk'));
    for (const b of [this.jensen, this.senA]) b.scale.y = 1 + 0.004 * Math.sin(t * 2.4);
    this.core.begin();
    this.core.setLayer(0);
    this.scene.updateMatrixWorld();
    this.core.view(this.scene, 1, { clear: new THREE.Color('#1a0c0a'), ink: 0, inkFar: 60, bloom: 0.35, bloomThreshold: 0.9, focus: z, aperture: 5 });
    const g: Grade = { ...DEFAULT_GRADE, exposure: 1.08, sat: 1.12, contrast: 1.05, lift: 0.02 };
    this.core.finish(g);
  }

  dispose() {
    this.core.dispose();
  }
}
