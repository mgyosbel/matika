<script lang="ts">
	import rough from 'roughjs';
	import { onMount } from 'svelte';
	import { answerOfSurface, qty, SURFACE_META } from '$lib/math/surface';
	import type { SurfaceDemo } from './activity';
	import SurfaceVisual from './SurfaceVisual.svelte';

	let { widget: demo }: { widget: SurfaceDemo } = $props();

	let gridSvg: SVGSVGElement | undefined = $state();

	function drawGrid() {
		if (!gridSvg || demo.type !== 'grid') return;
		while (gridSvg.firstChild) gridSvg.removeChild(gridSvg.firstChild);
		const rc = rough.svg(gridSvg);
		const cell = 30;
		const pad = 16;
		for (let r = 0; r < demo.rows; r++) {
			for (let c = 0; c < demo.cols; c++) {
				gridSvg.appendChild(
					rc.rectangle(pad + c * cell, pad + r * cell, cell, cell, {
						roughness: 1,
						stroke: '#334155',
						strokeWidth: 1.4,
						fill: '#e0f2fe',
						fillStyle: 'hachure',
						hachureGap: 6
					})
				);
			}
		}
	}

	onMount(drawGrid);
	$effect(() => {
		void demo;
		drawGrid();
	});

	const summary = $derived.by(() => {
		if (demo.type === 'grid') {
			return `${demo.rows} × ${demo.cols} = ${qty(demo.rows * demo.cols, demo.unit)}`;
		}
		const ans = answerOfSurface({ type: 'convert', value: demo.value, from: demo.from, to: demo.to });
		return `${qty(demo.value, demo.from)} = ${qty(ans, demo.to)}`;
	});

	const gridW = $derived(demo.type === 'grid' ? demo.cols * 30 + 32 : 0);
	const gridH = $derived(demo.type === 'grid' ? demo.rows * 30 + 32 : 0);
</script>

<div class="demo">
	{#if demo.type === 'ladder'}
		<SurfaceVisual from={demo.from} to={demo.to} showFactors={true} />
		<p class="summary">{summary}</p>
		<p class="note">
			1&nbsp;{SURFACE_META.km2.symbol} = 100&nbsp;{SURFACE_META.ha.symbol} &middot; 1&nbsp;{SURFACE_META.ha.symbol} = 10&#x202f;000&nbsp;{SURFACE_META.m2
				.symbol} &middot; 1&nbsp;{SURFACE_META.m2.symbol} = 10&#x202f;000&nbsp;{SURFACE_META.cm2.symbol}
		</p>
	{:else}
		<svg bind:this={gridSvg} viewBox="0 0 {gridW} {gridH}" class="grid-svg" role="img" aria-label="Cuadrícula de superficie de {demo.rows} por {demo.cols}"
		></svg>
		<p class="summary">{summary}</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
	}
	.grid-svg {
		width: min(100%, 260px);
		height: auto;
		max-height: 45cqb;
		display: block;
	}
	.summary {
		font-size: clamp(1.25rem, 3.2cqi, 1.8rem);
		font-weight: 700;
		margin: 0;
		color: var(--ink);
	}
	.note {
		font-size: clamp(0.9rem, 2cqi, 1.05rem);
		margin: 0;
		color: var(--ink-muted, #475569);
		text-align: center;
	}
</style>
