<script lang="ts">
	import Icon from '$lib/widgets/Icon.svelte';
	import { caption, THING_NAME, type CircleDemo } from './activity';
	import Picture from './Picture.svelte';

	let { widget }: { widget: CircleDemo; ondone: () => void } = $props();

	const count = $derived(widget.type === 'circles' ? widget.panels.length : widget.things.length);
	const size = $derived(
		count === 1 ? 'min(clamp(9rem, 38cqi, 18rem), 60cqb)' : `min(clamp(4rem, ${Math.floor(90 / count)}cqi - 1.5rem, 13rem), 100cqb - 5rem)`
	);
	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
</script>

<div class="row" style:--count={count}>
	{#if widget.type === 'circles'}
		{#each widget.panels as p, i (i)}
			<figure>
				{#if p.mark === 'seg'}
					<Picture seg={p.seg} cm={p.cm} centre seed={i + 3} {size} />
				{:else}
					<Picture mark={p.mark} seed={i + 3} {size} />
				{/if}
				<figcaption>{caption(p)}</figcaption>
			</figure>
		{/each}
	{:else}
		{#each widget.things as t, i (t)}
			<figure>
				<Icon id={t} seed={i + 3} {size} />
				<figcaption>{cap(THING_NAME[t].the.split(' ')[1])}</figcaption>
			</figure>
		{/each}
	{/if}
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
		max-width: 13rem;
	}
</style>
