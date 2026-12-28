<script lang="ts">
	import { numberWord } from '$lib/math/place-value';
	import type { PlaceDemo } from './activity';
	import PlaceBlocks from './PlaceBlocks.svelte';

	let { widget, ondone }: { widget: PlaceDemo; ondone: () => void } = $props();

	const [h, t, u] = $derived([Math.floor(widget.n / 100), Math.floor(widget.n / 10) % 10, widget.n % 10]);
	const wide = $derived(widget.n >= 100 || widget.type === 'bundle');
</script>

<div class="demo">
	{#key widget}
		{#if wide}
			<PlaceBlocks hundreds={h} tens={t} units={u} mode={widget.type === 'blocks' ? 'show' : widget.type} {ondone} />
		{:else}
			<PlaceBlocks tens={Math.floor(widget.n / 10)} units={u} mode={widget.type === 'blocks' ? 'show' : widget.type} {ondone} />
		{/if}
	{/key}
	{#if widget.type === 'blocks' && wide}
		<p class="number">
			<span class="hundreds">{h}<small>C</small></span><span class="tens">{t}<small>D</small></span><span class="units">{u}<small>U</small></span>
		</p>
		<p class="word">«{numberWord(widget.n)}»</p>
	{:else if widget.type === 'blocks'}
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
	.number small {
		display: block;
		font-size: 1rem;
		text-align: center;
	}
	.number span:has(small) {
		display: inline-block;
	}
	.word {
		margin: 0;
		font-size: 1.6rem;
	}
	.hundreds {
		color: var(--hundreds);
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
</style>
