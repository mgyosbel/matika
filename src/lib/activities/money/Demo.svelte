<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { formatMoney, moneyWords, pieceName, total } from '$lib/math/money';
	import type { MoneyDemo } from './activity';
	import Piece from './Piece.svelte';

	let { widget, ondone }: { widget: MoneyDemo; ondone: () => void } = $props();

	let shown = $state(0);

	const done = $derived(shown >= widget.values.length);
	const upTo = $derived(widget.values.slice(0, shown));
	const caption = $derived.by(() => {
		if (!shown) return '';
		const v = widget.values[shown - 1];
		if (widget.type === 'pieces') return `${v <= 200 ? 'Esta' : 'Este'} es ${v <= 200 ? 'una' : 'un'} ${pieceName(v)}.`;
		return shown === 1 ? `${formatMoney(v)}.` : `Y ${formatMoney(v)}: ya van ${formatMoney(total(upTo))}.`;
	});
	const spoken = $derived.by(() => {
		if (!shown) return '';
		if (widget.type === 'pieces') return caption;
		const v = widget.values[shown - 1];
		return shown === 1 ? `${moneyWords(v)}.` : `Y ${moneyWords(v)}: ya van ${moneyWords(total(upTo))}.`;
	});

	function more() {
		if (done) return;
		shown += 1;
		speak(spoken);
		if (shown >= widget.values.length) ondone();
	}
</script>

<div class="col">
	<div class="purse" aria-label="dinero">
		{#each upTo as v, i (i)}
			<Piece value={v} />
		{/each}
	</div>
	<div class="side">
		<p class="caption" aria-live="polite">{caption}</p>
		<button class="btn primary" disabled={done} onclick={more}>Siguiente</button>
	</div>
</div>

<style>
	.col {
		--coin: clamp(2.6rem, min(9cqi, 18cqb), 4.4rem);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.75rem 1.5rem;
		width: 100%;
	}
	.purse {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.4rem;
		flex: 1 1 14rem;
		min-height: calc(var(--coin) + 0.4rem);
		max-width: 100%;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		max-width: 16rem;
	}
	.caption {
		margin: 0;
		min-height: 2.6em;
		text-align: center;
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
	}
	.btn {
		font-size: 1.4rem;
		padding: 0.5rem 2rem;
		min-height: 44px;
	}
	@media (max-height: 500px) {
		.col {
			--coin: clamp(2.4rem, 11vh, 3rem);
		}
	}
</style>
