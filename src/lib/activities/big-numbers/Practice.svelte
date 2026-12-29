<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		answerOf,
		BIG_PLACE_CODES,
		bigDigitsOf,
		bigNumberWord,
		expandedParts,
		formatBig,
		nameOptions,
		periodsText,
		sortedOrder,
		type BigNumberProblem
	} from '$lib/math/big-numbers';
	import { askOf } from './activity';
	import BigNumberEntry from './BigNumberEntry.svelte';
	import ChoiceGroup from './ChoiceGroup.svelte';
	import OrderCards from './OrderCards.svelte';
	import PlaceTable from './PlaceTable.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		showAsk = false
	}: {
		problem: BigNumberProblem;
		support: Support;
		answer?: string | null;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
	} = $props();

	const guided = $derived(support === 'guided');
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const expected = $derived(answerOf(p));
	// Allow up to 9 digits on typed numeric answers so value-not-count and extra-zero diagnoses are reachable.
	const maxLen = 9;
	const compactBox = $derived(p.type === 'place' && p.ask === 'digit');
	const COMPARE_OPTS = [
		{ label: '<', value: '<' },
		{ label: '=', value: '=' },
		{ label: '>', value: '>' }
	];
	const options = $derived(p.type === 'name' ? nameOptions(p.n) : COMPARE_OPTS);
</script>

