// The Buffett will Short (1080x1920, ~63 s), the user's own script, voice Clamon. Built on the newest rules: chest-up
// framing from frame() (aspect 9/16), dense true-size sets with checked layout, rig.sit, the full mouths, flat colour
// (no glow), warm bright grade. Captions sit at one fixed height (80% down, the user's choice); faces stay in the
// upper part of every frame. Every cut lands on a word (at()).
//   1 hook (office)  2 the receipt: assistant, CFO, HQ staff, Abel's $0  3 the medical fund and the bridge table
//   4 the kids, the $157B mountain, the padlocks, 2034  5 genius or curse, the loop
import * as THREE from 'three';
import { ToonFilm, Shot, move, shake, remap, easeOutCubic } from '../_kit/toonfilm';
import { frame, assertFraming, Subject, Size, FrameOpts } from '../_kit/framing';
import { Callout, FilmDef, Word } from '../../types';
import { Rig, STAND, Pose, ARM } from '../../art/rig';
import * as Tn from '../../art/toon';
import { BUFFETT, BOSANEK, HAMBURG, ABEL, QUICK, LOOMIS, OSBERG, SUSIE, HOWARD, PETER, BOARD_A, BOARD_C, RES_A, RES_B, ENG_B } from '../../art/cast';
import { layer, alignDepth } from '../../v2/layers';
import { ANCHORS as A } from '../../v2/anchors';
import { OfficeSet, wallBoxes, ExecDesk, DeskTop, ChairBack, Will, Can, DESK } from '../../v2/sets/buffett';
import { Receipt, Stamp, Bill, MedCase, BridgeTable, VaultWall, MoneyMountain, Padlock, Hourglass, CalPage } from '../../v2/sets/buffett2';
import { assertLayout } from '../../v2/lib/layout';
import words_ from './words.json';

export const WORDS = words_ as Word[];
export const DURATION = 71.5;
const AR = 9 / 16;
const UNIT = 1 / A.PX_PER_M;
const VB: [number, number, number, number] = [0, 0, A.W, A.H];
const SEAT = 0.47, BZ = 0, WALL_Z = -1.2, DESK_Z = 0.5, TOP_Y = DESK.h * UNIT;
const DBX = -1.6, CFX = 1.6; // where Debbie and the CFO (and later Abel) stand in the office
const BRX = -2.2, BRZ = 0.35; // the bridge table by the window: the middle seat, the seats' depth
const VX = 40; // the vault, far off to the side
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** a word's start time (s), by its text and which occurrence: the cuts follow the voice, never hand-typed seconds */
const at = (w: string, n = 0) => {
  const m = WORDS.filter((x) => x.w === w);
  if (!m[n]) throw new Error(`no word '${w}' #${n}`);
  return m[n].s;
};

function fit(r: Rig, h: number) {
  r.pose(STAND); r.root.updateMatrixWorld(true);
  r.scale *= h / new THREE.Box3().setFromObject(r.root).getSize(new THREE.Vector3()).y;
  r.root.scale.setScalar(r.scale);
}
/** never still: breathing, a slow sway */
const alive = (t: number, s: number): Partial<Pose> => ({ bob: 0.004 * Math.sin(t * 2.2 + s), lean: 0.008 * Math.sin(t * 0.55 + s) });
/** move a card so its drawing's bottom edge (the viewBox bottom) sits at y; layer() cards are centre-anchored */
function setBottom(m: THREE.Object3D, x: number, y: number, z: number) {
  const h = ((m as THREE.Mesh).geometry as THREE.PlaneGeometry).parameters.height * m.scale.y;
  m.position.set(x, y + h / 2, z);
}

class Film extends ToonFilm {
  declare wb: Rig; declare db: Rig; declare cfo: Rig; declare abel: Rig; declare quick: Rig; declare loomis: Rig; declare osberg: Rig;
  declare susie: Rig; declare howard: Rig; declare peter: Rig; declare staff: Rig[];
  declare will: THREE.Mesh; declare can: THREE.Mesh; declare med: THREE.Mesh; declare receipts: THREE.Mesh[]; declare bills: THREE.Mesh[];
  declare stamps: Record<string, THREE.Mesh>; declare locks: THREE.Mesh[][]; declare glass: THREE.Mesh; declare cals: THREE.Mesh[];
  declare framing: { a: number; b: number; subs: Subject[]; size: Size; at: (t: number) => { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number } }[];

