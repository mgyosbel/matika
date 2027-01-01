<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { formatMoney, isCoin, pieceName, total, type MoneyAnswer, type MoneyProblem } from '$lib/math/money';
	import { examplePieces, options, question, sorted, tapsPieces } from './activity';
	import ColumnSum from './ColumnSum.svelte';
	import MoneyLine from './MoneyLine.svelte';
	import Piece from './Piece.svelte';
	import Purse from './Purse.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: MoneyProblem; support: Support; answer?: MoneyAnswer | null; reveal?: boolean; locked?: boolean } = $props();

	const MAX_PIECES = 15;

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
	const choices = $derived(options(p));

	let placed = $state<number[]>([]);
	const taps = $derived(p.type === 'make' || tapsPieces(p));
	const shown = $derived(reveal ? examplePieces(p) : placed);
	const tray = $derived(p.type === 'make' || p.type === 'pay' || p.type === 'count-up' ? p.tray : []);

	/** M6 grades the total of the coins; M7 the pieces themselves (it may ask for the fewest). */
	const answerOf = (xs: number[]) => (!xs.length ? null : p.type === 'make' ? total(xs) : [...xs]);

	function add(v: number) {
		if (locked || placed.length >= MAX_PIECES) return;
		placed = [...placed, v];
		answer = answerOf(placed);
	}
	function remove(i: number) {
		if (locked) return;
		placed = placed.filter((_, j) => j !== i);
		answer = answerOf(placed);
	}
</script>

