// 2.5D set test (Short, 1080x1920): our toon rig (young Jensen at 15) standing inside the v2 diner kitchen, built as
// depth layers - wall card, sink card, a real floor plane and front props - so a slow camera move shows parallax.
import React from 'react';
// @ts-ignore no bundled types for react-dom/server; runtime is fine
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { staticFile } from 'remotion';
import { Core, DEFAULT_GRADE } from '../../engine/core';
import { FilmDef } from '../../types';
import { Rig, STAND } from '../../art/rig';
import { J15 } from '../../art/cast';
import { Kitchen, KLayer } from '../../v2/Proto';

const U = 1 / 300; // metres per SVG unit
const WALL_Z = -1.6;

async function fontCss() {
  const b = new Uint8Array(await (await fetch(staticFile('fonts/Inter-Black.ttf'))).arrayBuffer());
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return `@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/ttf;base64,${btoa(s)})}`;
}

/** draw some kitchen layers (SVG) into a texture, cropped to the viewBox [x, y, w, h] */
async function layerTex(css: string, layers: KLayer[], vb: [number, number, number, number], res = 2) {
  const body = renderToStaticMarkup(<Kitchen layers={layers} />);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2] * res}" height="${vb[3] * res}"><style>${css}</style>${body}</svg>`;
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  const cv = document.createElement('canvas');
  cv.width = vb[2] * res; cv.height = vb[3] * res;
  cv.getContext('2d')!.drawImage(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function plane(tex: THREE.Texture, w: number, h: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02 }));
  return m;
}

class Film {
  core: Core;
  scene = new THREE.Scene();
  kid = new Rig(J15, 0.5);
  constructor(canvas: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    this.core = new Core(canvas, o);
  }
  async build() {
    const css = await fontCss();
    // wall: SVG rows 0-1560, standing on the floor line (y = 0) at WALL_Z
    const wall = plane(await layerTex(css, ['wall'], [0, 0, 1080, 1560]), 1080 * U, 1560 * U);
    wall.position.set(0, 780 * U, WALL_Z);
    // the sink: same drawing coordinates, pulled 0.5 m toward us and scaled down so it still lines up from the camera
    const sink = plane(await layerTex(css, ['sink'], [600, 760, 480, 520]), 480 * U, 520 * U);
    sink.position.set((840 - 540) * U, (1560 - 1020) * U, WALL_Z + 0.5);
    // floor: the checker on a real ground plane (repeat the strip)
    const ft = await layerTex(css, ['floor'], [0, 1560, 1080, 360], 1);
    ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    ft.repeat.set(1, 4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1080 * U, 4 * 360 * U), new THREE.MeshBasicMaterial({ map: ft }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, WALL_Z + (2 * 360 * U));
    // front props (bucket, trash): standing on the floor, 0.9 m in front of the kid
    const front = plane(await layerTex(css, ['front'], [0, 1230, 1080, 610]), 1080 * U, 610 * U);
    front.position.set(0.45, 305 * U - 0.02, 0.7);
    this.scene.add(wall, sink, floor, front);
    // the kid: our toon rig, scaled to ~1.7 m, standing between the sink and the front props
    this.kid.pose({ ...STAND, expr: 'deadpan' });
    this.scene.add(this.kid.root);
    this.kid.root.updateMatrixWorld(true);
    const h = new THREE.Box3().setFromObject(this.kid.root).getSize(new THREE.Vector3()).y;
    this.kid.scale *= 1.7 / h;
    this.kid.root.scale.setScalar(this.kid.scale);
    this.kid.place(-0.35, 0, -0.2);
    this.core.collect(this.scene);
    return this;
  }
  frame(t: number) {
    this.kid.pose({ ...STAND, expr: (t + 0.6) % 3.2 < 0.1 ? 'blink' : 'deadpan' });
    const cam = this.core.camera;
    cam.fov = 44;
    cam.updateProjectionMatrix();
    const k = Math.min(1, t / 4);
    cam.position.set(-0.7 + 0.5 * k, 1.25, 3.0 - 0.4 * k); // slow push and slide: the layers part
    cam.lookAt(-0.3, 1.15, WALL_Z);
    cam.updateMatrixWorld();
    this.core.begin();
    this.core.setLayer(0);
    this.scene.updateMatrixWorld();
    this.core.view(this.scene, 1, { clear: new THREE.Color('#dfeae5'), ink: 0, inkFar: 60, bloom: 0, bloomThreshold: 1 });
    this.core.finish({ ...DEFAULT_GRADE, exposure: 1.0, sat: 1.05, lift: 0.0 });
  }
  dispose() {
    this.core.dispose();
  }
}

export const settest: FilmDef = {
  id: 'SetTest', duration: 4, words: [], width: 1080, height: 1920, noCaptions: true,
  create: (c, o) => new Film(c, o).build(),
};