  static async create(c: HTMLCanvasElement, o: { width: number; height: number; scale: number }) {
    const f = new Film(c, o);
    const set = OfficeSet(), bottom = -(A.H - A.FLOOR_Y) * UNIT;
    f.scene.add(alignDepth(await layer(set.far, VB, 0, bottom, 0, 1, UNIT), WALL_Z - 4, 0, 1.2, 4));
    f.scene.add(await layer(set.main, VB, 0, bottom, WALL_Z, 1.5, UNIT));
    const prop = async (el: React.ReactElement, vb: [number, number, number, number], x: number, y: number, z: number, res = 3, k = 1) => {
      const m = await layer(el, vb, x, y, z, res, UNIT * k);
      f.scene.add(m);
      return m;
    };
    const card = async (el: React.ReactElement, vb: [number, number, number, number], k: number, res = 2) => f.extra(await prop(el, vb, 0, 0, 0, res, k));
    // the office
    await prop(<ChairBack />, [-120, -190, 240, 192], 0, SEAT, BZ - 0.2);
    await prop(<ExecDesk />, [-DESK.w / 2 - 20, -DESK.h - 10, DESK.w + 40, DESK.h + 12], 0, 0, DESK_Z);
    await prop(<DeskTop />, [-280, -130, 560, 132], 0, TOP_Y, DESK_Z - 0.18);
    f.will = await card(<Will />, [-170, -380, 340, 400], 1 / 3, 3);
    f.can = await card(<Can />, [-45, -75, 90, 150], 1 / 4, 4);
    f.med = await card(<MedCase />, [-200, -330, 400, 340], 1 / 2, 3);
    // the bridge table by the window, its near edge toward us
    await prop(<BridgeTable w={560} />, [-310, -90, 620, 300], BRX, 0.74 - 196 * UNIT, BRZ + 0.55);
    // the receipt (0.62 m wide), its five states; the stamps; the falling bills
    f.receipts = [];
    for (let n = 0; n < 4; n++) f.receipts.push(await card(<Receipt n={n} />, [-370, -510, 740, 1020], 0.62 / 700 / UNIT));
    f.stamps = {
      zero: await card(<Stamp text="$0" size={160} rot={-14} />, [-260, -160, 520, 320], 0.5 / 520 / UNIT),
      eachM: await card(<Stamp text="$20M EACH" size={90} rot={-8} c="#1f8a4a" />, [-460, -120, 920, 240], 0.6 / 920 / UNIT),
      genius: await card(<Stamp text="GENIUS" size={110} rot={-10} c="#1f8a4a" />, [-380, -130, 760, 260], 0.55 / 760 / UNIT),
      curse: await card(<Stamp text="CURSE" size={120} rot={9} />, [-360, -130, 720, 260], 0.55 / 720 / UNIT),
      three: await card(<Stamp text="$3M" size={110} rot={-10} c="#1f8a4a" />, [-220, -120, 440, 240], 0.36 / 440 / UNIT),
    };
    f.bills = [];
    for (let i = 0; i < 14; i++) f.bills.push(await card(<Bill />, [-160, -70, 320, 140], 0.17 / 300 / UNIT, 2));
    // the vault: steel wall and door, the money mountain, padlocks, the hourglass, the calendar pages
    f.scene.add(await layer(<VaultWall />, VB, VX, -0.6, -4, 1.5, UNIT * 1.2));
    await prop(<MoneyMountain />, [-720, -1200, 1440, 1210], VX, 0, -1.6, 2, 1.1);
    f.locks = [];
    for (let i = 0; i < 3; i++) f.locks.push([await card(<Padlock />, [-90, -180, 180, 270], 0.24 / 180 / UNIT), await card(<Padlock open />, [-90, -210, 180, 300], 0.24 / 180 / UNIT)]);
    f.glass = await prop(<Hourglass k={0.55} />, [-190, -660, 380, 670], VX + 3, 0.2, 0, 3, 0.45);
    f.cals = [await card(<CalPage month="DEC" day="15" year="2026" />, [-250, -280, 500, 560], 0.5 / 500 / UNIT), await card(<CalPage month="DEC" day="31" year="2034" />, [-250, -280, 500, 560], 0.5 / 500 / UNIT)];
    f.core.collect(f.scene);
    assertLayout('buffett office wall', wallBoxes());
    for (const fr of f.framing) for (const t of [fr.a, (fr.a + fr.b) / 2, fr.b]) assertFraming(`buffett ${fr.size} @${t.toFixed(2)}`, fr.at(t), fr.subs, fr.size, AR);
    return f;
  }

