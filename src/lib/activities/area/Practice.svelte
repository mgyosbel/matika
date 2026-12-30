<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isCorrectArea, sayUnit, unitLabel, type AreaProblem } from '$lib/math/area';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { optionLabels, STORY_COPY, visualAskAria, visualAskOf } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: AreaProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller picture + visible prompt for the Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const options = $derived(optionLabels(p));
	const ask = $derived(visualAskOf(p));
	const askAria = $derived(visualAskAria(p));
	const unitSym = $derived(unitLabel(p.unit));
	const unitSpoken = $derived(sayUnit(p.unit));
	const lengthUnitSpoken = $derived((n: number) => (p.unit === 'cm' ? (n === 1 ? 'centímetro' : 'centímetros') : n === 1 ? 'metro' : 'metros'));
	const seed = $derived(JSON.stringify(p).length + 3);
	const formulaHint = $derived.by(() => {
		if (support !== 'guided') return '';
		if (p.type === 'rectangle') return 'base × altura';
		if (p.type === 'square') return 'lado × lado';
		if (p.type === 'triangle') return '(base × altura) : 2';
		return '';
	});
</script>

<div class={['practice', { compact }]}>
	<div class="side">
		{#if p.type === 'grid'}
			<Picture mode="area" pts={p.pts} unit={p.unit} {seed} size="var(--wide)" tall="var(--tall)" ariaLabel="figura sobre cuadrícula" />
		{:else if p.type === 'rectangle' || p.type === 'word'}
			<Picture
				mode="rect"
				base={p.base}
				height={p.height}
				unit={p.unit}
				showGrid={p.type === 'rectangle' && support === 'guided' && p.base <= 8 && p.height <= 6}
				{seed}
				size="var(--wide)"
				tall="var(--tall)"
				ariaLabel="{p.type === 'word' ? STORY_COPY[p.story].noun : 'rectángulo'} de {p.base} {lengthUnitSpoken(p.base)} por {p.height} {lengthUnitSpoken(
					p.height
				)}"
			/>
		{:else if p.type === 'square'}
			<Picture
				mode="square"
				side={p.side}
				unit={p.unit}
				showGrid={support === 'guided' && p.side <= 6}
				{seed}
				size="var(--wide)"
				tall="var(--tall)"
				ariaLabel="cuadrado de lado {p.side} {lengthUnitSpoken(p.side)}"
			/>
		{:else}
			<Picture
				mode="triangle"
				base={p.base}
				height={p.height}
				style={p.style}
				unit={p.unit}
				{seed}
				size="var(--wide)"
				tall="var(--tall)"
				ariaLabel="triángulo de base {p.base} {lengthUnitSpoken(p.base)} y altura {p.height} {lengthUnitSpoken(p.height)}"
			/>
		{/if}
		{#if formulaHint}
			<p class="formula">{formulaHint}</p>
		{/if}
		{#if !options.length}
			<p class="unit-tag" aria-label="Respuesta en {unitSpoken}">En {unitSym}</p>
		{/if}
		{#if compact}
			<p class={['ask', { 'ask-word': p.type === 'word' }]} aria-label={askAria}>{ask}</p>
		{/if}
	</div>

	{#if options.length}
		<div class="options" role="radiogroup" aria-label={askAria}>
			{#if note}<p class="note">{note}</p>{/if}
			{#each options as o (o.value)}
				<button
					class={['btn pick', { picked: answer === o.value, right: reveal && isCorrectArea(p, o.value) }]}
					role="radio"
					aria-checked={answer === o.value}
					aria-label={o.aria}
					disabled={locked}
					onclick={() => (answer = o.value)}
				>
					{o.label}{#if answer === o.value || (reveal && isCorrectArea(p, o.value))}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
				</button>
			{/each}
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={3} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.75rem;
		width: 100%;
		--wide: clamp(10rem, 42cqi, 21rem);
		--tall: 62cqb;
	}
	.practice.compact {
		gap: 0.65rem 1.25rem;
		--wide: clamp(8rem, 36cqi, 15rem);
		--tall: 42cqb;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			gap: 0.5rem 1rem;
			--wide: 78cqi;
			--tall: 36cqb;
		}
		.practice.compact {
			--wide: 70cqi;
			--tall: 26cqb;
		}
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		flex: 0 1 21rem;
		min-width: 0;
	}
	.compact .side {
		flex-basis: 15rem;
	}
	.formula {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1rem, 3cqi, 1.25rem);
		font-weight: 700;
		color: var(--pencil);
	}
	.ask {
		margin: 0;
		font-size: clamp(0.95rem, 3cqi, 1.15rem);
		text-align: center;
		line-height: 1.25;
	}
	.unit-tag {
		margin: 0;
		padding: 0.1rem 0.65rem;
		border: 2px solid #567eb0;
		border-radius: 999px;
		background: #eef5fd;
		font-family: var(--digits);
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}
	.options {
		flex: none;
		display: grid;
		grid-template-columns: repeat(2, max-content);
		gap: 0.6rem;
	}
	.note {
		grid-column: 1 / -1;
		margin: 0;
		text-align: center;
	}
	.pick {
		min-height: 44px;
		min-width: 44px;
		font-family: inherit;
		font-size: clamp(1.1rem, 3.5cqi, 1.3rem);
		padding: 0.4rem 0.9rem;
		white-space: nowrap;
	}
	.picked {
		background: #ffe27a;
		border-width: 4px;
		font-weight: 700;
	}
	.tick {
		margin-left: 0.4rem;
		font-weight: 700;
	}
	.right {
		outline: 4px solid var(--good);
	}
	@media (max-height: 500px) {
		.ask:not(.ask-word) {
			display: none;
		}
		.ask-word {
			font-size: 0.9rem;
			line-height: 1.2;
		}
		.formula {
			font-size: 0.95rem;
		}
		.unit-tag {
			font-size: 0.9rem;
			padding: 0.05rem 0.5rem;
		}
	}
</style>
