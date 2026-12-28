import type { Unit } from '$lib/engine/types';
import type { SubtractionProblem } from '$lib/math/subtraction';
import { checkInS6, unitS6 } from './s6';
import { unitS7a } from './s7a';

/** A built Unit: its Lessons, its Reto if it has one, and whether it records progress yet. */
export type BuiltUnit = { unit: (seed?: number) => Unit; checkIn?: (seed?: number) => SubtractionProblem[]; tracked: boolean };

export const BUILT: Record<string, BuiltUnit> = {
	s6: { unit: unitS6, checkIn: checkInS6, tracked: true },
	// Not wired to progress yet (#16).
	s7a: { unit: unitS7a, tracked: false }
};

export const BUILT_IDS = new Set(Object.keys(BUILT));