<div class={['practice', 'money-step', { make: taps, compare: p.type === 'compare', paying: p.type !== 'make' && taps }]}>
	{#if p.type === 'name'}
		<div class="side one"><Piece value={p.value} unit="var(--one, min(8rem, 30cqi, 46cqb))" /></div>
	{:else if p.type === 'count'}
		<div class="side"><Purse values={guided ? sorted(p.pieces) : p.pieces} /></div>
	{:else if p.type === 'enough'}
		<div class="side">
			<p class="price">Precio: <strong>{formatMoney(p.price)}</strong></p>
			<Purse values={guided ? sorted(p.purse) : p.purse} label="monedero" />
		</div>
	{:else if p.type === 'change'}
		<div class="side">
			{#if p.method === 'column'}
				<ColumnSum price={p.price} paid={p.paid} shown={reveal ? Infinity : 0} />
			{:else}
				<p class="price">Precio: <strong>{formatMoney(p.price)}</strong></p>
				<p class="price">Pagas con:</p>
				<Purse values={[p.paid]} label="pagas con {formatMoney(p.paid)}" />
			{/if}
		</div>
	{:else if taps}
		<div class="side hand">
			{#if p.type === 'count-up'}
				<div class="line"><MoneyLine price={p.price} paid={p.paid} coins={shown} landings={guided || reveal} /></div>
			{/if}
			<p class="label">
				{p.type === 'count-up' ? 'La vuelta' : 'Tu dinero'}{#if guided || reveal}: <strong>{formatMoney(total(shown))}</strong>{/if}
			</p>
			<div class="placed" role="group" aria-label={p.type === 'count-up' ? 'la vuelta' : 'tu dinero'}>
				{#if reveal}
					{#each shown as v, i (i)}<Piece value={v} />{/each}
				{:else}
					{#each shown as v, i (i)}
						<button class={['btn', 'coin', { note: !isCoin(v) }]} disabled={locked} aria-label="quitar {pieceName(v)}" onclick={() => remove(i)}>
							<Piece value={v} />
						</button>
					{:else}
						<span class="empty">{p.type === 'make' ? 'Toca las monedas para ponerlas aquí.' : 'Toca el dinero para ponerlo aquí.'}</span>
					{/each}
				{/if}
			</div>
		</div>
	{/if}
	<div class="main">
		<p class="ask">{question(p)}</p>
		{#if note}<p class="note">{note}</p>{/if}
		{#if taps}
			<div class={['tray', { wide: p.type !== 'make' }]} role="group" aria-label="monedas y billetes">
				{#each tray as v (v)}
					<button class={['btn', 'coin', { note: !isCoin(v) }]} disabled={locked} aria-label="poner {pieceName(v)}" onclick={() => add(v)}>
						<Piece value={v} />
					</button>
				{/each}
			</div>
		{:else if choices}
			<div class="choices" role="radiogroup">
				{#each choices as o, i (o.label)}
					<button
						class="btn choice"
						class:picked={answer === o.value}
						role="radio"
						aria-checked={answer === o.value}
						disabled={locked}
						onclick={() => (answer = o.value)}
					>
						{#if p.type === 'compare'}
							<span class="purse-label">{o.label}</span>
							<Purse values={guided ? sorted(p.purses[i]) : p.purses[i]} label={o.label} />
						{:else}
							{o.label}
						{/if}
						{#if answer === o.value}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.practice {
		--coin: clamp(2.75rem, min(10cqi, 22cqb), 5rem);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem clamp(0.75rem, 2.5cqi, 2rem);
		width: 100%;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex: 1 1 0;
		min-width: min(100%, 12rem);
		max-width: 100%;
	}
	.side.one {
		flex: 0 0 auto;
		min-width: 0;
	}
	.main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		flex: 1 1 0;
		min-width: min(100%, 14rem);
		max-width: 100%;
	}
	.ask,
	.note,
	.label {
		margin: 0;
		text-align: center;
	}
	.ask {
		font-size: clamp(1.15rem, 3cqi, 1.4rem);
	}
	.label,
	.price {
		font-size: 1.1rem;
	}
	.price {
		margin: 0 0 0.3rem;
	}
	.choices {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.5rem;
	}
	.compare .main {
		flex-basis: 100%;
	}
	.compare .choices {
		width: 100%;
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: center;
		align-items: stretch;
	}
	.choice {
		position: relative;
		font-family: inherit;
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
		min-height: 44px;
		min-width: 44px;
		padding: 0.4rem 0.9rem;
	}
	.compare .choice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		flex: 1 1 12rem;
		max-width: 22rem;
		padding: 0.4rem;
	}
	.purse-label {
		font-weight: 700;
	}
	/* Picked shows by more than colour: a thick border, bold words and a tick. */
	.picked {
		background: #ffe27a;
		border-width: 4px;
		font-weight: 700;
	}
	.tick {
		margin-left: 0.4rem;
		font-weight: 700;
		color: var(--ink, #222);
	}
	.compare .tick {
		position: absolute;
		top: 0.2rem;
		right: 0.4rem;
		margin: 0;
	}
	.placed,
	.tray {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.3rem;
	}
	.placed {
		min-height: calc(var(--coin) + 0.5rem);
		width: 100%;
		border: 2px dashed var(--ink, #222);
		border-radius: 12px;
		padding: 0.3rem;
	}
	.tray {
		display: grid;
		grid-template-columns: repeat(4, auto);
	}
	/* M7: notes in the tray too, so smaller pieces wrapped in rows, and the counting-up line above «La vuelta». */
	.paying {
		--coin: clamp(2.75rem, min(8cqi, 16cqb), 4.2rem);
	}
	.paying .side {
		flex-grow: 1.4;
	}
	.line {
		width: 100%;
		max-width: 30rem;
	}
	.tray.wide {
		display: flex;
		max-width: 100%;
	}
	.coin.note {
		border-radius: 12px;
	}
	.empty {
		font-size: 0.95rem;
		text-align: center;
	}
	.coin {
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0.15rem;
		border-radius: 50%;
		background: transparent;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			--coin: clamp(2.75rem, 12vw, 3.4rem);
			--one: min(7rem, 30vh);
		}
		.make .main {
			order: -1;
		}
	}
	@media (max-height: 500px) {
		.practice {
			--coin: clamp(2.4rem, 11vh, 3rem);
			--one: min(6rem, 34vh);
		}
		.main {
			min-width: 0;
		}
		.ask {
			font-size: 1.05rem;
		}
	}
</style>
