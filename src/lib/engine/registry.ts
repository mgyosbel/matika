import type { AnyActivity } from './types';

/** Every Diagnosed mistake id of `activities`; throws if two Activities claim the same id. */
export function distinctMistakes(activities: readonly AnyActivity[]): Set<string> {
	const out = new Set<string>();
	for (const a of activities)
		for (const m of a.mistakes) {
			if (out.has(m)) throw new Error(`Diagnosed mistake "${m}" is claimed twice (${a.id})`);
			out.add(m);
		}
	return out;
}
