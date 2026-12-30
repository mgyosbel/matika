<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { SOLID_INFO_12, SURFACE_OPTIONS, volumeOf, type SolidPartsProblem } from '$lib/math/solid-parts';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { askOf } from './activity';
	import CubeStack from './CubeStack.svelte';
	import SolidPartsFigure from './SolidPartsFigure.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: SolidPartsProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Check-in mode: always keeps the exact problem prompt visible at every screen size. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const ask = $derived(askOf(p));
	const seed = $derived(JSON.stringify(p).length + 7);
	const surfaceOptions = SURFACE_OPTIONS.map((label, value) => ({ label, value }));

	const solidHighlight = $derived.by(() => {
		if (p.type !== 'count') return null;
		if (reveal) return p.part;
		if (support === 'guided') return p.part;
		return null;
	});

	const volumeLabel = $derived.by(() => {
		if (p.type !== 'volume') return '';
		if (reveal) return `${p.l} × ${p.w} × ${p.h} = ${volumeOf(p.l, p.w, p.h)}`;
		if (support === 'guided') {
			return p.h === 1 ? `${p.w} filas de ${p.l}` : `${p.h} pisos de ${p.l} × ${p.w}`;
		}
		return '';
	});

	const figureSize = $derived(compact ? 'min(clamp(7.5rem, 42cqi, 13rem), 56cqb)' : 'min(clamp(8rem, 44cqi, 15rem), 62cqb)');
	const stackSize = $derived(compact ? 'min(clamp(8.5rem, 46cqi, 16rem), 54cqb)' : 'min(clamp(9rem, 48cqi, 19rem), 60cqb)');
</script>

<div class={['practice', { compact }]}>
	<div class="picture">
		<p class="ask">{ask}</p>
		{#if p.type === 'volume'}
			<CubeStack l={p.l} w={p.w} h={p.h} showDims={support === 'guided' || reveal} {seed} size={stackSize} />
			{#if volumeLabel}
				<p class="caption">{volumeLabel}</p>
			{/if}
		{:else}
			<SolidPartsFigure solid={p.solid} highlight={solidHighlight} showAll={reveal} {seed} size={figureSize} />
			{#if p.type === 'surfaces' || p.type === 'count'}
				<p class="solid-name">{SOLID_INFO_12[p.solid].name}</p>
			{/if}
		{/if}
	</div>

	<div class="answer-side">
		{#if p.type === 'surfaces'}
			<MultipleChoice options={surfaceOptions} bind:answer {locked} tick />
		{:else}
			<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
		{/if}
	</div>
</div>

<style>
	.practice {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.4rem, 2.5cqb, 1rem) 1.5rem;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.15rem, 1.5cqb, 0.45rem);
		flex: 1 1 12rem;
		min-width: 0;
	}
	.answer-side {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex: 1 1 11rem;
		min-width: min-content;
		max-width: 28rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, min(4cqi, 5.5cqb), 1.35rem);
		line-height: 1.15;
		text-align: center;
	}
	.solid-name,
	.caption {
		margin: 0;
		font-size: clamp(0.95rem, min(3.6cqi, 5cqb), 1.2rem);
		font-weight: 700;
		color: var(--pencil);
		text-align: center;
	}
	.answer-side :global(.choices) {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		width: 100%;
		max-width: 22rem;
	}
	.answer-side :global(.choice) {
		font-family: inherit;
		font-size: clamp(0.95rem, min(3.8cqi, 5cqb), 1.2rem);
		line-height: 1.15;
		padding: 0.45rem 0.9rem;
		min-height: 44px;
		width: 100%;
	}
	/* In Lessons on short landscape phones, the side column already shows step.text;
	   on Check-in (compact), keep .ask visible so every Reto problem states what it asks. */
	@media (max-height: 500px) {
		.practice:not(.compact) .ask {
			display: none;
		}
		.practice {
			gap: 0.35rem 1rem;
		}
		.compact .ask {
			font-size: 0.95rem;
		}
		.solid-name,
		.caption {
			font-size: 0.9rem;
		}
		.answer-side :global(.choices) {
			gap: 0.35rem;
		}
		.answer-side :global(.choice) {
			font-size: 0.92rem;
			padding: 0.3rem 0.7rem;
		}
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			flex-direction: column;
			flex-wrap: nowrap;
			gap: 0.45rem;
		}
		.picture,
		.answer-side {
			flex: 0 0 auto;
			width: 100%;
		}
		.ask {
			font-size: 1.05rem;
		}
		.answer-side :global(.choice) {
			font-size: 1rem;
			padding: 0.4rem 0.75rem;
		}
	}
</style>
