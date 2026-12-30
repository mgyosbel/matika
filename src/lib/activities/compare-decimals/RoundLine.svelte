<script lang="ts">
	import rough from 'roughjs';
	import { formatDecimal } from '$lib/math/decimals';

	let {
		value100,
		target
	}: {
		value100: number;
		target: 'unit' | 'tenth';
	} = $props();

	const step = $derived(target === 'unit' ? 100 : 10);
	const start100 = $derived(Math.floor(value100 / step) * step);
	const end100 = $derived(start100 + step);
	const ratio = $derived(Math.max(0, Math.min(1, (value100 - start100) / step)));
	const markerX = $derived(36 + ratio * 288);

	let svgEl = $state<SVGSVGElement | null>(null);

	$effect(() => {
		const el = svgEl;
		if (!el) return;
		while (el.firstChild) el.removeChild(el.firstChild);

		const rc = rough.svg(el);
		const seed = Math.abs(value100 * 19 + (target === 'unit' ? 3 : 11)) + 1;

		// Horizontal track
		el.appendChild(
			rc.line(36, 56, 324, 56, {
				stroke: '#1b4965',
				strokeWidth: 3,
				roughness: 0.9,
				seed
			})
		);

		// 11 ticks (0..10), taller at ends and midpoint
		for (let i = 0; i <= 10; i++) {
			const x = 36 + i * 28.8;
			const isEnd = i === 0 || i === 10;
			const isMid = i === 5;
			const half = isEnd ? 13 : isMid ? 10 : 6;
			el.appendChild(
				rc.line(x, 56 - half, x, 56 + half, {
					stroke: '#1b4965',
					strokeWidth: isEnd ? 3 : isMid ? 2.2 : 1.6,
					roughness: 0.7,
					seed: seed + i + 1
				})
			);
		}

		// Proportional marker for value100
		el.appendChild(
			rc.circle(markerX, 56, 16, {
				fill: '#ffe27a',
				fillStyle: 'solid',
				stroke: '#1b4965',
				strokeWidth: 2.6,
				roughness: 0.8,
				seed: seed + 50
			})
		);
	});
</script>

<svg
	bind:this={svgEl}
	class="round-svg"
	viewBox="0 0 360 98"
	role="img"
	aria-label={`Recta numérica de ${formatDecimal(start100)} a ${formatDecimal(end100)} con marca en ${formatDecimal(value100)}`}
>
</svg>
<div class="round-axis-labels" aria-hidden="true">
	<span>{formatDecimal(start100)}</span>
	<span class="marker-lbl">{formatDecimal(value100)}</span>
	<span>{formatDecimal(end100)}</span>
</div>

<style>
	.round-svg {
		display: block;
		width: min(100%, 420px, 90cqi);
		max-height: 28cqb;
		height: auto;
	}
	.round-axis-labels {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: min(100%, 380px, 84cqi);
		font-family: var(--digits);
		font-weight: 800;
		font-size: 1.15rem;
		color: var(--ink);
		margin-top: -0.35rem;
	}
	.marker-lbl {
		padding: 0.1rem 0.5rem;
		border: 2px solid var(--ink);
		border-radius: 8px;
		background: #ffe27a;
	}
</style>