  build() {
    const r = (who: Tn.Toon, h: number) => { const x = this.rig(who, 0.5); fit(x, h); return x; };
    this.wb = r(BUFFETT, 1.76); this.db = r(BOSANEK, 1.66); this.cfo = r(HAMBURG, 1.78); this.abel = r(ABEL, 1.8);
    this.quick = r(QUICK, 1.68); this.loomis = r(LOOMIS, 1.6); this.osberg = r(OSBERG, 1.64);
    this.susie = r(SUSIE, 1.66); this.howard = r(HOWARD, 1.8); this.peter = r(PETER, 1.78);
    this.staff = [r(BOARD_A, 1.74), r(BOARD_C, 1.66), r(RES_A, 1.78), r(RES_B, 1.7), r(ENG_B, 1.72)];
  }

  /** Buffett in his chair; the can sits in his right hand while `sip` > 0 */
  seat(t: number, expr: Tn.Expr, o: { sip?: number; arm?: [number, number, number] } = {}) {
    const wb = this.wb;
    wb.sit(0, SEAT, BZ);
    const sip = o.sip ?? 0;
    const armR: [number, number, number] = o.arm ?? (sip > 0 ? [ARM.knees[0] + (1.45 - ARM.knees[0]) * sip, ARM.knees[1] + (-2.95 - ARM.knees[1]) * sip, 0.1 * sip] : ARM.knees);
    wb.pose({ ...STAND, ...alive(t, 1), armL: ARM.knees, armR, foreL: 0.55, foreR: o.arm ? 0 : 0.55 * (1 - sip), expr: this.blink(t, 2) ? 'blink' : expr });
    if (sip > 0) {
      wb.root.updateMatrixWorld(true);
      const h = wb.handWorld(1);
      this.can.position.set(h.x, h.y + 0.03, h.z + 0.06);
      this.can.rotation.z = -0.25 * sip;
      this.can.visible = true;
    }
  }
  /** someone standing, alive, hands at rest unless given */
  stand(r: Rig, x: number, z: number, expr: Tn.Expr, t: number, extra: Partial<Pose> = {}) {
    r.place(x, 0, z);
    r.pose({ ...STAND, ...alive(t, x * 3), ...extra, expr: this.blink(t, x * 5) ? 'blink' : expr });
  }
  sitAt(r: Rig, x: number, z: number, expr: Tn.Expr, t: number) {
    r.sit(x, SEAT, z);
    r.pose({ ...STAND, ...alive(t, x * 3), armL: ARM.knees, armR: ARM.knees, foreL: 0.55, foreR: 0.55, expr: this.blink(t, x * 5) ? 'blink' : expr });
  }
  /** a card that pops in at t0 (overshoot) and sits at (x, y-centre, z) */
  popAt(m: THREE.Mesh, t: number, t0: number, x: number, y: number, z: number) {
    m.position.set(x, y, z);
    this.pop(m, t, t0);
  }

