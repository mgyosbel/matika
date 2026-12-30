<script lang="ts">
	import type { LineSeries } from '$lib/math/graphs';
	import rough from 'roughjs';

	let {
		series,
		highlightIndices = [],
		showGuide = false
	}: {
		series: LineSeries;
		highlightIndices?: number[];
		showGuide?: boolean;
	} = $props();

	let svgEl = $state<SVGSVGElement | null>(null);

	const W = 420;
	const H = 250;
	const PAD_L = 46;
	const PAD_R = 24;
	const PAD_T = 30;
	const PAD_B = 42;
	const plotW = W - PAD_L - PAD_R;
	const plotH = H - PAD_T - PAD_B;

	const xOf = (i: number) => (series.labels.length <= 1 ? PAD_L + plotW / 2 : PAD_L + (i / (series.labels.length - 1)) * plotW);
	const yOf = (v: number) => PAD_T + plotH - (v / series.yMax) * plotH;

	const ticks = $derived.by(() => {
		const out: number[] = [];
		for (let v = 0; v <= series.yMax; v += series.yStep) out.push(v);
		return out;
	});

	$effect(() => {
		if (!svgEl) return;
		const rc = rough.svg(svgEl);
		const layer = svgEl.querySelector('.rough-layer');
		if (!layer) return;
		layer.replaceChildren();

		// Horizontal grid lines (light dashed)
		for (const v of ticks) {
			if (v === 0) continue;
			const y = yOf(v);
			layer.appendChild(
				rc.line(PAD_L, y, W - PAD_R, y, {
					stroke: '#cbd5e1',
					strokeWidth: 1,
					roughness: 0.6,
					seed: v + 11,
					strokeLineDash: [4, 4]
				})
			);
		}

		// Axes
		layer.appendChild(
			rc.line(PAD_L, PAD_T, PAD_L, H - PAD_B, {
				stroke: '#1e293b',
				strokeWidth: 2,
				roughness: 1,
				seed: 1
			})
		);
		layer.appendChild(
			rc.line(PAD_L, H - PAD_B, W - PAD_R, H - PAD_B, {
				stroke: '#1e293b',
				strokeWidth: 2,
				roughness: 1,
				seed: 2
			})
		);

		// Guide lines for highlighted points (when support === 'guided')
		if (showGuide) {
			for (const idx of highlightIndices) {
				const x = xOf(idx);
				const y = yOf(series.values[idx]);
				layer.appendChild(
					rc.line(x, H - PAD_B, x, y, {
						stroke: '#f59e0b',
						strokeWidth: 1.5,
						roughness: 0.5,
						seed: 30 + idx,
						strokeLineDash: [5, 4]
					})
				);
				layer.appendChild(
					rc.line(PAD_L, y, x, y, {
						stroke: '#f59e0b',
						strokeWidth: 1.5,
						roughness: 0.5,
						seed: 40 + idx,
						strokeLineDash: [5, 4]
					})
				);
			}
		}

		// Line segments
		const pts: [number, number][] = series.values.map((v, i) => [xOf(i), yOf(v)]);
		layer.appendChild(
			rc.linearPath(pts, {
				stroke: '#2563eb',
				strokeWidth: 2.8,
				roughness: 1.1,
				seed: 5
			})
		);

		// Data point circles
		for (let i = 0; i < pts.length; i++) {
			const [x, y] = pts[i];
			const hi = highlightIndices.includes(i);
			layer.appendChild(
				rc.circle(x, y, hi ? 14 : 10, {
					fill: hi ? '#f59e0b' : '#2563eb',
					fillStyle: 'solid',
					stroke: '#1e293b',
					strokeWidth: 1.6,
					roughness: 0.8,
					seed: 100 + i
				})
			);
		}
	});
</script>

<figure class="line-graph">
	<figcaption class="chart-title">{series.title}</figcaption>
	<svg bind:this={svgEl} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gráfico de líneas: ${series.title}`}>
		<g class="rough-layer"></g>
		{#each ticks as v (v)}
			<text x={PAD_L - 8} y={yOf(v) + 4} text-anchor="end" class="axis-label">{v}</text>
		{/each}
		{#each series.labels as label, i (label + i)}
			<text x={xOf(i)} y={H - PAD_B + 22} text-anchor="middle" class={['axis-label', { highlighted: highlightIndices.includes(i) }]}>
				{label}
			</text>
		{/each}
		<text x={PAD_L} y={14} text-anchor="start" class="unit-label">({series.unitShort})</text>
	</svg>
</figure>

<style>
	.line-graph {
		margin: 0;
		width: 100%;
		max-width: min(460px, 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.chart-title {
		font-weight: 700;
		font-size: clamp(0.9rem, 2.4cqi, 1.05rem);
		color: var(--ink);
		text-align: center;
	}
	svg {
		width: 100%;
		height: auto;
		max-height: 46cqb;
		display: block;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		svg {
			max-height: 20vh;
		}
	}
	.axis-label {
		font-size: 13px;
		fill: var(--ink);
		font-family: inherit;
	}
	.axis-label.highlighted {
		font-weight: 800;
		fill: #b45309;
	}
	.unit-label {
		font-size: 11px;
		fill: var(--ink);
		opacity: 0.7;
	}
</style>
