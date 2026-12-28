<script lang="ts">
	import Lengths from '$lib/activities/measure/Lengths.svelte';
	import { speak } from '$lib/theme/narration';
	import { cm } from '$lib/math/length';
	import type { LengthDemo } from './activity';
	import { PALMO_SQUARE, palmosRows } from './layout';
	import Metre from './Metre.svelte';
	import Ruler from './Ruler.svelte';

	let { widget, ondone }: { widget: LengthDemo; ondone: () => void } = $props();

	let shown = $state(0);
	const counts = $derived(widget.type === 'palmos' ? [widget.size / widget.widths[0], widget.size / widget.widths[1]] : [0, 0]);
	const total = $derived(widget.type === 'palmos' ? counts[0] + counts[1] : widget.type === 'ruler' ? widget.length : 10);
	const done = $derived(shown >= total);

	function more() {
		if (done) return;
		shown += 1;
		if (widget.type === 'palmos') speak(String(shown <= counts[0] ? shown : shown - counts[0]));
		else if (widget.type === 'ruler') speak(String(shown));
		else speak(String(shown * 10));
		if (shown >= total) ondone();
	}
</script>

<div class="col">
	{#if widget.type === 'palmos'}
		<div class="card narrow">
			<Lengths
				rows={palmosRows(widget.thing, widget.size, widget.widths, [Math.min(shown, counts[0]), Math.max(0, shown - counts[0])], true)}
				width={widget.size * PALMO_SQUARE}
				lines={[0]}
				label="Palmos"
			/>
		</div>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else if widget.type === 'ruler'}
		<div class="card wide">
			<Ruler things={[{ t: widget.thing, start: 0, length: widget.length }]} shaded={shown} ends={done} />
		</div>
		<p class="count">{done ? cm(widget.length) : shown}</p>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else}
		<div class="card wide"><Metre filled={shown} numbers cm={done} /></div>
		<p class="count">{cm(shown * 10)}</p>
		<button class="btn primary" disabled={done} onclick={more}>Otra tira</button>
	{/if}
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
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
		width: min(100%, 22rem);
	}
	.card.wide {
		width: min(100%, 28rem);
	}
	.count {
		margin: 0;
		font-family: var(--digits);
		font-size: 1.8rem;
		font-weight: 700;
	}
</style>
