<script lang="ts">
	import { numberWord } from '$lib/math/place-value';
	import type { PlaceDemo } from './activity';
	import PlaceBlocks from './PlaceBlocks.svelte';

	let { widget, ondone }: { widget: PlaceDemo; ondone: () => void } = $props();

	const [t, u] = $derived([Math.floor(widget.n / 10), widget.n % 10]);
</script>

<div class="demo">
	{#key widget}
		<PlaceBlocks tens={t} units={u} mode={widget.type === 'blocks' ? 'show' : widget.type} {ondone} />
	{/key}
	{#if widget.type === 'blocks'}
		<p class="number"><span class="tens">{t}</span><span class="units">{u}</span></p>
		<p class="word">«{numberWord(widget.n)}»</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
	}
	.number {
		margin: 0;
		font-family: var(--digits);
		font-size: 4rem;
		font-weight: 700;
		line-height: 1;
	}
	.word {
		margin: 0;
		font-size: 1.6rem;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
</style>
