<script lang="ts">
	import rough from 'roughjs';
	import { onMount } from 'svelte';
	import { maxOf, meanOf, minOf, modeOf, type StatMeasure } from '$lib/math/stats-summary';

	let {
		title,
		values,
		kind,
		showGuide = false,
		sorted = false
	}: {
		title: string;
		values: readonly number[];
		kind: StatMeasure;
		showGuide?: boolean;
		sorted?: boolean;
	} = $props();

	let layer: SVGGElement | undefined = $state();
	let mounted = $state(false);
	onMount(() => (mounted = true));

	const displayValues = $derived(sorted ? [...values].sort((a, b) => a - b) : [...values]);
	const maxVal = $derived(Math.max(maxOf(displayValues), 1));
	const minVal = $derived(minOf(displayValues));
	const meanVal = $derived(meanOf(displayValues));
	const modeVal = $derived(modeOf(displayValues));

	const W = 380;
	const H = 200;
	const PAD_L = 36;
	const PAD_R = 16;
	const PAD_T = 26;
	const PAD_B = 34;
	const chartW = W - PAD_L - PAD_R;
	const chartH = H - PAD_T - PAD_B;

	const barSlot = $derived(chartW / Math.max(displayValues.length, 1));
	const barW = $derived(Math.min(44, barSlot * 0.62));
	const yFor = (v: number) => PAD_T + chartH - (v / maxVal) * chartH;

	const ariaLabel = $derived(
		`Gráfico de barras de ${title} con ${displayValues.length} datos: ${displayValues.join(', ')}.`
	);

	$effect(() => {
		const g = layer;
		if (!mounted || !g) return;
		g.replaceChildren();
		const rc = rough.svg(g.ownerSVGElement!);

		// Baseline and Y axis
		g.append(rc.line(PAD_L, PAD_T + chartH, W - PAD_R, PAD_T + chartH, { stroke: '#2c3e50', strokeWidth: 1.8, roughness: 1.1 }));
		g.append(rc.line(PAD_L, PAD_T, PAD_L, PAD_T + chartH, { stroke: '#2c3e50', strokeWidth: 1.5, roughness: 1.1 }));

		// Horizontal light guide for max
		const topY = yFor(maxVal);
		g.append(rc.line(PAD_L, topY, W - PAD_R, topY, { stroke: '#cbd5e1', strokeWidth: 1, roughness: 0.8 }));

		// Bars
		displayValues.forEach((v, i) => {
			const cx = PAD_L + i * barSlot + barSlot / 2;
			const x = cx - barW / 2;
			const y = yFor(v);
			const h = PAD_T + chartH - y;

			let fill = '#3b82f6';
			let fillStyle: 'hachure' | 'solid' | 'cross-hatch' = 'hachure';
			let stroke = '#1d4ed8';

			if (showGuide && kind === 'mode' && modeVal !== null && v === modeVal) {
				fill = '#f59e0b';
				fillStyle = 'cross-hatch';
				stroke = '#b45309';
			} else if (showGuide && kind === 'range' && (v === maxVal || v === minVal)) {
				fill = v === maxVal ? '#10b981' : '#8b5cf6';
				fillStyle = 'cross-hatch';
				stroke = v === maxVal ? '#047857' : '#5b21b6';
			}

			g.append(
				rc.rectangle(x, y, barW, Math.max(h, 2), {
					fill,
					fillStyle,
					fillWeight: 1.6,
					hachureGap: 6,
					stroke,
					strokeWidth: 1.6,
					roughness: 1.2,
					seed: 100 + i * 17 + v
				})
			);
		});

		// Mean dashed line in guide mode
		if (showGuide && kind === 'mean') {
			const my = yFor(meanVal);
			g.append(
				rc.line(PAD_L, my, W - PAD_R, my, {
					stroke: '#d97706',
					strokeWidth: 2.2,
					roughness: 1,
					strokeLineDash: [6, 5]
				})
			);
		}
	});
</script>

<figure class="stats-visual">
	<figcaption class="chart-title">{title}</figcaption>
	<svg viewBox="0 0 {W} {H}" class="stats-svg" role="img" aria-label={ariaLabel}>
		<g bind:this={layer}></g>
		<text x={PAD_L - 6} y={yFor(maxVal) + 4} text-anchor="end" class="axis-num">{maxVal}</text>
		<text x={PAD_L - 6} y={PAD_T + chartH + 4} text-anchor="end" class="axis-num">0</text>
		{#each displayValues as v, i (i)}
			{@const cx = PAD_L + i * barSlot + barSlot / 2}
			{@const y = yFor(v)}
			<text x={cx} y={y - 6} text-anchor="middle" class="bar-val">{v}</text>
			<text x={cx} y={PAD_T + chartH + 18} text-anchor="middle" class="bar-idx">#{i + 1}</text>
		{/each}
	</svg>
</figure>

<style>
	.stats-visual {
		margin: 0;
		width: 100%;
		max-width: min(100%, 420px);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.chart-title {
		font-weight: 700;
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		color: var(--ink, #1f2937);
		text-align: center;
	}
	.stats-svg {
		width: 100%;
		height: auto;
		max-height: min(44cqb, 230px);
		display: block;
		overflow: visible;
	}
	.axis-num {
		font-size: 12px;
		font-weight: 600;
		fill: #475569;
	}
	.bar-val {
		font-size: 14px;
		font-weight: 700;
		fill: #1e293b;
	}
	.bar-idx {
		font-size: 11px;
		fill: #64748b;
	}
</style>