  shots(): Shot<this>[] {
    const B: Subject = { rig: this.wb, x: 0, z: BZ, hip: SEAT + 0.02 };
    const S = (rig: Rig, x: number, z: number, seated = false): Subject => ({ rig, x, z, hip: seated ? SEAT + 0.02 : rig.legHeight });
    const pushed = new Map<string, (t: number) => { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number }>();
    const push = (a: number, b: number, subs: Subject[], size: Size, o: FrameOpts = {}, w0 = 1.08) => {
      const key = `${a}|${b}|${size}|${w0}|${JSON.stringify(o)}|${subs.map((x) => x.x + ',' + x.z).join(';')}`;
      if (pushed.has(key)) return pushed.get(key)!;
      const f0 = frame(subs, size, { aspect: AR, ...o, wider: w0 }), f1 = frame(subs, size, { aspect: AR, ...o });
      (this.framing ??= []).push({ a, b, subs, size, at: (t) => ({ pos: move(t, a, b, f0.pos, f1.pos), tgt: move(t, a, b, f0.tgt, f1.tgt), fov: f1.fov }) });
      pushed.set(key, this.framing[this.framing.length - 1].at);
      return pushed.get(key)!;
    };
    const grade = () => ({ warm: 0.06, sat: 0.95 });
    const BG = '#2f4a3c';
    type F = this;
    const sh = (id: string, a: number, b: number, cam: Shot<F>['cam'], act: Shot<F>['act'], fz: number | ((t: number) => number), o: Partial<Shot<F>> = {}): Shot<F> => ({ id, a, b, bg: BG, hand: 0.35, ap: 2.8, grade, cam, act, fz, ...o });
    const desk = (a: number, b: number, k = 1) => (t: number) => ({ pos: move(t, a, b, V(0.12, 1.0, 2.45 - (1 - k) * 0.5), V(0.12, 0.98, 2.25 - (1 - k) * 0.5)), tgt: V(0.12, 0.82, DESK_Z - 0.05), fov: 34 });
    // the receipt hangs in front of the office, the room soft behind it
    const RZ = 1.6;
    const receiptCam = (a: number, b: number) => (t: number) => ({ pos: move(t, a, b, V(0, 1.22, RZ + 1.9), V(0, 1.22, RZ + 1.7)), tgt: V(0, 1.18, RZ), fov: 34 });
    const showReceipt = (f: F, n: number, t: number, t0: number) => {
      const m = f.receipts[n];
      m.position.set(0, 1.18, RZ);
      m.visible = true;
      m.scale.setScalar(1 + 0.05 * Math.exp(-Math.max(0, t - t0) * 12)); // the new row lands with a small kick
    };
    // the slam: the will (or the medical case) drops onto the desk with a bounce
    const drop = (m: THREE.Mesh, t: number, t0: number, x: number) => {
      const k = remap(t, t0 - 0.12, t0);
      const bounce = t > t0 ? 0.012 * Math.exp(-(t - t0) * 14) * Math.abs(Math.sin((t - t0) * 40)) : 0;
      m.visible = true;
      setBottom(m, x, TOP_Y + (1 - k * k) * 0.55 + bounce - 0.02, DESK_Z - 0.05);
      m.rotation.z = (1 - k) * 0.3;
    };

    // ---- times, all from the voice
    const tSlam = at('$160'), tC = at('fortune'), tWill = at('newly'), tCraz = at('plot');
    const tFirst = at('First'), tAsst = at('assistant'), t3 = at('$3'), tHis2 = at('His'), t2 = at('$2'), tEvery = at('Every'), t100 = at('$100,000');
    const tMean = at('Meanwhile'), t0 = at('$0'), tSecond = at('Second'), t20 = at('$20'), tFor = at('for'), tExcept = at('Except');
    const tFav = at('favorite'), tA = at('a', 2), tAnd = at('and', 2), tWild = at('And'), tKids = at('His', 1), t20e = at('$20', 1), tSus = at('kids'), tEach = at('each');
    const tOther = at('The'), tGoes = at('goes'), tAll = at('All'), tUnan = at('unanimously'), tAnd3 = at('and', 3), t2034 = at('2034');
    const tLeave = at('Leaving'), tWhile = at('while'), tBurn = at('burn'), tGen = at('genius'), tOr = at('or'), tDrop = at('Drop');
    // the three kids in the vault, and where the padlocks hang over them
    const KZ = 0.6, KX = [VX - 0.62, VX, VX + 0.62];
    const kids = (f: F, t: number, e: Tn.Expr, e2: Tn.Expr = e) => { f.stand(f.susie, KX[0], KZ, e, t); f.stand(f.howard, KX[1], KZ, e2, t); f.stand(f.peter, KX[2], KZ, e, t); };
    const punch = push(tC, tWill, [B], 'cu', { place: 'center' }, 1.2);
    const two = push(tGoes, tAll, [S(this.susie, KX[0], KZ), S(this.howard, KX[1], KZ)], 'mcu');

    return [
      // ================= 1. THE HOOK: the office =================
      // a tilt-up reveal from his desk to him, sipping his cherry cola
      sh('reveal', 0, tSlam, (t) => {
        const k = 1 - easeOutCubic(remap(t, 0, 0.7)), e = frame([B], 'mcu', { aspect: AR, place: 'center' });
        return { pos: e.pos.clone().add(V(0, -0.42 * k, 0.12 * k)), tgt: e.tgt.clone().add(V(0, -0.5 * k, 0)), fov: e.fov };
      }, (t, f) => f.seat(t, t < 0.9 ? 'neutral' : 'smug', { sip: Math.min(1, remap(t, 0.97, 1.2)) * (1 - remap(t, 1.3, 1.5)) }), BZ, { ap: 2.6 }),
      // SLAM: the gold $160B will lands on the desk
      sh('slam', tSlam, tC, (t) => shake(desk(tSlam, tC)(t), t, tSlam, 0.03), (t, f) => { f.seat(t, 'smug'); drop(f.will, t, tSlam, 0.12); }, DESK_Z - 0.05, { ap: 3.2 }),
      // the 120% punch-in on his eyes: one eyebrow goes up
      sh('punch', tC, tWill, (t) => { const c = punch(t); return { ...c, pos: c.pos.clone().add(V(0, -0.04, 0)), tgt: c.tgt.clone().add(V(0, -0.04, 0)) }; },
        (t, f) => f.seat(t, t < tC + 0.3 ? 'smug' : 'raised'), BZ, { ap: 3 }),
      // the will on the desk, closer
      sh('willClose', tWill, tCraz, desk(tWill, tCraz, 0.6), (t, f) => { f.seat(t, 'smug'); drop(f.will, t, -1, 0.12); }, DESK_Z - 0.05, { ap: 3.4 }),
      // his grin, the frame tipping a little
      sh('grin', tCraz, tFirst, (t) => ({ ...push(tCraz, tFirst, [B], 'mcu', { place: 'center' })(t), roll: 0.06 }), (t, f) => f.seat(t, 'grin'), BZ),

      // ================= 2. THE RECEIPT =================
      sh('debbie', tFirst, tAsst, push(tFirst, tAsst, [S(this.db, DBX, 0)], 'mcu'), (t, f) => f.stand(f.db, DBX, 0, 'smile', t, { armL: ARM.rest, armR: [0.3, -1.6, 0.2] }), 0),
      sh('rcpt1', tAsst, t3 + 0.4, receiptCam(tAsst, t3 + 0.4), (t, f) => showReceipt(f, 0, t, t3), RZ, { ap: 2.2 }),
      sh('debbieYay', t3 + 0.4, tHis2, push(t3 + 0.4, tHis2, [S(this.db, DBX, 0)], 'mcu', {}, 1.12), (t, f) => {
        f.stand(f.db, DBX, 0, 'grin', t, { armL: ARM.cheer, armR: ARM.cheer, bob: 0.03 * Math.abs(Math.sin((t - t3) * 9)) });
        f.popAt(f.stamps.three, t, t3 + 0.5, DBX + 0.12, 1.12, 0.25);
      }, 0),
      sh('cfo', tHis2, t2, push(tHis2, t2, [S(this.cfo, CFX, 0)], 'mcu'), (t, f) => f.stand(f.cfo, CFX, 0, t < tHis2 + 0.5 ? 'deadpan' : 'smile', t, { bob: -0.012 * Math.max(0, Math.sin((t - tHis2) * 7)) }), 0),
      sh('rcpt2', t2, tEvery, receiptCam(t2, tEvery), (t, f) => showReceipt(f, 1, t, t2), RZ, { ap: 2.2 }),
      // the HQ staff: two rows in front of his desk, cheering as the bills come down
      sh('staff', tEvery, t100, (t) => ({ pos: move(t, tEvery, t100, V(0, 1.45, 4.3), V(0, 1.42, 3.8)), tgt: V(0, 1.3, 1.0), fov: 34 }), (t, f) => {
        const xs = [-0.62, 0, 0.62, -0.31, 0.31], zs = [1.25, 1.25, 1.25, 0.85, 0.85];
        const cheer = t > at('six') ? 1 : 0;
        f.staff.forEach((r, i) => f.stand(r, xs[i], zs[i], cheer ? (i % 2 ? 'grin' : 'smile') : 'neutral', t, cheer ? { armL: i % 2 ? ARM.cheer : ARM.rest, armR: ARM.cheer, bob: 0.025 * Math.abs(Math.sin(t * 8 + i)) } : {}));
        f.bills.forEach((m, i) => {
          const t0b = tEvery + 0.6 + (i % 7) * 0.35, k = (t - t0b) / 2.4;
          if (k < 0 || k > 1) return;
          m.visible = true;
          m.position.set(-1 + ((i * 0.37) % 1) * 2 + 0.15 * Math.sin(t * 3 + i), 2.6 - k * 2.4, 1.4 + (i % 3) * 0.2);
          m.rotation.set(0.6 * Math.sin(t * 4 + i), 0, 0.9 * Math.sin(t * 2.5 + i * 2));
        });
      }, 1.1, { ap: 1.6 }),
      sh('rcpt3', t100, tMean, receiptCam(t100, tMean), (t, f) => showReceipt(f, 2, t, t100), RZ, { ap: 2.2 }),
      // Greg Abel: the confident smile, then $0 stamps across his chest; the frame tips 15 degrees and shakes
      sh('abel', tMean, t0, push(tMean, t0, [S(this.abel, CFX, 0)], 'mcu'), (t, f) => f.stand(f.abel, CFX, 0, 'smug', t, { armL: ARM.rest, armR: ARM.rest }), 0),
      sh('abelZero', t0, tSecond, (t) => shake({ ...push(t0, tSecond, [S(this.abel, CFX, 0)], 'mcu', {}, 1.0)(t), roll: 0.26 }, t, t0, 0.04), (t, f) => {
        f.stand(f.abel, CFX, 0, t < t0 + 0.25 ? 'shock' : 'deadpan', t, { armL: ARM.rest, armR: ARM.rest });
        f.popAt(f.stamps.zero, t, t0 + 0.05, CFX, 1.22, 0.18);
      }, 0),

      // ================= 3. THE MEDICAL FUND, THE BRIDGE TABLE =================
      sh('second', tSecond, t20, push(tSecond, t20, [B], 'mcu', { place: 'center' }), (t, f) => f.seat(t, 'raised', { arm: ARM.explain }), BZ),
      sh('medDrop', t20, tFor, (t) => shake(desk(t20, tFor)(t), t, at('million', 2), 0.02), (t, f) => { f.seat(t, 'smug'); drop(f.med, t, at('million', 2), -0.05); }, DESK_Z - 0.05, { ap: 3.2 }),
      sh('medClose', tFor, tExcept, desk(tFor, tExcept, 0.55), (t, f) => { f.seat(t, 'smile'); drop(f.med, t, -1, -0.05); }, DESK_Z - 0.05, { ap: 3.4 }),
      sh('wbWink', tExcept, tFav, push(tExcept, tFav, [B], 'cu', { place: 'center' }), (t, f) => f.seat(t, t < tExcept + 0.6 ? 'sideeye' : 'wink'), BZ),
      sh('osberg', tFav, tA, push(tFav, tA, [S(this.osberg, BRX - 0.62, BRZ, true)], 'mcu'), (t, f) => { f.sitAt(f.osberg, BRX - 0.62, BRZ, 'grin', t); f.sitAt(f.loomis, BRX, BRZ, 'smile', t); }, BRZ),
      sh('loomis', tA, tAnd, push(tA, tAnd, [S(this.loomis, BRX, BRZ, true)], 'mcu'), (t, f) => { f.sitAt(f.loomis, BRX, BRZ, 'raised', t); f.sitAt(f.osberg, BRX - 0.62, BRZ, 'smile', t); f.sitAt(f.quick, BRX + 0.62, BRZ, 'smile', t); }, BRZ),
      sh('quick', tAnd, tWild, push(tAnd, tWild, [S(this.quick, BRX + 0.62, BRZ, true)], 'mcu'), (t, f) => { f.sitAt(f.quick, BRX + 0.62, BRZ, 'grin', t); f.sitAt(f.loomis, BRX, BRZ, 'smile', t); }, BRZ),

      // ================= 4. THE KIDS, THE MOUNTAIN, THE LOCKS, 2034 =================
      sh('wild', tWild, tKids, push(tWild, tKids, [B], 'cu', { place: 'center' }, 1.15), (t, f) => f.seat(t, 'raised'), BZ),
      // wide: three kids, small, in front of the $157B mountain
      sh('vaultWide', tKids, tSus, (t) => ({ pos: move(t, tKids, tSus, V(VX, 1.3, 5.6), V(VX, 1.3, 5.0)), tgt: V(VX, 1.45, -1), fov: 40 }), (t, f) => kids(f, t, 'neutral'), KZ, { bg: '#3a4a44', ap: 1.2 }),
      sh('susie', tSus, t20e, push(tSus, t20e, [S(this.susie, KX[0], KZ)], 'mcu'), (t, f) => kids(f, t, 'smile'), KZ, { bg: '#3a4a44' }),
      sh('howard', t20e, tEach, push(t20e, tEach, [S(this.howard, KX[1], KZ)], 'mcu'), (t, f) => kids(f, t, 'smile', 'smug'), KZ, { bg: '#3a4a44' }),
      sh('peter', tEach, tOther, (t) => push(tEach, tOther, [S(this.peter, KX[2], KZ)], 'mcu')(t), (t, f) => {
        kids(f, t, 'smile');
        f.popAt(f.stamps.eachM, t, tEach + 0.05, KX[2], 1.18, KZ + 0.2);
      }, KZ, { bg: '#3a4a44' }),
      // the tilt up the $157B mountain to the flag
      sh('mountain', tOther, tGoes, (t) => ({ pos: V(VX, move(t, tOther, tGoes, V(0, 0.9, 0), V(0, 4.1, 0)).y, 3.6), tgt: V(VX, move(t, tOther, tGoes, V(0, 0.8, 0), V(0, 4.3, 0)).y, -1.6), fov: 38 }), (t, f) => kids(f, t, 'shock'), -1.6, { bg: '#3a4a44', ap: 1.2 }),
      sh('twoKids', tGoes, tAll, (t) => { const c = two(t); return { ...c, pos: c.pos.clone().add(V(0, -0.14, 0)), tgt: c.tgt.clone().add(V(0, -0.14, 0)) }; }, (t, f) => kids(f, t, 'worried', 'sideeye'), KZ, { bg: '#3a4a44' }),
      // the padlocks: red over each head, all three turn green together on "unanimously"
      sh('locks', tAll, tAnd3, (t) => ({ pos: move(t, tAll, tAnd3, V(VX, 1.75, 4.9), V(VX, 1.75, 4.4)), tgt: V(VX, 1.95, KZ), fov: 38 }), (t, f) => {
        kids(f, t, t < tUnan ? 'worried' : 'shock');
        KX.forEach((x, i) => { const open = t >= tUnan + 0.25; f.popAt(f.locks[i][open ? 1 : 0], t, tAll + i * 0.18, x, 2.05, KZ); if (open) f.locks[i][1].scale.setScalar(1); });
      }, KZ, { bg: '#3a4a44', ap: 1.4 }),
      // the calendar flips from today to DEC 31 2034
      sh('cal', tAnd3, t2034, (t) => ({ pos: V(VX + 1.5, 1.2, 1.6 + 0.9 - remap(t, tAnd3, t2034) * 0.15), tgt: V(VX + 1.5, 1.2, 1.6), fov: 34 }), (t, f) => {
        const flip = at('December');
        const m = f.cals[t < flip ? 0 : 1];
        m.position.set(VX + 1.5, 1.2, 1.6);
        m.visible = true;
        m.rotation.x = t >= flip ? Math.max(0, 1 - (t - flip) / 0.18) * 1.2 : 0;
      }, 1.6, { bg: '#3a4a44', ap: 1.6 }),
      // the hourglass, a fast zoom in on the 2034 plate
      sh('glass', t2034, tLeave, (t) => { const k = easeOutCubic(remap(t, t2034, tLeave)); return { pos: V(VX + 3, 0.8 - 0.4 * k, 2.8 - 1.3 * k), tgt: V(VX + 3, 0.75 - 0.4 * k, 0), fov: 34 }; }, () => undefined, 0, { bg: '#3a4a44', ap: 1.4 }),

      // ================= 5. GENIUS OR CURSE, THE LOOP =================
      sh('leave', tLeave, tWhile, push(tLeave, tWhile, [S(this.db, DBX, 0)], 'mcu'), (t, f) => { f.stand(f.db, DBX, 0, 'grin', t); f.popAt(f.stamps.three, t, tLeave + 0.75, DBX + 0.12, 1.12, 0.25); }, 0),
      sh('glass2', tWhile, tBurn, (t) => ({ pos: V(VX + 3, 0.5, move(t, tWhile, tBurn, V(0, 0, 2.6), V(0, 0, 2.2)).z), tgt: V(VX + 3, 0.5, 0), fov: 34 }), () => undefined, 0, { bg: '#3a4a44', ap: 1.4 }),
      sh('mountain2', tBurn, tGen, (t) => ({ pos: V(VX, 2.2, move(t, tBurn, tGen, V(0, 0, 5.2), V(0, 0, 4.4)).z), tgt: V(VX, 2.0, -1.6), fov: 40 }), (t, f) => kids(f, t, 'worried'), -1.6, { bg: '#3a4a44', ap: 1.0 }),
      sh('genius', tGen, tOr, push(tGen, tOr, [B], 'mcu', { place: 'center' }, 1.1), (t, f) => { f.seat(t, 'smug'); f.popAt(f.stamps.genius, t, tGen + 0.1, 0, 1.08, 0.3); }, BZ),
      sh('curse', tOr, tDrop, push(tOr, tDrop, [S(this.abel, CFX, 0)], 'mcu', {}, 1.1), (t, f) => {
        f.stand(f.abel, CFX, 0, 'grimace', t);
        f.popAt(f.stamps.curse, t, tOr + 0.15, CFX, 1.42, 0.25);
      }, 0),
      // the loop: back on Buffett, a wink, the same frame the video opens on
      sh('loop', tDrop, DURATION + 1, push(tDrop, DURATION, [B], 'mcu', { place: 'center' }, 1.06), (t, f) => f.seat(t, t < tDrop + 0.4 ? 'smug' : 'wink'), BZ),
    ];
  }
}

