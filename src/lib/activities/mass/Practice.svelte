<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import type { MassProblem } from '$lib/math/mass';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { options, question } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		locked = false,
		compact = false
	}: {
		problem: MassProblem;
		support: Support;
		answer?: number | null;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const choices = $derived(options(p)?.map((label, value) => ({ label, value })) ?? null);
	const maxLength = $derived(p.type === 'convert' && p.what === 'kg-g' ? 4 : 3);
</script>

<div class={['practice', { compact, paper: !!note }]}>
	<div class="side">
		<Picture problem={p} guided={support === 'guided'} />
		<p class="ask">{question(p)}</p>
	</div>
	{#if choices}
		<div class="options" aria-label={question(p)}>
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice options={choices} bind:answer {locked} tick />
		</div>
	{:else}
		<NumberEntry {note} text="" {maxLength} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 2rem;
		width: 100%;
	}
	.practice.compact {
		gap: 0.75rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 19rem;
		min-width: 0;
	}
	.ask {
		margin: 0;
		font-size: 1.3rem;
		text-align: center;
	}
	.options {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		flex: 0 1 16rem;
		min-width: 0;
	}
	.options :global(.choices) {
		flex-direction: column;
		align-items: stretch;
		gap: 0.75rem;
	}
	.options :global(.choice) {
		font-family: inherit;
		font-size: 1.3rem;
		min-height: 44px;
		min-width: 44px;
		padding: 0.5rem 1rem;
	}
	/* Upright phones: the «En tu cuaderno» note pushes the Keypad down, so the picture gives up height. */
	@media (orientation: portrait) and (max-width: 600px) {
		.paper :global(.picture.scale) {
			width: min(100%, (100cqb - 19rem) * 0.8);
		}
	}
	.note {
		margin: 0;
		text-align: center;
	}
</style>
