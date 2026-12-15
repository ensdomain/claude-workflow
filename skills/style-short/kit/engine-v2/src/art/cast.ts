// The recurring cast after the cold open. Generic toons (src/art/toon.ts), not likenesses: the narration and the HUD
// say who they are. Ages: Jensen is born in 1963; the chapters move him from 5 to 30.
import { Toon, KID, TEEN, JENSEN } from './toon';

/** Jensen at about five (Tainan, Thailand). */
export const J5: Toon = { ...KID, young: 0.8, heavy: 0.7, topColor: '#e8c84a', seed: 30 };
/** At nine, in Kentucky: the cold open's kid. */
export const J9: Toon = KID;
/** At fifteen, the Denny's busboy. */
export const J15: Toon = { ...TEEN, topColor: '#f2f0ea', shirt: '#f2f0ea', pants: '#2a2a30', seed: 13 };
/** At thirty, 1993: black hair, a blazer, no leather yet. */
export const J30: Toon = { ...JENSEN, hairColor: '#17151a', grey: 0, top: 'suit', topColor: '#55688a', shirt: '#f0ece2', age: 0.2, stubble: 0.05, seed: 20 };
/** His older brother, two years ahead. */
export const BRO: Toon = { ...KID, hair: 'side', young: 0.55, jaw: 0.95, heavy: 0.3, topColor: '#7a4a8a', seed: 31 };
export const BRO11: Toon = { ...BRO, young: 0.45, topColor: '#4a6a3a', seed: 32 };

