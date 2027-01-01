<script lang="ts">
	import { angleKinds, sideLengths, type Figure, type Pt } from '$lib/math/polygons';
	import { sketchLine, sketchPath, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * One hand-drawn figure in a 220×220 box. An open figure leaves out its last side; a curved one
	 * draws one side as an arc. With `marks`, dots show the vertices, small dashes the equal sides
	 * (one dash for the first set, two for the next) and a small square each right angle.
	 */
	let {
		fig,
		marks = false,
		seed = 1,
		size = 'min(clamp(10rem, 44cqi, 20rem), 70cqb)'
	}: { fig: Figure; marks?: boolean; seed?: number; size?: string } = $props();

	const INK = 'var(--ink)';
	const MARK = '#d0402b';
	const opts = $derived({ seed, stroke: INK, strokeWidth: 3, roughness: 0.8 });

	const pts = $derived(fig.pts);
	const n = $derived(pts.length);
	const paths = $derived.by(() => {
		if (fig.open) return pts.slice(0, -1).flatMap((p, i) => sketchLine(...p, ...pts[i + 1], { ...opts, seed: seed + i }));
		if (fig.curved !== undefined) {
			const c = fig.curved;
			const order = [...pts.slice(c + 1), ...pts.slice(0, c + 1)];
			const [a, b] = [pts[c], pts[(c + 1) % n]];
			const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
			const out = Math.hypot(...mid) || 1;
			const bulge = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.45;
			const ctrl: Pt = [mid[0] + (mid[0] / out) * bulge, mid[1] + (mid[1] / out) * bulge];
			const d = `M${order[0][0]} ${order[0][1]} ${order
				.slice(1)
				.map((p) => `L${p[0]} ${p[1]}`)
				.join(' ')} Q${ctrl[0]} ${ctrl[1]} ${b[0]} ${b[1]} Z`;
			return sketchPath(d, { ...opts, fill: '#e8eef8', fillStyle: 'solid' });
		}
		return sketchPolygon(pts, { ...opts, fill: '#e8eef8', fillStyle: 'solid' });
	});

	const unit = (p: Pt, q: Pt): Pt => {
		const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
		return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
	};

	/** Dashes across the middle of each side that has an equal partner. */
	const dashes = $derived.by(() => {
		if (!marks || fig.open || fig.curved !== undefined) return '';
		const l = sideLengths(pts);
		const groups: number[][] = [];
		l.forEach((x, i) => {
			const g = groups.find((g) => Math.abs(l[g[0]] - x) <= 0.01 * Math.max(x, l[g[0]]));
			if (g) g.push(i);
			else groups.push([i]);
		});
		return groups
			.filter((g) => g.length > 1)
			.slice(0, 2)
			.flatMap((g, k) =>
				g.map((i) => {
					const a = pts[i];
					const b = pts[(i + 1) % n];
					const u = unit(a, b);
					const nrm: Pt = [-u[1], u[0]];
					const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
					return Array.from({ length: k + 1 }, (_, j) => {
						const off = (j - k / 2) * 6;
						const c: Pt = [m[0] + u[0] * off, m[1] + u[1] * off];
						return `M${c[0] - nrm[0] * 8} ${c[1] - nrm[1] * 8} L${c[0] + nrm[0] * 8} ${c[1] + nrm[1] * 8}`;
					}).join(' ');
				})
			)
			.join(' ');
	});

	/** A small square inside each right angle. */
	const squares = $derived.by(() => {
		if (!marks || fig.open || fig.curved !== undefined) return '';
		const kinds = angleKinds(pts);
		return pts
			.map((v, i) => {
				if (kinds[i] !== 'recto') return '';
				const u = unit(v, pts[(i + 1) % n]);
				const w = unit(v, pts[(i + n - 1) % n]);
				const k = 14;
				return `M${v[0] + k * u[0]} ${v[1] + k * u[1]} L${v[0] + k * (u[0] + w[0])} ${v[1] + k * (u[1] + w[1])} L${v[0] + k * w[0]} ${v[1] + k * w[1]}`;
			})
			.join(' ');
	});
</script>

<svg viewBox="-110 -110 220 220" style:width={size} role="img" aria-label="figura">
	<Sketch {paths} />
	{#if marks}
		<path class="mark" d={dashes} />
		<path class="mark" d={squares} />
		{#each pts as p, i (i)}
			<circle cx={p[0]} cy={p[1]} r="5" fill={MARK} />
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.mark {
		fill: none;
		stroke: #d0402b;
		stroke-width: 3.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
