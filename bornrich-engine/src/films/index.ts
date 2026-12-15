// Every film in this project. A new film: copy films/starter (the minimal template, a day and a night look) or
// films/mill (the full worked example) to films/<name>, then add it here.
import { FilmDef } from '../types';
import { coldopen } from './coldopen';
import { styletest } from './styletest';
import { rigtest } from './rigtest';
import { settest } from './settest';
import { boothtest } from './boothtest';
import { short1 } from './short1';
import { anchortest } from './anchortest';
import { elontest } from './elontest';
import { durov } from './durov';
import { den } from './den';
import { fugger } from './fugger';
import { schreibstube } from './schreibstube';
import { throneroom } from './throneroom';
import { venice } from './venice';
import { banquet } from './banquet';
import { buffett } from './buffett';
import { coldopenToon } from './coldopen_toon';
import { ch1 } from './ch1';
import { ch5 } from './ch5';
import { ch4 } from './ch4';
import { ch3 } from './ch3';
import { ch2 } from './ch2';
import { mill } from './mill';
import { starterDay, starterNight } from './starter';

export const FILMS: FilmDef[] = [buffett, ch5, ch4, ch3, ch2, ch1, rigtest, settest, boothtest, short1, anchortest, elontest, durov, den, fugger, schreibstube, throneroom, venice, banquet, coldopenToon, styletest, coldopen, mill, starterDay, starterNight];
