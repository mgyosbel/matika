import { CHILDREN } from './activity';
import { nameOf, rowUnits, UNITS, type LongThing, type MeasureProblem, type MeasuringUnit } from '$lib/math/measure';
import type { LengthRow } from './Lengths.svelte';

/** A length picture: its rows, width, squared paper and start lines, all in viewBox px. */
export type LengthLayout = { rows: LengthRow[]; width: number; grid: number; lines: number[]; dashed: boolean };

/** Px per square in compare and order pictures, and per unit in count pictures. */
export const SQUARE = 24;
export const UNIT_W = 34;
const CUBITO = 22;

/** Units laid end to end from 0, `n` of them. */
const endToEnd = (n: number, w: number) => Array.from({ length: n }, (_, i) => i * w);
/** `n` units spread evenly so the last ends at `length`: with gaps when they don't fill it, overlapping when too many. */
export const spread = (n: number, w: number, length: number) => (n === 1 ? [0] : Array.from({ length: n }, (_, i) => (i * (length - w)) / (n - 1)));

/** A thing measured with `size` units laid end to end, optionally numbered. */
export function measured(thing: LongThing, unit: MeasuringUnit, size: number, shown = size, numbers = false): LengthLayout {
	const width = size * UNIT_W;
	return {
		rows: [{ thing: { t: thing, x: 0, w: width } }, { units: { u: unit, xs: endToEnd(shown, UNIT_W), w: UNIT_W, numbers } }],
		width,
		grid: 0,
		lines: [0],
		dashed: false
	};
}

/** The length picture of a problem, or null when it has none. `guided` adds the helps of a Guided Step. */
export function lengthLayout(p: MeasureProblem, guided: boolean): LengthLayout | null {
	switch (p.type) {
		case 'compare': {
			if (p.dim !== 'length') return null;
			const aligned = p.starts[0] === p.starts[1];
			const rows = p.things.map((t, i) => ({ label: nameOf(t).one, thing: { t: t as LongThing, x: p.starts[i] * SQUARE, w: p.sizes[i] * SQUARE } }));
			const width = Math.max(...p.sizes.map((s, i) => s + p.starts[i])) * SQUARE;
			if (aligned) return { rows, width, grid: 0, lines: [0], dashed: false };
			return { rows, width: 14 * SQUARE, grid: SQUARE, lines: guided ? p.starts.map((s) => s * SQUARE) : [], dashed: true };
		}
		case 'order':
			return {
				rows: p.things.map((t, i) => ({ label: nameOf(t).one, thing: { t, x: 0, w: p.sizes[i] * SQUARE } })),
				width: Math.max(...p.sizes) * SQUARE,
				grid: 0,
				lines: [0],
				dashed: false
			};
		case 'count':
			return measured(p.thing, p.unit, p.size, p.size, guided);
		case 'which-right': {
			const width = p.size * UNIT_W;
			const rows: LengthRow[] = [{ thing: { t: p.thing, x: 0, w: width } }];
			for (const i of [0, 1]) rows.push({ label: CHILDREN[i], units: { u: p.unit, xs: spread(rowUnits(p, i), UNIT_W, width), w: UNIT_W } });
			return { rows, width, grid: 0, lines: [0], dashed: false };
		}
		case 'unit-size': {
			const width = p.cubitos * CUBITO;
			const rows: LengthRow[] = [{ thing: { t: p.thing, x: 0, w: width } }];
			for (const u of p.units) {
				const w = UNITS[u].cubitos * CUBITO;
				rows.push({ label: UNITS[u].many, units: { u, xs: endToEnd(p.cubitos / UNITS[u].cubitos, w), w, numbers: guided } });
			}
			return { rows, width, grid: 0, lines: [0], dashed: false };
		}
		default:
			return null;
	}
}
