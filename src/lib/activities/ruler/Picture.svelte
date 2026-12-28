<script lang="ts">
	import Lengths from '$lib/activities/measure/Lengths.svelte';
	import { UNIT_THINGS, type LengthProblem } from '$lib/math/length';
	import { PALMO_SQUARE, palmosRows } from './layout';
	import Metre from './Metre.svelte';
	import Ruler from './Ruler.svelte';

	/** The picture of a problem. `guided` adds the helps of a Guided Step. */
	let { problem: p, guided = false }: { problem: LengthProblem; guided?: boolean } = $props();
</script>

<div class={['picture', p.type]}>
	{#if p.type === 'palmos'}
		<Lengths rows={palmosRows(p.thing, p.size, p.widths, undefined, guided)} width={p.size * PALMO_SQUARE} lines={[0]} label="Palmos" />
	{:else if p.type === 'read'}
		<Ruler things={[{ t: p.thing, start: p.start, length: p.length }]} ends={guided} />
	{:else if p.type === 'draw'}
		<Ruler />
	{:else if p.type === 'combine'}
		<Ruler things={p.things.map((t, i) => ({ t, start: 0, length: p.lengths[i] }))} ends={guided} />
	{:else if p.type === 'metre'}
		<Metre filled={p.have === 0 ? 10 : p.have / 10} numbers={guided} cm={p.have > 0} />
	{:else if p.type === 'unit'}
		<div class="thing" role="img" aria-label={UNIT_THINGS[p.thing].one}>
			<span class="emoji">{UNIT_THINGS[p.thing].emoji}</span>
			<span class="name">{UNIT_THINGS[p.thing].one}</span>
		</div>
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
	.picture.unit {
		width: min(100%, 12rem);
	}
	.thing {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.emoji {
		font-size: clamp(3rem, 10cqi, 4.5rem);
		line-height: 1.1;
	}
	.name {
		font-size: 1.2rem;
	}
</style>
