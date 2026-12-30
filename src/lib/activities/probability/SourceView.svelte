<script lang="ts">
	import rough from 'roughjs';
	import { COLOUR_HEX, COLOURS, totalOf, type Colour, type Source } from '$lib/math/probability';

	let { source }: { source: Source } = $props();

	let svgEl: SVGSVGElement | undefined = $state();

	const diePips: Record<number, [number, number][]> = {
		1: [[0.5, 0.5]],
		2: [
			[0.3, 0.3],
			[0.7, 0.7]
		],
		3: [
			[0.3, 0.3],
			[0.5, 0.5],
			[0.7, 0.7]
		],
		4: [
			[0.3, 0.3],
			[0.7, 0.3],
			[0.3, 0.7],
			[0.7, 0.7]
		],
		5: [
			[0.3, 0.3],
			[0.7, 0.3],
			[0.5, 0.5],
			[0.3, 0.7],
			[0.7, 0.7]
		],
		6: [
			[0.3, 0.25],
			[0.7, 0.25],
			[0.3, 0.5],
			[0.7, 0.5],
			[0.3, 0.75],
			[0.7, 0.75]
		]
	};

	$effect(() => {
		if (!svgEl) return;
		const src = source;
		svgEl.innerHTML = '';
		const rc = rough.svg(svgEl);

		if (src.kind === 'spinner') {
			const cx = 80;
			const cy = 70;
			const r = 54;
			const total = totalOf(src);
			const slices: Colour[] = [];
			for (const c of COLOURS) {
				for (let i = 0; i < src.counts[c]; i++) slices.push(c);
			}

			slices.forEach((col, i) => {
				const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / total;
				const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / total;
				const x0 = cx + r * Math.cos(a0);
				const y0 = cy + r * Math.sin(a0);
				const x1 = cx + r * Math.cos(a1);
				const y1 = cy + r * Math.sin(a1);
				const large = a1 - a0 > Math.PI ? 1 : 0;
				const d = `M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
				svgEl!.appendChild(
					rc.path(d, {
						fill: COLOUR_HEX[col],
						fillStyle: 'hachure',
						fillWeight: 2.2,
						hachureGap: 4,
						stroke: '#2f2c27',
						strokeWidth: 1.6,
						roughness: 0.7
					})
				);
			});

			// Pointer triangle at top
			svgEl.appendChild(
				rc.polygon(
					[
						[cx - 8, 6],
						[cx + 8, 6],
						[cx, 22]
					],
					{ fill: '#2f2c27', fillStyle: 'solid', stroke: '#2f2c27', roughness: 0.6 }
				)
			);
			svgEl.appendChild(rc.circle(cx, cy, 10, { fill: '#faf6ef', fillStyle: 'solid', stroke: '#2f2c27', strokeWidth: 1.5, roughness: 0.6 }));
		} else if (src.kind === 'bag') {
			// Draw a simple hand-drawn bag outline
			const bagPath = 'M 52 24 Q 80 34 108 24 L 128 112 Q 80 128 32 112 Z';
			svgEl.appendChild(
				rc.path(bagPath, {
					fill: '#efe7d8',
					fillStyle: 'solid',
					stroke: '#2f2c27',
					strokeWidth: 2,
					roughness: 1.1
				})
			);

			const marbles: Colour[] = [];
			for (const c of COLOURS) {
				for (let i = 0; i < src.counts[c]; i++) marbles.push(c);
			}
			const cols = 4;
			marbles.forEach((col, i) => {
				const row = Math.floor(i / cols);
				const colIdx = i % cols;
				const mx = 53 + colIdx * 18;
				const my = 96 - row * 19;
				svgEl!.appendChild(
					rc.circle(mx, my, 14, {
						fill: COLOUR_HEX[col],
						fillStyle: 'solid',
						stroke: '#2f2c27',
						strokeWidth: 1.2,
						roughness: 0.7
					})
				);
			});
		} else {
			// Die face
			svgEl.appendChild(
				rc.rectangle(36, 22, 88, 88, {
					fill: '#faf6ef',
					fillStyle: 'solid',
					stroke: '#2f2c27',
					strokeWidth: 2.2,
					roughness: 1.1
				})
			);
			const face = src.target === 'exact' ? (src.threshold ?? 6) : 5;
			for (const [px, py] of diePips[Math.min(6, Math.max(1, face))]) {
				svgEl.appendChild(
					rc.circle(36 + px * 88, 22 + py * 88, 12, {
						fill: '#2f2c27',
						fillStyle: 'solid',
						stroke: '#2f2c27',
						roughness: 0.5
					})
				);
			}
		}
	});
</script>

<svg bind:this={svgEl} viewBox="0 0 160 132" class="source-svg" aria-hidden="true"></svg>

<style>
	.source-svg {
		width: min(100%, 10rem);
		height: auto;
		max-height: 28cqb;
		display: block;
	}
</style>
