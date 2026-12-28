import { distinctMistakes } from '$lib/engine/registry';
import type { AnyActivity } from '$lib/engine/types';
import { subtraction } from './subtraction/activity';

/** Every shipped Activity. Add a new one here (and its view in views.ts). */
export const ACTIVITIES = [subtraction] as const satisfies readonly AnyActivity[];

export type ActivityId = (typeof ACTIVITIES)[number]['id'];

const MISTAKES = distinctMistakes(ACTIVITIES);

/** A Diagnosed mistake some Activity can report; Backup import accepts only these. */
export const isDiagnosedMistake = (v: unknown): boolean => typeof v === 'string' && MISTAKES.has(v);