export const DAD: Toon = { skin: '#e2ae86', hair: 'side', hairColor: '#1a181c', grey: 0, top: 'suit', topColor: '#e8e4da', shirt: '#ffffff', tie: '#2a3a5a', age: 0.35, stubble: 0, monolid: true, jaw: 1.02, seed: 33 };
export const MOM: Toon = { skin: '#eebc96', hair: 'bob', hairColor: '#16141a', grey: 0, top: 'suit', topColor: '#b8485a', shirt: '#f6eee4', age: 0.25, stubble: 0, monolid: true, jaw: 0.88, seed: 34 };
/** The uncle in Tacoma. */
export const UNCLE: Toon = { skin: '#e0aa82', hair: 'short', hairColor: '#24201e', grey: 0.15, top: 'suit', topColor: '#6a5a44', shirt: '#efe8da', tie: '#8a3a2a', age: 0.45, stubble: 0, monolid: true, jaw: 1.06, heavy: 0.4, seed: 35 };
/** The seventeen-year-old roommate in Kentucky: big, tough, kind under it. */
export const ROOMMATE: Toon = { skin: '#efc29e', hair: 'short', hairColor: '#6a4a2e', grey: 0, top: 'suit', topColor: '#d8d4c8', shirt: '#d8d4c8', pants: '#3a4a6a', age: 0.1, stubble: 0.35, jaw: 1.16, heavy: 0.6, seed: 36 };
/** Older boys on the path to class. */
export const BULLY_A: Toon = { skin: '#f0c4a2', hair: 'short', hairColor: '#b88a4a', grey: 0, top: 'suit', topColor: '#8a2a2a', shirt: '#e8e2d4', pants: '#2a3048', age: 0.05, stubble: 0.1, jaw: 1.1, heavy: 0.3, young: 0.2, seed: 37 };
export const BULLY_B: Toon = { skin: '#d8a07a', hair: 'side', hairColor: '#2a2018', grey: 0, top: 'suit', topColor: '#3a5a3a', shirt: '#e8e2d4', pants: '#3a3028', age: 0.05, stubble: 0.1, jaw: 1.08, heavy: 0.2, young: 0.2, seed: 38 };
// 1993: the two co-founders at the booth (generic toons, not likenesses), as in the cold open
export const CO1: Toon = { skin: '#f0c4a2', hair: 'short', hairColor: '#5a3a24', grey: 0, top: 'suit', topColor: '#7a5a3a', shirt: '#e8e2d4', age: 0.3, stubble: 0.5, jaw: 1.04, heavy: 0.3, seed: 21 };
export const CO2: Toon = { skin: '#eec6a6', hair: 'side', hairColor: '#2a2018', grey: 0, top: 'suit', topColor: '#3c5a46', shirt: '#f2efe8', age: 0.3, stubble: 0, jaw: 0.95, seed: 22 };
// 1996: the console maker's executives across the table in Tokyo (generic toons, not likenesses)
export const EXEC_A: Toon = { skin: '#e8b890', hair: 'side', hairColor: '#1a181c', grey: 0.35, top: 'suit', topColor: '#2a2e3a', shirt: '#f2f0ea', age: 0.6, stubble: 0, jaw: 1.0, seed: 41 };
export const EXEC_B: Toon = { skin: '#eebe98', hair: 'short', hairColor: '#16141a', grey: 0.1, top: 'suit', topColor: '#3a3a44', shirt: '#eef0f4', age: 0.4, stubble: 0, jaw: 0.96, seed: 42 };
export const EXEC_C: Toon = { skin: '#e4b28a', hair: 'balding', hairColor: '#2a2420', grey: 0.6, top: 'suit', topColor: '#24283a', shirt: '#f4f2ec', age: 0.75, stubble: 0, jaw: 1.04, seed: 43 };
// the mid-2000s: the same man as J30 on his way to JENSEN (today): the hair starts to grey, and the leather jacket arrives
export const J42: Toon = { ...JENSEN, hairColor: '#24222a', grey: 0.14, age: 0.45, stubble: 0.1, seed: 1 };
// 2012: a small university research team (generic toons, not likenesses)
export const RES_A: Toon = { skin: '#f0c8a6', hair: 'short', hairColor: '#4a3424', grey: 0, top: 'suit', topColor: '#5a6a7a', shirt: '#e8e4da', age: 0.15, stubble: 0.3, jaw: 0.98, seed: 51 };
export const RES_B: Toon = { skin: '#eebe98', hair: 'side', hairColor: '#2a2018', grey: 0, top: 'suit', topColor: '#7a4a3a', shirt: '#efe8dc', age: 0.1, stubble: 0, jaw: 0.94, seed: 52 };
export const RES_C: Toon = { skin: '#f2cdb0', hair: 'balding', hairColor: '#8a8a8a', grey: 0.8, top: 'suit', topColor: '#4a4a52', shirt: '#f0ece4', age: 0.8, stubble: 0.2, jaw: 1.0, seed: 53 };
// 2026: the board of directors (generic toons, not likenesses)
export const BOARD_A: Toon = { skin: '#f0c4a2', hair: 'side', hairColor: '#8a8a8a', grey: 0.7, top: 'suit', topColor: '#2a3040', shirt: '#eef0f4', age: 0.7, stubble: 0, jaw: 1.02, seed: 61 };
export const BOARD_B: Toon = { skin: '#c88e6a', hair: 'short', hairColor: '#1a1816', grey: 0.2, top: 'suit', topColor: '#3a2e2a', shirt: '#f2efe8', age: 0.5, stubble: 0.2, jaw: 1.0, seed: 62 };
export const BOARD_C: Toon = { skin: '#eebe98', hair: 'bob', hairColor: '#4a3020', grey: 0.1, top: 'suit', topColor: '#4a2a3a', shirt: '#f4f0ea', age: 0.45, stubble: 0, jaw: 0.92, seed: 63 };
// BornRich #2 test: a toon of the rocket founder at 37 (2008): swept brown hair, dark tee-like top, no tie.
// A cartoon, not a likeness: the narration and HUD say who he is.
export const ELON37: Toon = { skin: '#f0c6a4', hair: 'swept', hairColor: '#5a4030', grey: 0, top: 'suit', topColor: '#24262c', shirt: '#24262c', pants: '#2c3040', age: 0.3, stubble: 0.15, jaw: 1.12, heavy: 0.25, seed: 70 };
// factory engineers in navy work polos (generic)
export const ENG_A: Toon = { skin: '#e8b890', hair: 'short', hairColor: '#2a2018', grey: 0, top: 'suit', topColor: '#2c4268', shirt: '#2c4268', pants: '#5a5a5e', age: 0.15, stubble: 0.3, jaw: 1.0, seed: 71 };
export const ENG_B: Toon = { skin: '#c88e6a', hair: 'side', hairColor: '#1a1816', grey: 0, top: 'suit', topColor: '#2c4268', shirt: '#2c4268', pants: '#5a5a5e', age: 0.1, stubble: 0, jaw: 0.94, seed: 72 };
// BornRich: the messaging-app founder (a toon, not a likeness; the narration names him). His look: pale, a narrow
// sharp jaw, dark hair slicked hard back with a side part, thick straight brows, all black, lean.
export const PAVEL: Toon = { skin: '#f2d4c0', hair: 'slick', hairColor: '#241a16', grey: 0, top: 'tee', topColor: '#141418', shirt: '#141418', pants: '#16161a', shoes: '#0e0e10', age: 0.12, stubble: 0.12, jaw: 0.93, heavy: 0, seed: 80 };
/** the same man in a black suit and black shirt (boardroom, Paris) */
export const PAVEL_SUIT: Toon = { ...PAVEL, top: 'suit', topColor: '#18181c', shirt: '#1e1e24' };
/** in the ice bath: bare shoulders (the tee in skin tone, no ribbing shows above the water) */
export const PAVEL_BARE: Toon = { ...PAVEL, topColor: PAVEL.skin, shirt: PAVEL.skin };
// generic extras for the 10-shot test
export const STUDENT_A: Toon = { skin: '#f0c8a6', hair: 'short', hairColor: '#6a4a2e', grey: 0, top: 'suit', topColor: '#5a6a4a', shirt: '#e8e2d4', age: 0.05, stubble: 0, jaw: 0.96, seed: 81 };
export const BOARD_X: Toon = { skin: '#eebe98', hair: 'balding', hairColor: '#6a6a6a', grey: 0.6, top: 'suit', topColor: '#2a2e3a', shirt: '#eef0f4', tie: '#6a2a2a', age: 0.7, stubble: 0, jaw: 1.1, heavy: 0.5, seed: 82 };
export const BOARD_Y: Toon = { skin: '#f0c4a2', hair: 'side', hairColor: '#3a3028', grey: 0.3, top: 'suit', topColor: '#3a3a44', shirt: '#eef0f4', tie: '#2a3a5a', age: 0.5, stubble: 0, jaw: 1.04, heavy: 0.3, seed: 83 };
export const COP_A: Toon = { skin: '#e8b890', hair: 'short', hairColor: '#2a2018', grey: 0, top: 'suit', topColor: '#1e2a44', shirt: '#9ab0d0', pants: '#1e2a44', age: 0.2, stubble: 0.3, jaw: 1.08, seed: 84 };
export const COP_B: Toon = { skin: '#c88e6a', hair: 'short', hairColor: '#1a1816', grey: 0, top: 'suit', topColor: '#1e2a44', shirt: '#9ab0d0', pants: '#1e2a44', age: 0.25, stubble: 0, jaw: 1.02, seed: 85 };
/** Pavel at 16: the same face, younger, an open plaid overshirt on a white tee. */
export const PAVEL_TEEN: Toon = { ...PAVEL, young: 0.22, stubble: 0, top: 'suit', topColor: '#2c3a5c', shirt: '#eeebe4', print: { kind: 'plaid', c: '#151c34' } };
/** His older brother at 19: the maths kid, soft round face, messy brown hair, a striped tee. */
export const NIKOLAI: Toon = { skin: '#f0d0b8', hair: 'shaggy', hairColor: '#6a4a30', grey: 0, top: 'tee', topColor: '#efeae0', shirt: '#efeae0', pants: '#3a4258', shoes: '#2a2a30', age: 0.05, stubble: 0.08, jaw: 1.02, heavy: 0.25, young: 0.12, print: { kind: 'stripes', c: '#2e3e6e' }, seed: 91 };
/** Jakob Fugger as a young cleric-in-training (Herrieden, about 1473): a narrow young face, calm brown eyes, a choppy
 *  brown fringe, a plain brown hooded habit with a shoulder cape, rope belt and rosary. */
