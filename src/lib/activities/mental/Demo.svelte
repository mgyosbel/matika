<script lang="ts">
	import { answerOf, jumpsOf } from '$lib/math/mental';
	import JumpLine from '$lib/widgets/JumpLine.svelte';
	import { entryText, type MentalDemo } from './activity';

	let { widget }: { widget: MentalDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	<JumpLine jumps={jumpsOf(widget)} />
	<p class="big">{entryText(widget)} {answerOf(widget)}</p>
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.3rem, 1.5vh, 0.75rem);
		width: 100%;
	}
	.demo :global(.jump-line) {
		width: min(100%, 40rem);
		max-height: clamp(5rem, 28vh, 16rem);
	}
	.big {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.6rem, min(8cqi, 9vh), 3rem);
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}
</style>
