// Jakob Fugger, about 1473, a cleric-in-training: one chest-up shot, praying in a stone chapel corner at dawn.
// Character test for the habit, the 'fringe' hair and the praying hands; framed with films/_kit/framing (upper body).
import * as THREE from 'three';
import { ToonFilm, Shot, move } from '../_kit/toonfilm';
import { frame, assertFraming, Subject } from '../_kit/framing';
import { FilmDef } from '../../types';
import { Rig, STAND, ARM, PX } from '../../art/rig';
import { FUGGER_MONK } from '../../art/cast';
import { layer } from '../../v2/layers';
import { ANCHORS as A, At } from '../../v2/anchors';
import { INK, o } from '../../v2/kit';
import { Wall, Floor, WindowFrame, Sky, Tint } from '../../v2/lib/room';

const UNIT = 1 / A.PX_PER_M, ROOM = 0.74, WALL_Z = -1.2, Z = 0;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];
const HANDS = 1.35;

/** top-centre: a plain wooden cross on the wall */
function WallCross() {
  return <g><rect x={-12} y={0} width={24} height={170} fill="#6a4426" {...o} strokeWidth={4} /><rect x={-56} y={40} width={112} height={22} fill="#6a4426" {...o} strokeWidth={4} /><rect x={-8} y={4} width={6} height={160} fill="#fff" opacity={0.15} /></g>;
}
/** bottom-centre: a stone ledge with three candles (flat flames, no glow) and wax drips */
function Candles() {
  return (
    <g>
      <rect x={-170} y={-30} width={340} height={30} fill="#9c8a6e" {...o} strokeWidth={4} />
      {[[-90, 120], [0, 170], [90, 90]].map(([x, h]) => (
        <g key={x}>
          <rect x={x - 16} y={-30 - h} width={32} height={h} rx={4} fill="#efe6cf" {...o} strokeWidth={3} />
          <path d={`M${x - 16} ${-30 - h + 14} q8 18 14 0`} fill="#e2d6b8" />
          <line x1={x} y1={-30 - h} x2={x} y2={-30 - h - 10} stroke={INK} strokeWidth={3} />
          <path d={`M${x} ${-30 - h - 48} C${x + 14} ${-30 - h - 26} ${x + 10} ${-30 - h - 10} ${x} ${-30 - h - 10} C${x - 10} ${-30 - h - 10} ${x - 14} ${-30 - h - 26} ${x} ${-30 - h - 48} Z`} fill="#f2c050" stroke={INK} strokeWidth={2.5} />
          <path d={`M${x} ${-30 - h - 30} c4 8 3 14 0 16 c-3 -2 -4 -8 0 -16 Z`} fill="#fff4d0" />
        </g>
      ))}
    </g>
  );
}
/** bottom-centre at the wrists: two palms pressed together, fingers up, thumbs side by side in front (rig canvas px) */
function PrayHands({ skin }: { skin: string }) {
  const sh = '#c89a80';
  const half = (s: 1 | -1) => (
    <g transform={`scale(${s} 1)`}>
      <path d="M0 0 L-58 -6 C-66 -60 -62 -120 -50 -160 C-40 -200 -24 -226 -6 -232 C-2 -232 0 -230 0 -226 Z" fill={s > 0 ? skin : sh} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-196, -176, -154].map((y, i) => <path key={i} d={`M${-46 + i * 4} ${y} q-8 -4 -12 -12`} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />)}
      <path d="M-2 -50 C-14 -60 -20 -88 -17 -110 C-15 -120 -6 -120 -4 -110 C-3 -92 -2 -70 -1 -52 Z" fill={s > 0 ? skin : sh} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
  return <g>{half(-1)}{half(1)}<line x1={0} y1={-226} x2={0} y2={-6} stroke={INK} strokeWidth={4} /></g>;
}