export const FUGGER_MONK: Toon = { skin: '#f0cfb0', hair: 'fringe', hairColor: '#5a3a22', grey: 0, top: 'habit', topColor: '#6e4c30', shirt: '#6e4c30', pants: '#5e4028', shoes: '#3a2818', age: 0.02, stubble: 0, jaw: 0.92, young: 0.14, seed: 95 };
/** Jakob Fugger, the Augsburg merchant-banker, about 60 (after Dürer's c.1518 portrait, in our own toon style):
 *  pale, clean-shaven, a long face with a wide bare forehead, high cheekbones, a long prominent nose, thin pressed lips,
 *  a firm rounded chin, deep-set eyes looking slightly away; short hair under a gold-netted cap; a heavy dark coat with
 *  a broad brown fur collar over a black doublet */
export const FUGGER: Toon = {
  skin: '#f0d4c2', hair: 'cap', hairColor: '#7a6048', grey: 0, top: 'furcoat', topColor: '#1c1a1f', shirt: '#121014', fur: '#7a5230',
  pants: '#1a181c', shoes: '#2a1e16', age: 0.75, stubble: 0, blush: 0.2, jaw: 0.94,
  long: 0.7, chin: 0.45, nose: 1, lips: 0.85, deep: 0.8, cheek: 0.8, gaze: -0.6, brows: 'straight', eyeKind: 'narrow', noseKind: 'hook', mouthKind: 'down', seed: 96, sleeve: 'soft',
};
/** Archduke Sigismund of Tyrol, "Rich in Coin", about 60: fat, red-faced and sweating, clean-shaven, heavy cheeks and a
 *  double chin, hooded deep-set eyes, a strong broad nose, a small firm mouth; wavy greying hair under a tall dark fur
 *  hat; an oversized crimson velvet robe with a dark sable collar over a gold brocade doublet */
