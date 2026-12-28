import type { BuiltUnit } from './unit';
import { s6 } from './s6';
import { s7a } from './s7a';
import { s7b } from './s7b';

export type { BuiltUnit } from './unit';

export const BUILT: Record<string, BuiltUnit> = { s6, s7a, s7b };

export const BUILT_IDS = new Set(Object.keys(BUILT));
