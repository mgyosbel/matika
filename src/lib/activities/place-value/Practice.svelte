<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		answerOf,
		digitAt,
		nameChoices,
		numberWord,
		placeCount,
		PLACE_NAMES,
		placesDown,
		placesOf,
		type PlaceProblem
	} from '$lib/math/place-value';
	import { order } from './activity';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import PlaceBlocks from '$lib/widgets/PlaceBlocks.svelte';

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
	const k = $derived(placesOf(p));
	const big = $derived(k > 2);
	const top = $derived(k - 1);
	const CLASS = ['units', 'tens', 'hundreds', 'thousands'];
	const LETTER = ['U', 'D', 'C', 'UM'];
	/** n as blocks with its top place undone, to group: 125 as 12 rods, 1234 as 12 flats. */
	const undone = (n: number) => {
		const g = [0, 1, 2, 3].map((q) => digitAt(n, q));
		g[k - 2] += g[k - 1] * 10;
		g[k - 1] = 0;
		return { thousands: g[3], hundreds: g[2], tens: g[1], units: g[0] };
	};
	/** The parts of a split, highest place first: the missing one and every non-zero one. */
	const shown = $derived(
		p.type === 'split'
			? p.parts
					.map((x, i) => ({ x, i }))
					.filter(({ x }) => x === null || x > 0)
					.reverse()
			: []
	);
</script>

{#snippet coloredBig(n: number)}
	<span class="big">
		{#if guided}
			{#each placesDown(k) as q (q)}<span class={['digit', CLASS[q]]}>{digitAt(n, q)}<small>{LETTER[q]}</small></span>{/each}
		{:else}{n}{/if}
	</span>
{/snippet}

{#snippet blocks(n: number, mode: 'show' | 'bundle' = 'show', labels = reveal)}
	<PlaceBlocks
		thousands={digitAt(n, 3)}
		hundreds={digitAt(n, 2)}
		tens={digitAt(n, 1)}
		units={n % 10}
		{mode}
		{labels}
		compact
	/>
{/snippet}

{#snippet colored(n: number)}
	<span class="big">
		{#if guided}<span class="tens">{tu(n)[0]}</span><span class="units">{tu(n)[1]}</span>{:else}{n}{/if}
	</span>
{/snippet}

<div class={['practice', { compact }]}>
	<div class="picture">
		{#if big}
			{#if p.type === 'count'}
				{#if p.show === 'loose'}
					{#key p}
						{#if guided && !locked}
							{@render blocks(p.n, 'bundle', true)}
						{:else}
							<PlaceBlocks {...undone(p.n)} labels={guided} compact />
						{/if}
					{/key}
				{:else}
					{@render blocks(p.n)}
				{/if}
				<p class="ask">¿Qué número es?</p>
			{:else if p.type === 'place'}
				{#if p.show === 'blocks'}{@render blocks(p.n)}{:else}{@render coloredBig(p.n)}{/if}
				<p class="ask">
					{#if p.place === top}
						¿Cuántas <b class={CLASS[top]}>{PLACE_NAMES[top]}</b> tiene el {p.n}?
					{:else}
						¿Qué cifra está en las <b class={CLASS[p.place]}>{PLACE_NAMES[p.place]}</b> del {p.n}?
					{/if}
				</p>
			{:else if p.type === 'compose'}
				{#if guided}{@render blocks(answerOf(p))}{/if}
				<p class="ask">
					{#each placesDown(k) as q (q)}<b class={CLASS[q]}>{placeCount(p.parts[q] ?? 0, q)}</b>{q > 1 ? ', ' : q === 1 ? ' y ' : ''}{/each}
				</p>
			{:else if p.type === 'word'}
				<p class="word">«{numberWord(p.n)}»</p>
				{#if guided}<p class="ask">Escribe primero {order(k)}.</p>{/if}
			{:else if p.type === 'name'}
				{@render coloredBig(p.n)}
				<p class="ask">¿Cómo se lee?</p>
			{:else}
				<p class="ask sentence">
					{p.n} =
					{#each shown as { x, i }, k (i)}
						{#if p.form === 'places'}
							<b class={CLASS[i]}>{x === null ? `${reveal ? answerOf(p) : '?'} ${PLACE_NAMES[i]}` : placeCount(x, i)}</b>{k < shown.length - 1 ? ' y ' : ''}
						{:else}
							{x === null ? (reveal ? answerOf(p) : '?') : x}{k < shown.length - 1 ? ' + ' : ''}
						{/if}
					{/each}
				</p>
			{/if}
		{:else if p.type === 'count'}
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
				<b class="tens">{placeCount(p.parts[1], 1)}</b> y
				<b class="units">{placeCount(p.parts[0], 0)}</b>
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
						<b class={i === 1 ? 'tens' : 'units'}>{i === missing ? `${reveal ? answerOf(p) : '?'} ${PLACE_NAMES[i]}` : placeCount(p.parts[i] ?? 0, i)}</b>{i === 1 ? ' y ' : ''}
					{/each}
				{:else}
					{p.n} = {missing === 1 ? '?' : p.parts[1]} + {missing === 0 ? '?' : p.parts[0]}
				{/if}
			</p>
		{/if}
	</div>

	{#if p.type === 'name'}
		<MultipleChoice options={nameChoices(p.n)} bind:answer {locked} />
	{:else}
		<NumberEntry {note} text={p.type === 'split' ? '? =' : ''} maxLength={k} bind:answer {locked} />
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
	.digit {
		display: inline-block;
		text-align: center;
	}
	.digit small {
		display: block;
		font-size: 1rem;
	}
	.thousands {
		color: var(--thousands);
	}
	.hundreds {
		color: var(--hundreds);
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