export const SIGISMUND: Toon = {
  skin: '#eaa58c', hair: 'mane', hairColor: '#d6d3cc', grey: 0, chain: true, top: 'furcoat', topColor: '#7a1828', shirt: '#b08a2c', fur: '#3a2a22', furW: 0.5,
  pants: '#3a1018', shoes: '#2a1a14', age: 0.6, stubble: 0, heavy: 1, jaw: 1.12, blush: 2.4,
  nose: 0.4, lips: 0.3, chin: 0.3, deep: 0.6, sweat: 1, jowls: 1, brows: 'bushy', eyeKind: 'droopy', noseKind: 'bulb', mouthKind: 'heavy', seed: 97, sleeve: 'soft',
};
/** Archbishop-Elector Albrecht of Brandenburg, mid-30s (after Cranach and Dürer): a pear-shaped head, narrow at the temples
 *  with a heavy fleshy lower face and double chin, large slightly bulging dark eyes under heavy lids, a long straight
 *  nose with a fleshy tip, a small full pursed mouth, clean-shaven; short wavy dark hair under a scarlet biretta;
 *  crimson silk with gold-brocade cope bands and a jewelled clasp over a white shirt buttoned to the neck */
export const ALBRECHT: Toon = {
  skin: '#efc6a8', hair: 'biretta', hairColor: '#4a3020', grey: 0, top: 'cope', topColor: '#a8142a', shirt: '#f4f0e8',
  pants: '#7a1020', shoes: '#2a1a14', age: 0.3, stubble: 0, jaw: 1.02, blush: 0.9,
  pear: 1, long: 0.35, chin: 0.15, jowls: 0.8, nose: 0.6, bulb: 0.8, lips: -0.9, mouthW: 0.75, bigEye: 0.5, lid: 0.45, brows: 'arched', noseKind: 'straight', mouthKind: 'bow', seed: 98, sleeve: 'soft',
};
/** Johann Tetzel, the Dominican indulgence preacher, about 50 (after the engraved portraits): stocky, a broad fleshy face
 *  under a big bald dome, a double chin, round intense blue eyes, a prominent wide nose, clean-shaven, a tonsure with
 *  curly dark hair round the sides; white tunic and scapular, black cappa and capuce, black belt, rosary */
