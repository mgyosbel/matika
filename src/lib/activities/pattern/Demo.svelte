<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import NumberTiles from '$lib/widgets/NumberTiles.svelte';
	import { tileName, type PatternDemo } from './activity';
	import Tiles from './Tiles.svelte';

	let { widget, ondone }: { widget: PatternDemo; ondone: () => void } = $props();

	let shown = $state(1);
	const done = $derived(shown >= widget.total);

	function more() {
		if (done) return;
		shown += 1;
		if (widget.type === 'grow-shapes') speak(tileName(widget.core[(shown - 1) % widget.core.length]));
		else speak(String(widget.start + widget.step * (shown - 1)));
		if (shown >= widget.total) ondone();
	}
</script>

<div class="col">
	{#if widget.type === 'grow-shapes'}
		<Tiles tiles={Array.from({ length: shown }, (_, i) => widget.core[i % widget.core.length])} group={widget.core.length} />
		<button class="btn primary" disabled={done} onclick={more}>Otra figura</button>
	{:else}
		<NumberTiles items={Array.from({ length: shown }, (_, i) => widget.start + widget.step * i)} hop={widget.step} />
		<button class="btn primary" disabled={done} onclick={more}>Otro salto</button>
	{/if}
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
		width: 100%;
	}
	.col .btn {
		font-size: 1.5rem;
		padding: 0.6rem 2rem;
	}
</style>
