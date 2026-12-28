import { describe, expect, it } from 'vitest';
import { RETO_SIZE, retoS6 } from './s6';
import { regroupingColumns } from '$lib/math/subtraction';

describe('retoS6', () => {
	it('has 6–8 distinct Regrouping problems', () => {
		const ps = retoS6(7);
		expect(ps).toHaveLength(RETO_SIZE);
		expect(RETO_SIZE).toBeGreaterThanOrEqual(6);
		expect(RETO_SIZE).toBeLessThanOrEqual(8);
		expect(new Set(ps.map((p) => `${p.minuend}-${p.subtrahend}`)).size).toBe(ps.length);
		for (const p of ps) expect(regroupingColumns(p.minuend, p.subtrahend)).toEqual([0]);
	});
	it('generates fresh problems per seed', () => {
		expect(retoS6(1)).not.toEqual(retoS6(2));
	});
});
