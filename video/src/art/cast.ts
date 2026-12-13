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
