import { describe, expect, it } from 'vitest';
import { layoutPoints } from './jump-line';

describe('layoutPoints', () => {
	it('keeps order, fits the line and spaces close points apart', () => {
		const xs = layoutPoints([47, 57, 56], 40, 600, 70);
		expect(xs.get(47)).toBeCloseTo(40);
		expect(xs.get(57)).toBeCloseTo(600);
		expect(xs.get(57)! - xs.get(56)!).toBeGreaterThanOrEqual(70 - 1e-9);
		expect(xs.get(56)!).toBeGreaterThan(xs.get(47)!);
	});

	it('is to scale when nothing is close', () => {
		const xs = layoutPoints([0, 30, 60], 0, 600, 70);
		expect(xs.get(30)).toBeCloseTo(300);
	});

	it('fits up to seven points', () => {
		const xs = layoutPoints([20, 30, 40, 50, 60, 70, 80], 40, 600, 70);
		expect(xs.get(80)).toBeCloseTo(600);
	});
});
