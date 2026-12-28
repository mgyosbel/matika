import type { BuiltUnit } from './unit';
import { n1 } from './n1';
import { n2 } from './n2';
import { n3 } from './n3';
import { n4 } from './n4';
import { n5 } from './n5';
import { n6 } from './n6';
import { s1 } from './s1';
import { s2 } from './s2';
import { s3 } from './s3';
import { s4 } from './s4';
import { s5 } from './s5';
import { s6 } from './s6';
import { s7a } from './s7a';
import { s7b } from './s7b';
import { s8 } from './s8';
import { s9 } from './s9';
import { s10 } from './s10';
import { g1 } from './g1';
import { g2 } from './g2';
import { g3 } from './g3';
import { g4 } from './g4';
import { g5 } from './g5';
import { g7 } from './g7';
import { g8 } from './g8';
import { p1 } from './p1';
import { p2 } from './p2';
import { e1 } from './e1';
import { e2 } from './e2';
import { e4 } from './e4';
import { m1 } from './m1';
import { m2 } from './m2';
import { m3 } from './m3';
import { m5 } from './m5';
import { x1 } from './x1';
import { m6 } from './m6';
import { m7 } from './m7';
import { m8 } from './m8';
import { x2 } from './x2';

export type { BuiltUnit } from './unit';

<<<<<<< HEAD
export const BUILT: Record<string, BuiltUnit> = { n1, n2, n3, n4, n5, n6, s1, s2, s3, s4, s5, s6, s7a, s7b, s8, s9, s10, g1, g2, g3, g4, g5, g7, p1, p2, e1, e2, e4, m1, m2, m3, m5, m6, m7, m8, x1, x2 };
=======
export const BUILT: Record<string, BuiltUnit> = { n1, n2, n3, n4, n5, n6, s1, s2, s3, s4, s5, s6, s7a, s7b, s8, s9, s10, g1, g2, g3, g4, g5, g7, g8, p1, p2, e1, e2, e4, m1, m2, m3, m5, m6, m7, x1, x2 };
>>>>>>> origin/epic/medida

export const BUILT_IDS = new Set(Object.keys(BUILT));
