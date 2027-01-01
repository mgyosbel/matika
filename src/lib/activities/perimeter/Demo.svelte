<script lang="ts">
	import { caption, type PerimeterDemo } from './activity';
	import Picture from './Picture.svelte';

	let { widget }: { widget: PerimeterDemo; ondone: () => void } = $props();

	const count = $derived(widget.panels.length);
	const size = $derived(count === 1 ? 'clamp(10rem, 50cqi, 24rem)' : `clamp(7rem, ${Math.floor(90 / count)}cqi - 1.5rem, 20rem)`);
</script>

<div class="row" style:--count={count}>
	{#each widget.panels as p, i (i)}
		<figure>
			<Picture
				pts={p.pts}
				unit={p.unit}
				labels={p.show === 'sides' ? 'all' : 'none'}
				grid={p.show !== 'sides'}
				edges={p.show === 'grid'}
				cells={p.show === 'cells'}
				seed={i + 3}
				{size}
				tall="100cqb - 5rem"
			/>
			<figcaption>{caption(p)}</figcaption>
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
		max-width: calc(100cqi / var(--count) - 1.5rem);
	}
	figcaption {
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		text-align: center;
		max-width: 16rem;
	}
</style>
