<script lang="ts">
	import type { PieChartData } from '$lib/math/graphs';
	import rough from 'roughjs';

	let {
		chart,
		hiddenIndex = null,
		highlightIndex = null,
		hideLabelsPercent = false
	}: {
		chart: PieChartData;
		hiddenIndex?: number | null;
		highlightIndex?: number | null;
		hideLabelsPercent?: boolean;
	} = $props();

	let svgEl = $state<SVGSVGElement | null>(null);

	const SIZE = 230;
	const CX = SIZE / 2;
	const CY = SIZE / 2;
	const R = 92;

	const FILL_STYLES = ['solid', 'hachure', 'cross-hatch', 'zigzag'] as const;

	function sectorPath(startAngle: number, endAngle: number): string {
		const x1 = CX + R * Math.cos(startAngle);
		const y1 = CY + R * Math.sin(startAngle);
		const x2 = CX + R * Math.cos(endAngle);
		const y2 = CY + R * Math.sin(endAngle);
		const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
		return `M ${CX} ${CY} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
	}

	const sectorMeta = $derived.by(() => {
		let angle = -Math.PI / 2;
		return chart.sectors.map((s, i) => {
			const sweep = (s.percent / 100) * Math.PI * 2;
			const start = angle;
			const end = angle + sweep;
			const mid = start + sweep / 2;
			angle = end;
			return {
				...s,
				i,
				start,
				end,
				mid,
				lx: CX + R * 0.6 * Math.cos(mid),
				ly: CY + R * 0.6 * Math.sin(mid)
			};
		});
	});

	$effect(() => {
		if (!svgEl) return;
		const rc = rough.svg(svgEl);
		const layer = svgEl.querySelector('.rough-layer');
		if (!layer) return;
		layer.replaceChildren();

		for (const sm of sectorMeta) {
			const isHi = highlightIndex === sm.i;
			layer.appendChild(
				rc.path(sectorPath(sm.start, sm.end), {
					fill: sm.color,
					fillStyle: FILL_STYLES[sm.i % FILL_STYLES.length],
					fillWeight: 1.5,
					hachureGap: 6,
					stroke: '#1e293b',
					strokeWidth: isHi ? 3.2 : 1.8,
					roughness: 0.9,
					seed: 20 + sm.i
				})
			);
		}
	});
</script>

<figure class="pie-chart">
	<figcaption class="chart-title">{chart.title}</figcaption>
	<div class="pie-row">
		<svg bind:this={svgEl} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Gráfico de sectores: ${chart.title}`}>
			<g class="rough-layer"></g>
			{#each sectorMeta as sm (sm.i)}
				{@const text = hiddenIndex === sm.i ? '?' : hideLabelsPercent ? '' : `${sm.percent}\u00a0%`}
				{#if text}
					<text x={sm.lx} y={sm.ly + 4} text-anchor="middle" class="sector-label">
						{text}
					</text>
				{/if}
			{/each}
		</svg>
		<ul class="legend">
			{#each chart.sectors as s, i (s.label + i)}
				<li class={['legend-item', { highlighted: highlightIndex === i }]}>
					<span
						class={['swatch', `pat-${FILL_STYLES[i % FILL_STYLES.length]}`]}
						style:--swatch-color={s.color}
					></span>
					<span class="legend-text">
						{s.label}
						{#if hiddenIndex === i}
							<strong>(?)</strong>
						{:else if !hideLabelsPercent}
							<strong>({s.percent}{'\u00a0'}%)</strong>
						{/if}
					</span>
				</li>
			{/each}
		</ul>
	</div>
</figure>

<style>
	.pie-chart {
		margin: 0;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}
	.chart-title {
		font-weight: 700;
		font-size: clamp(0.9rem, 2.4cqi, 1.05rem);
		color: var(--ink);
		text-align: center;
	}
	.pie-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		width: 100%;
	}
	svg {
		width: min(210px, 44cqb, 48cqi);
		height: auto;
		display: block;
		flex: 0 0 auto;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		svg {
			width: min(155px, 22vh, 46vw);
		}
	}
	.sector-label {
		font-size: 15px;
		font-weight: 800;
		fill: #1e293b;
		paint-order: stroke;
		stroke: #fff;
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.legend {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		font-size: clamp(0.85rem, 2cqi, 0.95rem);
	}
	.legend-item {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--ink);
	}
	.legend-item.highlighted {
		font-weight: 800;
	}
	.swatch {
		width: 16px;
		height: 16px;
		border-radius: 3px;
		border: 1.5px solid #1e293b;
		flex: 0 0 auto;
		background-color: #fff;
	}
	.swatch.pat-solid {
		background-color: var(--swatch-color);
	}
	.swatch.pat-hachure {
		background-image: repeating-linear-gradient(
			-45deg,
			var(--swatch-color),
			var(--swatch-color) 2.5px,
			transparent 2.5px,
			transparent 5.5px
		);
	}
	.swatch.pat-cross-hatch {
		background-image:
			repeating-linear-gradient(
				-45deg,
				var(--swatch-color),
				var(--swatch-color) 2px,
				transparent 2px,
				transparent 5.5px
			),
			repeating-linear-gradient(
				45deg,
				var(--swatch-color),
				var(--swatch-color) 2px,
				transparent 2px,
				transparent 5.5px
			);
	}
	.swatch.pat-zigzag {
		background-image: repeating-linear-gradient(
			90deg,
			var(--swatch-color),
			var(--swatch-color) 2.5px,
			transparent 2.5px,
			transparent 5px
		);
	}
</style>
