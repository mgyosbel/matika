import { describe, expect, it } from 'vitest';
import { solidParts, type Part } from './draw';

const dashed = (ps: Part[]) => ps.filter((p) => p.type === 'line' && p.dashed) as Extract<Part, { type: 'line' }>[];

describe('solidParts', () => {
	it('dashes the 3 hidden edges of a cube, all meeting at its hidden back corner', () => {
		const ps = solidParts({ kind: 'cubo', size: 1, ratio: 1, mirror: false });
		const hidden = dashed(ps);
		expect(hidden).toHaveLength(3);
		const key = (p: [number, number]) => p.map((n) => n.toFixed(1)).join();
		const ends = hidden.flatMap((l) => [key(l.a), key(l.b)]);
		expect(ends.filter((e) => e === ends.find((x) => ends.filter((y) => y === x).length === 3))).toHaveLength(3);
		expect(ps.filter((p) => p.type === 'line')).toHaveLength(12);
	});

	it('dashes the 3 hidden edges of a pyramid (two of its base, one to the top) and marks a front face', () => {
		const ps = solidParts({ kind: 'piramide', size: 1, ratio: 1.2, mirror: true }, true);
		expect(dashed(ps)).toHaveLength(3);
		expect(ps.filter((p) => p.type === 'poly' && p.face)).toHaveLength(1);
	});

	it('draws the front face of a box true, so a face problem shows its real shape', () => {
		const ps = solidParts({ kind: 'prisma', base: 'rectangulo', size: 1, ratio: 2, mirror: false }, true);
		const face = ps.find((p) => p.type === 'poly' && p.face) as Extract<Part, { type: 'poly' }>;
		const xs = face.pts.map((p) => p[0]);
		const ys = face.pts.map((p) => p[1]);
		expect((Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs))).toBeCloseTo(2);
	});

	it('fits every solid inside the drawing box', () => {
		for (const kind of ['cubo', 'prisma', 'piramide', 'cilindro', 'cono', 'esfera'] as const)
			for (const lying of [false, true])
				for (const mirror of [false, true]) {
					const ps = solidParts({ kind, size: 1, ratio: 1.6, mirror, lying, base: 'triangulo', down: lying });
					for (const p of ps)
						if (p.type === 'line') for (const q of [p.a, p.b]) for (const n of q) expect(Math.abs(n)).toBeLessThanOrEqual(100.01);
				}
	});
});
