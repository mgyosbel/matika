import { describe, expect, it } from 'vitest';
import { buildCubeStack, buildSolidDiagram } from './draw';

describe('buildCubeStack exploded spacing', () => {
	it('separates stacked floors cleanly with zero vertical overlap for every w', () => {
		for (const [l, w, h] of [
			[3, 2, 2],
			[2, 2, 3],
			[3, 3, 2],
			[4, 3, 2]
		] as const) {
			const stack = buildCubeStack(l, w, h, true);
			for (let floor = 0; floor < h - 1; floor++) {
				const lowerYs = stack.quads.filter((q) => q.layer === floor).flatMap((q) => q.pts.map((p) => p[1]));
				const upperYs = stack.quads.filter((q) => q.layer === floor + 1).flatMap((q) => q.pts.map((p) => p[1]));
				// SVG y grows downward, so the upper floor's bottommost point must be strictly above the lower floor's topmost point.
				expect(Math.max(...upperYs), `${l}x${w}x${h} floor ${floor}->${floor + 1}`).toBeLessThan(Math.min(...lowerYs));
			}
			const maxCubeX = Math.max(...stack.quads.flatMap((q) => q.pts.map((p) => p[0])));
			for (const lb of stack.layerLabels) {
				expect(lb.x, `${l}x${w}x${h} label ${lb.text}`).toBeGreaterThan(maxCubeX);
			}
		}
	});

	it('places row labels strictly right of each row in single-layer exploded stacks', () => {
		const stack = buildCubeStack(3, 2, 1, true);
		expect(stack.layerLabels).toHaveLength(2);
		for (let z = 0; z < 2; z++) {
			const maxRowX = Math.max(...stack.quads.filter((q) => q.layer === z).flatMap((q) => q.pts.map((p) => p[0])));
			expect(stack.layerLabels[z].x).toBeGreaterThan(maxRowX);
		}
	});
});

describe('buildSolidDiagram curved highlight width', () => {
	it('keeps the cone curved-surface highlight arc strictly inside the cone edges', () => {
		const d = buildSolidDiagram('cono');
		expect(d.sample.curved).toBeDefined();
		expect(d.sample.curvedHalfW).toBeDefined();
		// Edges go from base (±r) to tip (0, top). Linearly interpolate half-width at curved.y.
		const [leftEdge, rightEdge] = d.edges;
		const tipY = Math.min(leftEdge.a[1], leftEdge.b[1]);
		const baseY = Math.max(leftEdge.a[1], leftEdge.b[1]);
		const halfBase = (Math.max(rightEdge.a[0], rightEdge.b[0]) - Math.min(leftEdge.a[0], leftEdge.b[0])) / 2;
		const frac = (d.sample.curved![1] - tipY) / (baseY - tipY);
		const coneHalfWAtArc = frac * halfBase;
		// Account for stroke-width 5 (2.5 px radius on each round cap).
		expect(d.sample.curvedHalfW! + 2.5).toBeLessThan(coneHalfWAtArc);
	});

	it('keeps cylinder and sphere curved-surface highlight arcs inside their silhouettes', () => {
		for (const id of ['cilindro', 'esfera'] as const) {
			const d = buildSolidDiagram(id);
			expect(d.sample.curvedHalfW!).toBeGreaterThan(15);
			expect(d.sample.curvedHalfW!).toBeLessThan(55);
		}
	});
});
