// 2.5D set layers: draw a 2D vector set (React SVG) into a three.js texture, so each depth layer can be a card in the
// scene and our toon rigs can stand between them. 1 SVG unit = U metres.
import React from 'react';
// @ts-ignore no bundled types for react-dom/server; runtime is fine
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { staticFile } from 'remotion';

export const U = 1 / 300;

let css: Promise<string> | null = null;
/** the fonts, embedded (an SVG drawn as an image can't see the page's fonts) */
export function fontCss() {
  css ??= (async () => {
    const out: string[] = [];
    for (const [file, w] of [['Inter-Black.ttf', 900], ['Inter-Bold.ttf', 700]] as const) {
      const b = new Uint8Array(await (await fetch(staticFile(`fonts/${file}`))).arrayBuffer());
      let s = '';
      for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
      out.push(`@font-face{font-family:Inter;font-weight:${w};src:url(data:font/ttf;base64,${btoa(s)})}`);
    }
    return out.join('');
  })();
  return css;
}

/** an SVG element drawn into a texture, cropped to the viewBox [x, y, w, h] */
export async function svgTex(el: React.ReactElement, vb: [number, number, number, number], res = 2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2] * res}" height="${vb[3] * res}"><style>${await fontCss()}</style>${renderToStaticMarkup(el)}</svg>`;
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

/** a standing card for a layer: the viewBox's bottom edge sits at y, centred on x, at depth z */
export async function layer(el: React.ReactElement, vb: [number, number, number, number], x: number, y: number, z: number, res = 2, unit = U) {
  const map = await svgTex(el, vb, res);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(vb[2] * unit, vb[3] * unit),
    new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02 }));
  // the depth pass (DOF) sees the drawing's silhouette, not its rectangle
  m.userData.normalMaterial = new THREE.ShaderMaterial({
    uniforms: { map: { value: map } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }',
  });
  m.position.set(x, y + (vb[3] * unit) / 2, z);
  return m;
}

/** a card at depth z that, seen from a straight-on camera at (cx, cy, camZ), covers exactly what the same drawing
 * would cover at z = 0 (so far layers line up with the tracks, then parallax and blur when the camera moves) */
export function alignDepth(mesh: THREE.Mesh, z: number, cx: number, cy: number, camZ: number) {
  const k = (camZ - z) / camZ;
  mesh.scale.multiplyScalar(k);
  mesh.position.set(cx + (mesh.position.x - cx) * k, cy + (mesh.position.y - cy) * k, z);
  return mesh;
}