export const TETZEL: Toon = {
  skin: '#eebd9f', hair: 'tonsure', hairColor: '#3a2a20', grey: 0.1, top: 'dominican', topColor: '#ebe5d8', shirt: '#ebe5d8', cloak: '#1e1c22',
  pants: '#ebe5d8', shoes: '#1e1a18', age: 0.5, stubble: 0, heavy: 0.6, jaw: 1.08, blush: 1.2,
  pear: -0.6, chin: 0.1, jowls: 0.9, nose: 0.6, lips: -0.3, deep: 0.2,
  brows: 'tapered', noseKind: 'wide', mouthKind: 'wide', eyeKind: 'round', eyeColor: '#5a8ac0', seed: 99, sleeve: 'soft',
};
/** Emperor Charles V, about 48 (after the mid-century portraits): a narrow long face with a spacious forehead and the
 *  Habsburg jaw (jutting lower face, lips that never meet, a heavy lower lip), a trimmed reddish-chestnut beard, large
 *  distant blue eyes, an aquiline nose; flat hair under a black velvet cap; all black with a fur collar and the Golden Fleece */
export const CHARLES_V: Toon = {
  skin: '#f0d0b8', hair: 'beret', hairColor: '#8a4e2e', grey: 0.1, top: 'furcoat', topColor: '#141216', shirt: '#0e0c10', fur: '#4a3426', furW: 0.6,
  pants: '#141216', shoes: '#141216', age: 0.45, stubble: 0, blush: 0.5, jaw: 0.94,
  long: 0.75, chin: 0.05, nose: 0.8, cheek: 0.4, bigEye: 0.4, gaze: 0.35, beard: 0.6, fleece: true,
  brows: 'thin', noseKind: 'hook', mouthKind: 'jut', eyeColor: '#5a88c8', seed: 100, sleeve: 'soft',
};
/** Pope Leo X (Giovanni de' Medici), about 40 (after Raphael's portrait): a very broad, soft, fleshy face, heavy jowls and
 *  a double chin, prominent bulging short-sighted eyes, a big fleshy nose, a small full pursed mouth, clean-shaven, dark
 *  hair barely showing under a red velvet camauro; a red velvet ermine-trimmed mozzetta over a white damask rochet */
export const LEO_X: Toon = {
  skin: '#e6bc96', hair: 'camauro', hairColor: '#3a2a20', grey: 0, top: 'mozzetta', topColor: '#ede6d8', shirt: '#f6f2ea', cloak: '#a8162a',
  pants: '#ede6d8', shoes: '#a8162a', age: 0.6, stubble: 0, heavy: 1.2, jaw: 1.24, blush: 1, long: 0, pear: 0.2,
  chin: 0, jowls: 1.4, nose: 1, lips: -0.5, mouthW: 0.9, bigEye: 0.8, gaze: 0.25,
  brows: 'thin', eyeKind: 'droopy', noseKind: 'wide', mouthKind: 'heavy', seed: 101, sleeve: 'soft',
};
