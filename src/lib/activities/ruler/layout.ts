import type { LengthRow } from '$lib/activities/measure/Lengths.svelte';
import { CHILDREN } from '$lib/activities/measure/activity';
import type { LongThing } from '$lib/math/measure';

/** Px per square in a palmos picture. */
export const PALMO_SQUARE = 14;

/** A thing and each child's palmos laid end to end from 0, `shown` of each so far (all by default). */
export function palmosRows(
	thing: LongThing,
	size: number,
	widths: [number, number],
	shown = [size / widths[0], size / widths[1]],
	numbers = false
): LengthRow[] {
	const width = size * PALMO_SQUARE;
	return [
		{ thing: { t: thing, x: 0, w: width } },
		...widths.map((w, i) => ({
			label: CHILDREN[i],
			units: { u: 'palmo' as const, xs: Array.from({ length: shown[i] }, (_, k) => k * w * PALMO_SQUARE), w: w * PALMO_SQUARE, numbers }
		}))
	];
}
