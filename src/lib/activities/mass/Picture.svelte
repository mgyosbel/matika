<script lang="ts">
	import Icon from '$lib/widgets/Icon.svelte';
	import { BUCKET_MAX, MASS_THINGS, type MassProblem } from '$lib/math/mass';
	import Balance from './Balance.svelte';
	import { bucketLabels, jugLabels } from './layout';
	import Scale from './Scale.svelte';
	import Vessel from './Vessel.svelte';

	/** The picture of a problem. `guided` adds the helps of a Guided Step. */
	let { problem: p, guided = false }: { problem: MassProblem; guided?: boolean } = $props();
</script>

<div class={['picture', p.type]}>
	{#if p.type === 'heavier'}
		<Balance things={p.things} />
	{:else if p.type === 'scale'}
		<Scale dial={p.dial} thing={p.thing} value={p.value} numbers={guided} />
	{:else if p.type === 'jug'}
		<Vessel kind="jug" marks={4} filled={p.quarters} labels={jugLabels(guided)} />
	{:else if p.type === 'bucket'}
		<Vessel kind="bucket" marks={BUCKET_MAX} filled={p.litres} labels={bucketLabels(guided)} />
	{:else if p.type === 'unit'}
		<div class="thing" role="img" aria-label={MASS_THINGS[p.thing].one}>
			<span class="icon"><Icon id={p.thing} size="100%" /></span>
			<span class="name">{MASS_THINGS[p.thing].one}</span>
		</div>
	{:else if p.type === 'convert'}
		<div class="thing" role="img" aria-label={p.what.endsWith('-l') ? 'jarra' : 'caja'}>
			<span class="icon"><Icon id={p.what.endsWith('-l') ? 'jarra' : 'caja'} size="100%" /></span>
		</div>
	{/if}
</div>

<style>
	.picture {
		display: flex;
		justify-content: center;
		align-items: center;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		padding: 0.5rem;
		box-sizing: border-box;
		width: min(100%, 19rem, (100cqb - 5rem) * 1.2);
		aspect-ratio: 1.2;
	}
	.heavier {
		width: min(100%, 22rem, (100cqb - 5rem) * 1.5);
		aspect-ratio: 1.5;
	}
	.scale {
		width: min(100%, 15rem, (100cqb - 5rem) * 0.8);
		aspect-ratio: 0.8;
	}
	/* Upright phones stack the Keypad under the picture. */
	@media (orientation: portrait) and (max-width: 600px) {
		.scale {
			width: min(100%, 17rem, (100cqb - 15.5rem) * 0.8);
		}
		.jug,
		.bucket {
			width: min(100%, (100cqb - 15.5rem) * 1.2);
		}
	}
	.unit,
	.convert {
		width: min(100%, 11rem);
		aspect-ratio: auto;
	}
	.thing {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.icon {
		width: clamp(4rem, 12cqi, 6rem);
		aspect-ratio: 1;
	}
	.convert .icon {
		width: clamp(3rem, 9cqi, 4.5rem);
	}
	.name {
		font-size: 1.2rem;
	}
</style>
