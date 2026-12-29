<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import type { SexagesimalProblem } from '$lib/math/sexagesimal';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { convertText, options, question } from './activity';
	import Protractor from './Protractor.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		locked = false
	}: { problem: SexagesimalProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const choices = $derived(options(p));
</script>

<div class={['practice sexagesimal', { measure: p.type === 'measure' }]}>
	{#if p.type === 'measure'}
		<div class="visual">
			<Protractor deg={p.deg} side={p.side} size="min(21rem, 48cqi, 64cqb)" />
		</div>
	{/if}
	<div class="main">
		<p class="ask">{question(p)}</p>
		{#if p.type === 'convert'}
			<NumberEntry {note} text={convertText(p)} maxLength={4} bind:answer {locked} />
		{:else if choices}
			{#if note}<p class="note">{note}</p>{/if}
			<div class="options">
				<MultipleChoice options={choices} bind:answer {locked} tick />
			</div>
		{/if}
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem clamp(0.75rem, 2.5cqi, 2rem);
		width: 100%;
	}
	.visual {
		display: flex;
		justify-content: center;
		align-items: center;
		flex: 0 0 auto;
		max-width: 100%;
	}
	.main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		flex: 1 1 0;
		min-width: min(100%, 14rem);
		max-width: 100%;
	}
	.ask,
	.note {
		margin: 0;
		text-align: center;
	}
	.ask {
		font-size: clamp(1.05rem, 3cqi, 1.35rem);
		font-weight: 600;
	}
	.note {
		font-size: 0.95rem;
		color: var(--muted, #555);
	}
	.options :global(.choices) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		width: min(100%, 22rem);
	}
	.options :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.05rem, 3cqi, 1.3rem);
		min-height: 44px;
		min-width: 44px;
		padding: 0.45rem 0.75rem;
	}
	@media (max-height: 500px) {
		.practice {
			flex-wrap: nowrap;
			gap: 0.5rem;
		}
		.visual {
			max-width: 52cqi;
		}
		.ask {
			font-size: clamp(0.95rem, 2.6cqi, 1.15rem);
		}
		.options :global(.choices) {
			gap: 0.35rem;
		}
		.options :global(.choice) {
			font-size: 0.95rem;
			padding: 0.3rem 0.5rem;
		}
	}
</style>
