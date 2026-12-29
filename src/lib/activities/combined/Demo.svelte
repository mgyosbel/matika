<script lang="ts">
	import { firstOp, stepsOf, storyParts } from '$lib/math/combined';
	import type { CombinedDemo } from './activity';
	import Expr from './Expr.svelte';

	let { widget: w }: { widget: CombinedDemo; ondone: () => void } = $props();

	const story = $derived(w.story ? storyParts(w.story) : null);
	/** The expression and, step by step, what is left after each operation; the next one is underlined. */
	const lines = $derived(w.steps ? [w.expr, ...stepsOf(w.expr).map((s) => s.after)] : [w.expr]);
</script>

<div class="demo">
	{#if story}<p class="story">{story.statement} <strong>{story.question}</strong></p>{/if}
	<div class="lines">
		{#each lines as line, i (i)}
			<div class="line">
				{#if i > 0}<span class="eq">=</span>{/if}
				{#if /\D/.test(line)}
					<Expr expr={line} under={w.steps ? firstOp(line) : null} />
				{:else}
					<span class="result">{line}</span>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2cqi, 1rem);
		width: 100%;
		max-width: 36rem;
		margin: 0 auto;
		--expr-size: clamp(1.2rem, min(6cqi, 9cqb), 2.2rem);
	}
	.lines {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: clamp(0.1rem, 1.5cqb, 0.6rem);
	}
	.line {
		display: flex;
		align-items: center;
		gap: 0.3em;
		font-family: var(--digits);
		font-size: var(--expr-size);
	}
	.eq,
	.result {
		line-height: 1.2;
	}
	.story {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.3rem);
		line-height: 1.3;
		text-align: center;
	}
	@media (max-height: 500px) {
		.demo {
			--expr-size: 1.2rem;
		}
		.story {
			font-size: 1rem;
			line-height: 1.25;
		}
	}
</style>
