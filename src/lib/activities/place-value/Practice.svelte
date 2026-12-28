<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, digitAt, nameOptions, numberWord, PLACE_NAME, PLACE_NAMES, type PlaceProblem } from '$lib/math/place-value';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import PlaceBlocks from './PlaceBlocks.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: PlaceProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
	const missing = $derived(p.type === 'split' ? p.parts.indexOf(null) : -1);
	const tu = (n: number) => [Math.floor(n / 10), n % 10] as const;
</script>

{#snippet colored(n: number)}
	<span class="big">
		{#if guided}<span class="tens">{tu(n)[0]}</span><span class="units">{tu(n)[1]}</span>{:else}{n}{/if}
	</span>
{/snippet}

<div class={['practice', { compact }]}>
	<div class="picture">
		{#if p.type === 'count'}
			{#if p.show === 'loose'}
				{#key p}
					<PlaceBlocks tens={0} units={p.n} mode={guided && !locked ? 'group' : 'show'} labels={guided} {compact} />
				{/key}
			{:else}
				<PlaceBlocks tens={tu(p.n)[0]} units={tu(p.n)[1]} labels={reveal} {compact} />
			{/if}
			<p class="ask">¿Qué número es?</p>
		{:else if p.type === 'place'}
			{#if p.show === 'blocks'}
				<PlaceBlocks tens={tu(p.n)[0]} units={tu(p.n)[1]} labels={reveal} {compact} />
			{:else}
				{@render colored(p.n)}
			{/if}
			<p class="ask">
				¿Cuántas <b class={p.place === 1 ? 'tens' : 'units'}>{PLACE_NAMES[p.place]}</b> tiene el {p.n}?
			</p>
		{:else if p.type === 'compose'}
			{#if guided}
				<PlaceBlocks tens={p.parts[1]} units={p.parts[0]} labels={false} {compact} />
			{/if}
			<p class="ask">
				<b class="tens">{p.parts[1]} {p.parts[1] === 1 ? 'decena' : 'decenas'}</b> y
				<b class="units">{p.parts[0]} {p.parts[0] === 1 ? 'unidad' : 'unidades'}</b>
			</p>
		{:else if p.type === 'word'}
			<p class="word">«{numberWord(p.n)}»</p>
			{#if guided}<p class="ask">Escribe primero las decenas y luego las unidades.</p>{/if}
		{:else if p.type === 'name'}
			{@render colored(p.n)}
			<p class="ask">¿Cómo se lee?</p>
		{:else}
			{#if guided && p.form === 'places' && !locked}
				{#key p}
					<PlaceBlocks tens={digitAt(p.n, 1)} units={p.n % 10} mode="break" {compact} />
				{/key}
			{:else if guided}
				<PlaceBlocks tens={digitAt(p.n, 1)} units={p.n % 10} {compact} />
			{/if}
			<p class="ask sentence">
				{#if p.form === 'places'}
					{p.n} =
					{#each [1, 0] as i (i)}
						<b class={i === 1 ? 'tens' : 'units'}>{i === missing ? (reveal ? answerOf(p) : '?') : p.parts[i]} {p.parts[i] === 1 ? PLACE_NAME[i] : PLACE_NAMES[i]}</b>{i === 1 ? ' y ' : ''}
					{/each}
				{:else}
					{p.n} = {missing === 1 ? '?' : p.parts[1]} + {missing === 0 ? '?' : p.parts[0]}
				{/if}
			</p>
		{/if}
	</div>

	{#if p.type === 'name'}
		<MultipleChoice options={nameOptions(p.n).map((n) => ({ label: numberWord(n), value: n }))} bind:answer {locked} />
	{:else}
		<NumberEntry {note} text={p.type === 'split' ? '? =' : ''} maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
		max-width: 100%;
	}
	.practice.compact {
		column-gap: 1rem;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		min-width: 0;
		max-width: 100%;
	}
	.ask {
		margin: 0;
		font-size: 1.4rem;
		text-align: center;
	}
	.sentence {
		font-size: 1.7rem;
	}
	.word {
		margin: 0;
		font-size: clamp(1.8rem, 7vw, 2.6rem);
		font-weight: 700;
		text-align: center;
	}
	.big {
		font-family: var(--digits);
		font-size: 5rem;
		font-weight: 700;
		line-height: 1;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	.practice :global(.choices) {
		flex-direction: column;
	}
	.practice :global(.choice) {
		font-size: 1.5rem;
		min-height: 44px;
	}
</style>
