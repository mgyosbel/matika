/** Where the points of an empty number line go: in order, roughly to scale, never closer than `gap`. */
export function layoutPoints(values: number[], x0: number, x1: number, gap: number): Map<number, number> {
	const vs = [...new Set(values)].sort((a, b) => a - b);
	const out = new Map<number, number>();
	if (vs.length === 1) {
		out.set(vs[0], (x0 + x1) / 2);
		return out;
	}
	const span = x1 - x0;
	const total = vs.at(-1)! - vs[0];
	let gaps = vs.slice(1).map((v, i) => Math.max(gap, ((v - vs[i]) / total) * span));
	const excess = gaps.reduce((t, g) => t + g, 0) - span;
	if (excess > 0) {
		const slack = gaps.reduce((t, g) => t + (g - gap), 0);
		gaps = gaps.map((g) => g - ((g - gap) / slack) * excess);
	}
	let x = x0;
	vs.forEach((v, i) => {
		if (i > 0) x += gaps[i - 1];
		out.set(v, x);
	});
	return out;
}
