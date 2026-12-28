import { describe, expect, it } from 'vitest';
import { CHECK_IN_SIZE, checkInS6 } from './s6';
import { regroupingColumns } from '$lib/math/subtraction';

describe('checkInS6', () => {
	it('has 6–8 distinct Regrouping problems', () => {
		const ps = checkInS6(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(CHECK_IN_SIZE).toBeGreaterThanOrEqual(6);
		expect(CHECK_IN_SIZE).toBeLessThanOrEqual(8);
		expect(new Set(ps.map((p) => `${p.minuend}-${p.subtrahend}`)).size).toBe(ps.length);
		for (const p of ps) expect(regroupingColumns(p.minuend, p.subtrahend)).toEqual([0]);
	});
	it('generates fresh problems per seed', () => {
		expect(checkInS6(1)).not.toEqual(checkInS6(2));
	});
	it('terminates with repeats when fewer distinct problems exist', () => {
		const few = (seed: number) => ({ minuend: 50 + (seed % 3), subtrahend: 19 });
		const ps = checkInS6(0, few);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.minuend)).size).toBe(3);
	});
});
