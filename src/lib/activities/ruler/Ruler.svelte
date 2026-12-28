<script lang="ts" module>
	import type { LongThing } from '$lib/math/measure';

	/** A thing lying on the ruler from `start` cm, `length` cm long. */
	export type RuledThing = { t: LongThing; start: number; length: number };
</script>

<script lang="ts">
	import { RULER_CM } from '$lib/math/length';
	import { longThing } from '$lib/activities/measure/draw';
	import Parts from '$lib/activities/measure/Parts.svelte';

	let {
		things = [],
		ends = false,
		bare = false,
		shaded = 0,
		label = 'Regla'
	}: {
		/** Things above the ruler, one per row. */
		things?: RuledThing[];
		/** Marks where each thing starts and ends, down to the ruler (Guided). */
		ends?: boolean;
		/** No ruler, only a 1 cm piece to estimate with. */
		bare?: boolean;
		/** Shades the first `shaded` cm spaces after the first thing's start, numbered. */
		shaded?: number;
		label?: string;
	} = $props();

	const CM = 30;
	const ROW = 40;
	const H = 24;
	const top = $derived(things.length * ROW);
	const width = RULER_CM * CM;
	const RH = 52;
	const ticks = Array.from({ length: RULER_CM + 1 }, (_, i) => i);
	const marks = $derived(ends ? [...new Set(things.flatMap((t) => [t.start, t.start + t.length]))] : []);
	const from = $derived(things[0]?.start ?? 0);
	const body = `M-12 0 L${width + 12} 0 L${width + 12} ${RH} L-12 ${RH} Z`;
</script>

<svg viewBox="-16 -6 {width + 48} {top + (bare ? 30 : RH + 12)}" role="img" aria-label={label}>
	{#each things as th, r (r)}
		<Parts parts={longThing(th.t, th.start * CM, r * ROW + (ROW - H) / 2, th.length * CM, H)} seed={r * 7 + 3} />
	{/each}
	{#each marks as x (x)}
		<line x1={x * CM} y1="0" x2={x * CM} y2={top + 16} class="end" />
	{/each}
	{#if bare}
		<g transform="translate(0 {top})">
			<Parts parts={[{ d: `M0 4 L${CM} 4 L${CM} 22 L0 22 Z`, fill: '#9fd4a8' }]} seed={5} width={1.8} />
			<text x={CM + 10} y="20" class="piece">1 cm</text>
		</g>
	{:else}
		<g transform="translate(0 {top})">
			<Parts parts={[{ d: body, fill: '#f7e3a1' }]} seed={11} width={1.8} />
			{#each Array.from({ length: shaded }, (_, i) => i) as i (i)}
				<rect x={(from + i) * CM + 1} y="2" width={CM - 2} height="16" class="shade" />
				<text x={(from + i + 0.5) * CM} y="14" text-anchor="middle" class="count">{i + 1}</text>
			{/each}
			{#each ticks as i (i)}
				<line x1={i * CM} y1="0" x2={i * CM} y2="18" class="tick" />
				<text x={i * CM} y="40" text-anchor="middle" class={['num', { mark: marks.includes(i) }]}>{i}</text>
			{/each}
			<text x={width + 14} y="38" text-anchor="start" class="unit">cm</text>
		</g>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.tick {
		stroke: var(--ink, #222);
		stroke-width: 2;
	}
	.num {
		font-family: var(--digits);
		font-size: 18px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.num.mark {
		fill: #c0392b;
		font-size: 22px;
	}
	.unit {
		font-size: 14px;
		fill: var(--ink, #222);
	}
	.piece {
		font-family: var(--digits);
		font-size: 18px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.end {
		stroke: #c0392b;
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
	.shade {
		fill: #9fd4a8;
		opacity: 0.8;
	}
	.count {
		font-family: var(--digits);
		font-size: 12px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
</style>
