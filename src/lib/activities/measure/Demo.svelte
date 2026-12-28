<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import type { LongThing } from '$lib/math/measure';
	import type { MeasureDemo } from './activity';
	import Balance from './Balance.svelte';
	import { measured, SQUARE } from './layout';
	import Lengths from './Lengths.svelte';
	import Vessel from './Vessel.svelte';
	import { nameOf } from '$lib/math/measure';

	let { widget, ondone }: { widget: MeasureDemo; ondone: () => void } = $props();

	let shown = $state(0);
	const total = $derived(widget.type === 'lay' || widget.type === 'pour' ? (widget.type === 'lay' ? widget.size : widget.glasses) : 1);
	const done = $derived(shown >= total);

	function more() {
		if (done) return;
		shown += 1;
		if (widget.type === 'lay' || widget.type === 'pour') speak(String(shown));
		if (shown >= total) ondone();
	}

	const alignRows = $derived.by(() => {
		if (widget.type !== 'align') return null;
		const w = widget;
		return w.things.map((t, i) => ({
			label: nameOf(t).one,
			thing: { t: t as LongThing, x: (done ? 0 : w.starts[i]) * SQUARE, w: w.sizes[i] * SQUARE }
		}));
	});
</script>

<div class="col">
	{#if widget.type === 'align' && alignRows}
		<div class="card">
			<Lengths rows={alignRows} width={14 * SQUARE} grid={done ? 0 : SQUARE} lines={done ? [0] : []} />
		</div>
		<button class="btn primary" disabled={done} onclick={more}>Alinear</button>
	{:else if widget.type === 'lay'}
		<div class="card">
			<Lengths {...measured(widget.thing, widget.unit, widget.size, shown, true)} />
		</div>
		<p class="count">{shown}</p>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else if widget.type === 'balance'}
		<div class="card narrow"><Balance things={widget.things} level={!done} /></div>
		<button class="btn primary" disabled={done} onclick={more}>Pesar</button>
	{:else if widget.type === 'pour'}
		<Vessel thing={widget.thing} {shown} numbers />
		<button class="btn primary" disabled={done} onclick={more}>Otro vaso</button>
	{/if}
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		width: 100%;
	}
	.col .btn {
		font-size: 1.5rem;
		padding: 0.6rem 2rem;
	}
	.card {
		width: min(100%, 26rem);
		background: #fff;
		padding: 0.75rem;
		border-radius: 1rem;
		border: 2px solid var(--ink, #222);
		box-sizing: border-box;
	}
	.card.narrow {
		width: min(100%, 16rem);
	}
	.count {
		margin: 0;
		font-family: var(--digits);
		font-size: 1.8rem;
		font-weight: 700;
	}
</style>