<div class="practice">
	<div class="picture">
		{#if p.type === 'place'}
			{#if guided}
				<PlaceTable nums={[p.n]} highlight={p.place} />
			{/if}
			<p class="big-num">{formatBig(p.n)}</p>
			<p class="badge-place">{BIG_PLACE_CODES[p.place]}</p>
		{:else if p.type === 'word'}
			<p class="word-prompt">«{bigNumberWord(p.n)}»</p>
			{#if guided}<p class="hint-line">Separa de 3 en 3 desde la derecha.</p>{/if}
		{:else if p.type === 'name'}
			{#if guided}
				<PlaceTable nums={[p.n]} />
			{/if}
			<p class="big-num">{formatBig(p.n)}</p>
		{:else if p.type === 'compose'}
			<div class="period-box">
				<span class="period-text">{periodsText(p.millions, p.thousands, p.units)}</span>
			</div>
			{#if guided}<p class="hint-line">Cada grupo después del primero lleva 3 cifras.</p>{/if}
		{:else if p.type === 'split'}
			{#if guided}
				<PlaceTable nums={[p.n]} highlight={p.missingPlace} />
			{/if}
			<p class="split-eq">
				{formatBig(p.n)} =
				{#each expandedParts(p.n) as part, idx (part.place)}
					{#if idx > 0}
						+
					{/if}
					{#if part.place === p.missingPlace}
						<span class="gap">{reveal ? formatBig(part.value) : '?'}</span>
					{:else}
						{formatBig(part.value)}
					{/if}
				{/each}
			</p>
		{:else if p.type === 'compare'}
			{#if guided}
				<PlaceTable nums={[p.a, p.b]} />
			{/if}
			<div class="compare-row">
				<span class="cmp-num">{formatBig(p.a)}</span>
				<span class="cmp-box">{reveal ? expected : (answer ?? '?')}</span>
				<span class="cmp-num">{formatBig(p.b)}</span>
			</div>
			{#if guided && bigDigitsOf(p.a) !== bigDigitsOf(p.b)}
				<p class="hint-line">Cuenta primero cuántas cifras tiene cada uno.</p>
			{/if}
		{:else if p.type === 'order'}
			<p class="order-dir">{p.dir === 'asc' ? 'Menor → Mayor' : 'Mayor → Menor'}</p>
			{#if reveal}
				<p class="reveal-line">
					{sortedOrder(p.nums, p.dir)
						.map((x) => formatBig(x))
						.join(p.dir === 'asc' ? ' < ' : ' > ')}
				</p>
			{/if}
		{/if}

		{#if reveal && (p.type === 'word' || p.type === 'compose' || p.type === 'place')}
			<p class="reveal-line">{formatBig(Number(expected))}</p>
		{/if}
	</div>

	<div class="controls">
		{#if showAsk}<p class="ask">{askOf(p)}</p>{/if}
		{#if p.type === 'name'}
			<ChoiceGroup {options} bind:answer {locked} layout="column" ariaLabel={askOf(p)} correctValue={reveal ? expected : undefined} />
		{:else if p.type === 'compare'}
			<ChoiceGroup {options} bind:answer {locked} layout="row" ariaLabel={askOf(p)} correctValue={reveal ? expected : undefined} />
		{:else if p.type === 'order'}
			<OrderCards nums={p.nums} dir={p.dir} bind:answer {locked} />
		{:else}
			<BigNumberEntry
				{note}
				text={p.type === 'split' ? '? =' : p.type === 'place' && p.ask === 'digit' ? `${BIG_PLACE_CODES[p.place]} =` : ''}
				maxLength={maxLen}
				compact={compactBox}
				bind:answer
				{locked}
			/>
		{/if}
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.2cqb, 1.2rem) clamp(0.75rem, 2.5cqi, 1.8rem);
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.25rem, 1.4cqb, 0.7rem);
		flex: 0.95 1 13rem;
		min-width: 0;
		max-width: 32rem;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.25rem, 1.2cqb, 0.55rem);
		flex: 1.25 1 15rem;
		min-width: 0;
	}
	.practice:has(:global(.choices.column)) .picture {
		flex: 0.75 1 10rem;
	}
	.practice:has(:global(.choices.column)) .controls {
		flex: 1.6 1 16rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.92rem, 2.8cqi, 1.18rem);
		line-height: 1.15;
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.big-num {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.5rem, 6.2cqi, 2.8rem);
		font-weight: 700;
		line-height: 1.1;
		text-align: center;
		white-space: nowrap;
	}
	.badge-place {
		margin: 0;
		padding: 0.12rem 0.65rem;
		font-family: var(--digits);
		font-size: clamp(0.9rem, 3cqi, 1.15rem);
		font-weight: 700;
		background: #ffe27a;
		border: 2px solid var(--ink);
		border-radius: 999px;
	}
	.word-prompt {
		margin: 0;
		padding: clamp(0.45rem, 1.8cqb, 0.85rem) clamp(0.6rem, 2.4cqi, 1.2rem);
		font-size: clamp(1.1rem, 4cqi, 1.65rem);
		font-weight: 700;
		line-height: 1.25;
		text-align: center;
		background: #fff;
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.period-box {
		padding: clamp(0.45rem, 1.8cqb, 0.85rem) clamp(0.7rem, 2.6cqi, 1.25rem);
		background: #fff;
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		box-shadow: 3px 3px 0 var(--ink);
		text-align: center;
	}
	.period-text {
		font-size: clamp(1.15rem, 4.2cqi, 1.75rem);
		font-weight: 700;
		line-height: 1.25;
	}
	.split-eq {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(0.98rem, 3.6cqi, 1.45rem);
		font-weight: 700;
		line-height: 1.35;
		text-align: center;
		overflow-wrap: break-word;
	}
	.gap {
		display: inline-block;
		padding: 0 0.3rem;
		border-bottom: 3px dashed var(--ink);
		min-width: 1.5em;
	}
	.compare-row {
		display: flex;
		flex-wrap: nowrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.35rem, 1.8cqi, 0.9rem);
	}
	.cmp-num {
		font-family: var(--digits);
		font-size: clamp(1.08rem, 4.2cqi, 1.95rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.cmp-box {
		display: inline-grid;
		place-items: center;
		min-width: 1.9rem;
		height: 1.9rem;
		font-family: var(--digits);
		font-size: clamp(1.1rem, 3.8cqi, 1.65rem);
		font-weight: 700;
		background: #fff;
		border: 2.5px dashed var(--ink);
		border-radius: 8px;
	}
	.order-dir {
		margin: 0;
		padding: 0.25rem 0.85rem;
		font-size: clamp(1rem, 3.5cqi, 1.35rem);
		font-weight: 700;
		background: #fff;
		border: 2.5px solid var(--ink);
		border-radius: 999px;
	}
	.hint-line {
		margin: 0;
		font-size: clamp(0.85rem, 2.8cqi, 1.05rem);
		color: var(--pencil);
		text-align: center;
	}
	.reveal-line {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		font-weight: 700;
		color: var(--good);
		text-align: center;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.35rem 0.85rem;
		}
		.picture {
			gap: 0.22rem;
		}
		.big-num {
			font-size: 1.45rem;
		}
		.word-prompt {
			font-size: 1.02rem;
			padding: 0.3rem 0.55rem;
		}
		.period-box {
			padding: 0.3rem 0.55rem;
		}
		.period-text {
			font-size: 1.05rem;
		}
		.split-eq {
			font-size: 0.98rem;
		}
		.cmp-num {
			font-size: 1.15rem;
		}
		.hint-line {
			font-size: 0.82rem;
		}
	}
</style>
