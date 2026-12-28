<script lang="ts">
	import { nameOf, type MeasureProblem, type TallThing } from '$lib/math/measure';
	import Balance from './Balance.svelte';
	import { tallThing } from './draw';
	import { lengthLayout, SQUARE } from './layout';
	import Lengths from './Lengths.svelte';
	import Parts from './Parts.svelte';
	import Vessel from './Vessel.svelte';

	/** The picture of a problem. `guided` adds the helps of a Guided Step. */
	let { problem: p, guided = false, compact = false }: { problem: MeasureProblem; guided?: boolean; compact?: boolean } = $props();

	const layout = $derived(lengthLayout(p, guided));
	const TW = 3 * SQUARE;
	const GAP = 2 * SQUARE;
</script>

<div class={['picture', p.type, { compact }]}>
	{#if layout}
		<Lengths {...layout} />
	{:else if p.type === 'compare'}
		{@const top = Math.max(...p.sizes) * SQUARE}
		<svg viewBox="-10 {-top - 10} {2 * TW + GAP + 20} {top + 40}" role="img" aria-label="Altura">
			<line x1="-10" y1="0" x2={2 * TW + GAP + 10} y2="0" class="floor" />
			{#each p.things as t, i (i)}
				<Parts parts={tallThing(t as TallThing, i * (TW + GAP), 0, TW, p.sizes[i] * SQUARE, SQUARE)} seed={i * 13 + 2} />
				<text x={i * (TW + GAP) + TW / 2} y="24" text-anchor="middle" class="label">{nameOf(t).one}</text>
			{/each}
		</svg>
	{:else if p.type === 'weigh'}
		<Balance things={p.things} />
	{:else if p.type === 'capacity'}
		<div class="vessels">
			{#each p.things as t, i (t)}
				<Vessel thing={t} shown={p.glasses[i]} numbers={guided} {compact} />
			{/each}
		</div>
	{:else if p.type === 'capacity-count'}
		<Vessel thing={p.thing} shown={p.glasses} numbers={guided} {compact} />
	{/if}
</div>

<style>
	.picture {
		width: 100%;
		display: flex;
		justify-content: center;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		padding: 0.75rem;
		box-sizing: border-box;
	}
	.compact {
				padding: 0.5rem;
	}
	.picture.compare:has(> svg),
	.picture.weigh {
		width: min(100%, 18rem);
	}
	.compact.weigh,
	.compact.compare:has(> svg) {
		width: min(100%, 17rem);
	}
	.picture.capacity,
	.picture.capacity-count {
		background: none;
		border: none;
		padding: 0;
	}
	svg {
		display: block;
		max-width: 100%;
		overflow: visible;
	}
	.compare > svg {
		height: clamp(8rem, 24cqi, 11rem);
	}
	.compact.compare > svg {
		height: clamp(7rem, 22cqi, 9rem);
	}
	.vessels {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}
	.floor {
		stroke: var(--ink, #222);
		stroke-width: 3;
	}
	.label {
		font-size: 15px;
		fill: var(--ink, #222);
	}
</style>
