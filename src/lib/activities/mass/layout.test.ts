import { describe, expect, it } from 'vitest';
import { BUCKET_MAX } from '$lib/math/mass';
import { markY, vesselWalls, waterPath, type VesselKind } from './layout';

/** Volume per unit of height is the width between the walls at that height. */
const widthAt = (kind: VesselKind, y: number, top: number, bottom: number) => {
	const [[lt, lb], [rt, rb]] = vesselWalls(kind);
	const t = (y - top) / (bottom - top);
	return rt + (rb - rt) * t - (lt + (lb - lt) * t);
};

describe('vessels', () => {
	for (const [kind, marks] of [
		['jug', 4],
		['bucket', BUCKET_MAX]
	] as const)
		it(`has vertical walls and marks equal by volume: the ${kind}`, () => {
			const [[lt, lb], [rt, rb]] = vesselWalls(kind);
			expect(lt).toBe(lb);
			expect(rt).toBe(rb);
			const ys = Array.from({ length: marks + 1 }, (_, i) => markY(marks, i));
			const top = ys.at(-1)!;
			const bottom = ys[0];
			// The volume between two marks: height times the (constant) width.
			const vols = ys.slice(1).map((y, i) => (ys[i] - y) * widthAt(kind, (y + ys[i]) / 2, top, bottom));
			for (const v of vols) expect(v).toBeCloseTo(vols[0]);
		});

	it('draws the water as wide as the walls, up to the mark', () => {
		expect(waterPath('bucket', 10, 0)).toBe('');
		const d = waterPath('bucket', 10, 3, 0);
		const [[l], [r]] = vesselWalls('bucket');
		expect(d).toBe(`M${l} ${markY(10, 3)} L${r} ${markY(10, 3)} L${r} 200 L${l} 200 Z`);
	});
});
