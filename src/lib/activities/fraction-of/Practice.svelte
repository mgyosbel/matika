<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { CONTEXTS, type FractionOfProblem } from '$lib/math/fraction-of';
	import Icon from '$lib/widgets/Icon.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import FractionText from '../fractions/FractionText.svelte';
	import { guideCaption, storyParts, verdictOf } from './activity';
	import GroupsBar from './GroupsBar.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: FractionOfProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const showBar = $derived(support === 'guided' || reveal);
	const caption = $derived(support === 'guided' && !reveal ? guideCaption(p) : '');
	const seed = $derived(
		JSON.stringify(p)
			.split('')
			.reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 17) >>> 0
	);
	const story = $derived(p.type === 'word' ? storyParts(p) : null);
	const context = $derived(p.type === 'word' ? p.context : undefined);
</script>

<div class={['practice', p.type]}>
	<div class="picture">
		{#if p.type === 'word' && story}
			<div class="story-row">
				<Icon id={CONTEXTS[p.context].icon} size="clamp(2.2rem, 8cqi, 3.2rem)" seed={seed % 97} />
				<p class="story">
					{story.before}<span class="inline-frac"><FractionText num={p.num} den={p.den} size="clamp(1.05rem, 3.6cqi, 1.35rem)" /></span>{story.after}
				</p>
			</div>
		{:else}
			<div class="expr">
				<FractionText num={p.num} den={p.den} size="clamp(1.85rem, 8cqi, 3rem)" />
				<span class="of-text">de {p.total}</span>
			</div>
		{/if}

		{#if showBar}
			<GroupsBar num={p.num} den={p.den} total={p.total} {context} showValues={reveal} {seed} />
		{/if}

		{#if caption}<p class="caption">{caption}</p>{/if}
		{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
	</div>

	<NumberEntry {note} text="=" maxLength={3} bind:answer {locked} />
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 1.8cqb, 1rem) clamp(0.75rem, 3cqi, 1.8rem);
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.35rem, 1.6cqb, 0.75rem);
		flex: 2 1 13rem;
		min-width: 0;
		max-width: 30rem;
	}
	.expr {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 2.2cqi, 1rem);
	}
	.of-text {
		font-family: var(--digits);
		font-size: clamp(1.7rem, 7.5cqi, 2.8rem);
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}
	.story-row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2cqi, 0.9rem);
		width: 100%;
	}
	.story {
		margin: 0;
		font-size: clamp(0.95rem, 3.4cqi, 1.28rem);
		font-weight: 700;
		line-height: 1.45;
		text-align: left;
		color: var(--ink);
	}
	.inline-frac {
		display: inline-block;
		vertical-align: middle;
		margin: 0.12rem 0.18rem;
	}
	.caption,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: clamp(0.84rem, 2.8cqi, 1.08rem);
		text-align: center;
		line-height: 1.25;
	}
	.verdict {
		color: var(--ink);
		font-weight: 700;
	}
	@container (min-width: 680px) {
		.practice :global(.sum) {
			font-size: 2.2rem;
		}
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.story {
			font-size: 0.95rem;
		}
		.practice :global(.sum) {
			font-size: 1.6rem;
		}
	}
	@media (max-height: 500px) {
		.story {
			font-size: 0.88rem;
			line-height: 1.2;
		}
		.of-text {
			font-size: 1.6rem;
		}
		.caption,
		.verdict {
			font-size: 0.82rem;
		}
		.practice :global(.sum) {
			font-size: 1.45rem;
		}
	}
</style>
