<script lang="ts">
	import { caption, type PolygonsDemo } from './activity';
	import Picture from './Picture.svelte';

	let { widget }: { widget: PolygonsDemo; ondone: () => void } = $props();

	const size = $derived(
		widget.figs.length === 1
			? 'min(clamp(9rem, 38cqi, 18rem), 60cqb)'
			: `min(clamp(5rem, ${Math.floor(90 / widget.figs.length)}cqi - 1.5rem, 13rem), 100cqb - 6rem)`
	);
</script>

<div class="row" style:--count={widget.figs.length}>
	{#each widget.figs as fig, i (i)}
		<figure>
			<Picture {fig} marks={widget.marks} seed={i + 3} {size} />
			<figcaption>{caption(fig, widget.say)}</figcaption>
		</figure>
	{/each}
</div>

<style>
	.row {
		display: flex;
		flex-wrap: nowrap;
		align-items: flex-start;
		justify-content: center;
		gap: 1rem 1.5rem;
	}
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	figcaption {
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		text-align: center;
		max-width: 13rem;
	}
	figure {
		max-width: calc(100cqi / var(--count) - 1.5rem);
	}
</style>