const SET = {
  far: <g><Sky tod="dawn" /></g>,
  main: (
    <g>
      <Wall id="chapel" kind="brick" c="#b8a688" c2="#9e8c70" holes={[[1180, 130, 240, 420]]} />
      <WindowFrame x={1180} y={130} w={240} h={420} arch cols={1} rows={3} c="#6a4a30" />
      <At x={760} y={330}><WallCross /></At>
      <At x={760} y={A.HORIZON_Y - 20}><Candles /></At>
      <Floor kind="tiles" c="#8a7a62" c2="#6e5e48" />
      <Tint tod="dawn" />
    </g>
  ),
};

class Film extends ToonFilm {
  declare jf: Rig; declare hands: THREE.Mesh;
  static async create(c: HTMLCanvasElement, op: { width: number; height: number; scale: number }) {
    const f = new Film(c, op);
    const u = UNIT * ROOM, bottom = -(A.H - A.FLOOR_Y) * u;
    f.scene.add(await layer(SET.far, VB, 0, bottom, WALL_Z - 3, 1, u * 1.6));
    f.scene.add(await layer(SET.main, VB, 0, bottom, WALL_Z, 1.5, u));
    const k = PX * f.jf.scale * HANDS; // drawn a little bigger than the rig's hands: they are the subject of the shot
    f.hands = await layer(<PrayHands skin={FUGGER_MONK.skin} />, [-70, -240, 140, 250], 0, 0, Z + 0.02, 2, k);
    f.scene.add(f.hands);
    f.core.collect(f.scene);
    const S: Subject = { rig: f.jf, x: 0, z: Z, hip: f.jf.legHeight };
    for (const t of [0, 3, 6]) assertFraming(`fugger @${t}`, f.shotList[0].cam(t), [S], 'mcu');
    return f;
  }
  build() {
    this.jf = this.rig(FUGGER_MONK, 0.5);
    this.jf.pose(STAND); this.jf.root.updateMatrixWorld(true);
    this.jf.scale *= 1.72 / new THREE.Box3().setFromObject(this.jf.root).getSize(new THREE.Vector3()).y;
    this.jf.root.scale.setScalar(this.jf.scale);
  }
  shots(): Shot<this>[] {
    const S: Subject = { rig: this.jf, x: 0, z: Z, hip: this.jf.legHeight };
    const f0 = frame([S], 'mcu', { wider: 1.08, place: 'left', side: 0.15 }), f1 = frame([S], 'mcu', { place: 'left', side: 0.1 });
    return [{
      id: 'pray', a: 0, b: 6, bg: '#e9a3a0', hand: 0.35, fz: Z, ap: 2.6, grade: () => ({ warm: 0.06, sat: 0.92 }),
      cam: (t) => ({ pos: move(t, 0, 6, f0.pos, f1.pos), tgt: move(t, 0, 6, f0.tgt, f1.tgt), fov: f1.fov }),
      act: (t, f) => {
        f.jf.place(0, 0, Z);
        const br = 0.004 * Math.sin(t * 1.9);
        f.jf.pose({ ...STAND, expr: t > 3.4 && t < 4.4 ? 'blink' : t > 1.2 && f.blink(t, 2) ? 'blink' : 'neutral', bob: br, lean: 0.006 * Math.sin(t * 0.5),
          armL: ARM.pray, armR: ARM.pray });
        // the rig's own hands hide inside the sleeves; one drawn pair of praying hands sits between the wrists
        f.jf.arms.forEach((a) => (a.end!.visible = false));
        f.jf.root.updateMatrixWorld(true);
        const l = f.jf.handWorld(0), r = f.jf.handWorld(1);
        f.hands.position.set((l.x + r.x) / 2, Math.max(l.y, r.y) + ((240 - 10) * PX * f.jf.scale * HANDS) / 2 - 0.03, Z + 0.03);
      },
    }];
  }
}
export const fugger: FilmDef = {
  id: 'FuggerTest', duration: 6, words: [], width: 1920, height: 1080, noCaptions: true, vignette: 0.5,
  callouts: [{ a: 0.4, b: 5.8, kind: 'place', text: 'JAKOB FUGGER', sub: 'HERRIEDEN · 1473', x: 0.06, y: 0.1 }],
  create: (c, op) => Film.create(c, op),
};