const tag = (a: number, b: number, text: string, sub: string, color = '#e0b050'): Callout => ({ a, b, kind: 'box', text, sub, x: 0.5, y: 0.1, color });
const callouts: Callout[] = [
  tag(at('First'), at('assistant'), 'DEBBIE BOSANEK', 'HIS ASSISTANT'),
  tag(at('His'), at('$2'), 'MARC HAMBURG', 'CFO'),
  tag(at('Meanwhile'), at('$0'), 'GREG ABEL', 'NEW CEO', '#d8262a'),
  tag(at('favorite'), at('a', 2), 'BRIDGE PARTNER', 'SHARON OSBERG', '#2a8a5a'),
  tag(at('a', 2), at('and', 2), 'CAROL LOOMIS', 'RETIRED FORTUNE WRITER', '#2a8a5a'),
  tag(at('and', 2), at('And'), 'BECKY QUICK', 'CNBC', '#2a8a5a'),
  tag(at('kids'), at('$20', 1), 'SUSIE', 'DAUGHTER'),
  tag(at('$20', 1), at('each'), 'HOWARD', 'SON'),
  tag(at('each'), at('The'), 'PETER', 'SON'),
];

export const buffett: FilmDef = {
  id: 'BuffettWill', duration: DURATION, words: WORDS, voice: 'buffett/voice.wav', vignette: 0.35, callouts,
  captions: {
    words: 3, minHold: 0.6, y: 0.8, lead: 0.08, font: 'Montserrat', weight: 800, size: 82, color: '#FFFFFF', stroke: 6, strokeColor: '#000000',
    shadow: '0px 6px 10px rgba(0,0,0,0.5)', upper: true, pop: 1.06, greenPop: 1.15,
    green: '^\\$|^\\d|million|billion|2034', red: '^\\$0|craziest|unanimously',
  },
  create: (c, o) => Film.create(c, o),
};
