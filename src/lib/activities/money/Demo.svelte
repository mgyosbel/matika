<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { changeOf, countUp, formatMoney, isCoin, moneyWords, pieceName, total } from '$lib/math/money';
	import { columnSteps, type MoneyDemo } from './activity';
	import ColumnSum from './ColumnSum.svelte';
	import MoneyLine from './MoneyLine.svelte';
	import Purse from './Purse.svelte';

	let { widget, ondone }: { widget: MoneyDemo; ondone: () => void } = $props();

	let shown = $state(0);

	const hops = $derived(widget.type === 'count-up' ? countUp(widget.price, widget.paid) : []);
	const columns = $derived(widget.type === 'column' ? columnSteps(widget.price, widget.paid) : []);
	const values = $derived(widget.type === 'pieces' || widget.type === 'count' ? widget.values : hops.map((h) => h.coin));
	const length = $derived(widget.type === 'column' ? columns.length : values.length);
	const done = $derived(shown >= length);
	const upTo = $derived(values.slice(0, shown));

	/** The caption, written and spoken: amounts in Spain's notation on screen, in words aloud. */
	function say(money: (c: number) => string): string {
		if (!shown) return '';
		const v = values[shown - 1];
		switch (widget.type) {
			case 'pieces':
				return `${isCoin(v) ? 'Esta' : 'Este'} es ${isCoin(v) ? 'una' : 'un'} ${pieceName(v)}.`;
			case 'count':
				return shown === 1 ? `${money(v)}.` : `Y ${money(v)}: ya van ${money(total(upTo))}.`;
			case 'count-up': {
				const h = hops[shown - 1];
				const step = `De ${money(h.to - h.coin)} a ${money(h.to)}: ${money(h.coin)}.`;
				return done ? `${step} La vuelta es ${money(changeOf(widget.price, widget.paid))}.` : step;
			}
			case 'column':
				return columns[shown - 1];
		}
	}
	const caption = $derived(say(formatMoney));
	const spoken = $derived(say(moneyWords));

	function more() {
		if (done) return;
		shown += 1;
		speak(spoken);
		if (shown >= length) ondone();
	}
</script>

<div class="col">
	<div class="purse" aria-label="dinero">
		{#if widget.type === 'count-up'}
			<MoneyLine price={widget.price} paid={widget.paid} coins={upTo} />
			<Purse values={upTo} label="la vuelta" />
		{:else if widget.type === 'column'}
			<ColumnSum price={widget.price} paid={widget.paid} {shown} />
		{:else}
			<Purse values={upTo} />
		{/if}
	</div>
	<div class="side">
		<p class="caption" aria-live="polite">{caption}</p>
		<button class="btn primary" disabled={done} onclick={more}>Siguiente</button>
	</div>
</div>

<style>
	.col {
		--coin: clamp(2.75rem, min(9cqi, 18cqb), 4.4rem);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.75rem 1.5rem;
		width: 100%;
	}
	.purse {
		display: flex;
		flex-direction: column;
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
