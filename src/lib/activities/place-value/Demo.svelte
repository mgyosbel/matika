<script lang="ts">
	import { digitAt, digitsOf, numberWord, placesDown } from '$lib/math/place-value';
	import type { PlaceDemo } from './activity';
	import PlaceBlocks from '$lib/widgets/PlaceBlocks.svelte';

	let { widget, ondone }: { widget: PlaceDemo; ondone: () => void } = $props();

	const [m, h, t, u] = $derived([3, 2, 1, 0].map((q) => digitAt(widget.n, q)));
	const wide = $derived(widget.n >= 100 || widget.type === 'bundle');
	const CLASS = ['units', 'tens', 'hundreds', 'thousands'];
	const LETTER = ['U', 'D', 'C', 'UM'];
</script>

<div class="demo">
	{#key widget}
		{#if wide}
			<PlaceBlocks thousands={m} hundreds={h} tens={t} units={u} mode={widget.type === 'blocks' ? 'show' : widget.type} {ondone} />
		{:else}
			<PlaceBlocks tens={Math.floor(widget.n / 10)} units={u} mode={widget.type === 'blocks' ? 'show' : widget.type} {ondone} />
		{/if}
	{/key}
	{#if widget.type === 'blocks' && wide}
		<p class="number">
			{#each placesDown(Math.max(3, digitsOf(widget.n))) as q (q)}<span class={CLASS[q]}>{digitAt(widget.n, q)}<small>{LETTER[q]}</small></span>{/each}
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
	.thousands {
		color: var(--thousands);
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
