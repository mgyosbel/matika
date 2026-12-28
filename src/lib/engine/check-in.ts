import type { Activity } from './types';

const MAX_TRIES = 200;

/**
 * Fresh problems for a Unit Check-in: no repeats (by the Activity's key) while enough distinct
 * problems exist. Gives up after a bounded number of tries and fills the rest with repeats,
 * so it always terminates.
 */
export function checkInProblems<P>(
	activity: Pick<Activity<P>, 'key'>,
	generate: (seed: number, index: number) => P,
	seed: number,
	size: number
): P[] {
	const out: P[] = [];
	const seen = new Set<string>();
	for (let i = 0; out.length < size && i < MAX_TRIES; i++) {
		const p = generate(seed + i, i);
		if (!seen.has(activity.key(p))) {
			seen.add(activity.key(p));
			out.push(p);
		}
	}
	for (let i = 0; out.length < size; i++) out.push(out.length ? out[i % out.length] : generate(seed + i, i));
	return out;
}
