<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { jumpsOf, type MentalProblem } from '$lib/math/mental';
	import JumpLine from '$lib/widgets/JumpLine.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { entryText, hiddenPoint } from './activity';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: MentalProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
</script>

<div class={['practice', { words: p.type === 'double' || p.type === 'half' }]}>
	{#if support === 'guided' || reveal}
		<div class="picture">
			<JumpLine jumps={jumpsOf(p)} hidden={hiddenPoint(p)} {reveal} sizes={p.type !== 'half' || reveal} />
		</div>
	{/if}
	<NumberEntry {note} text={entryText(p)} maxLength={3} bind:answer {locked} />
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 3vh, 1.5rem) clamp(0.75rem, 2.5cqi, 2rem);
		width: 100%;
	}
	.picture {
		display: flex;
		justify-content: center;
		flex: 1 1 14rem;
		min-width: 0;
		max-width: 40rem;
	}
	/* «El doble de 30 es» is words, not a sum: smaller, so the Keypad still fits beside it. */
	.words :global(.sum) {
		font-size: clamp(1.3rem, 5cqi, 2.2rem);
	}
	.picture :global(.jump-line) {
		width: min(100%, 40rem);
		max-height: clamp(3.5rem, 15vh, 9rem);
	}
</style>
