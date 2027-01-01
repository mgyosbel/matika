<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isCorrectCircle, segmentFor, type CircleProblem } from '$lib/math/circle';
	import Icon from '$lib/widgets/Icon.svelte';
	import { askOf, optionLabels } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: CircleProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const size = $derived(compact ? 'min(clamp(8rem, 34cqi, 12rem), 30cqb)' : 'min(clamp(10rem, 44cqi, 20rem), 70cqb)');
	const ask = $derived(askOf(p));
	const options = $derived(optionLabels(p));
	const seed = $derived(JSON.stringify(p).length);
</script>

<div class={['practice', { compact }]}>
	<div class="picture">
		{#if p.type === 'part' && p.thing}
			<Icon id={p.thing} {size} {seed} />
		{:else if p.type === 'part'}
			<Picture mark={p.part === 'circunferencia' ? 'line' : 'region'} {seed} {size} />
		{:else if p.type === 'measure'}
			<Picture seg={segmentFor(p.dir === 'r2d' ? 'radio' : 'diametro', p.turn)} cm={p.dir === 'r2d' ? p.r : 2 * p.r} {seed} {size} />
		{:else}
			<Picture seg={p.seg} centre={support === 'guided' || reveal} {seed} {size} />
		{/if}
	</div>
	<div class="choose">
		<p class="ask">{ask}</p>
		<div class="choices" role="radiogroup" aria-label={ask}>
			{#each options as o (o.value)}
				<button
					class={['btn choice', { picked: answer === o.value, right: reveal && isCorrectCircle(p, o.value) }]}
					role="radio"
					aria-checked={answer === o.value}
					disabled={locked}
					onclick={() => (answer = o.value)}
				>
					{o.label}{#if answer === o.value || (reveal && isCorrectCircle(p, o.value))}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
				</button>
			{/each}
		</div>
	</div>
</div>

<style>
	.practice {
		width: 100%;
		display: grid;
		grid-template-columns: auto minmax(0, 26rem);
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
	}
	@container (max-width: 560px) {
		.practice {
			grid-template-columns: 1fr;
			justify-items: center;
		}
	}
	.practice.compact {
		column-gap: 1rem;
	}
	.picture,
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
	}
	.choice {
		flex: 1 1 auto;
		font-family: inherit;
		padding-inline: 0.8rem;
		font-size: clamp(1.1rem, 4cqi, 1.5rem);
		padding-block: 0.35rem;
		min-height: 44px;
		min-width: 44px;
	}
	/* Picked shows by more than colour: a thick border, bold words and a tick. */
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
	.ask {
		margin: 0;
		font-size: clamp(1.1rem, 4cqi, 1.4rem);
		text-align: center;
	}
	@media (max-height: 500px) {
		.choose .ask {
			display: none;
		}
		.practice {
			gap: 0.75rem 1.5rem;
		}
		.choice {
			font-size: 1.1rem;
			padding-block: 0.2rem;
		}
	}
</style>
