<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		formatDecimalExpression,
		formatDecimalWithUnit,
		needsPaddingZero,
		resultOfDecimalAddSub,
		toColumnDigits,
		type DecimalAddSubAnswer,
		type DecimalAddSubProblem
	} from '$lib/math/decimal-add-sub';
	import { questionOf, verdictOf } from './activity';

	let {
		problem,
		support = 'independent',
		reveal = false,
		locked = false,
		showAsk = true,
		answer = $bindable(null)
	}: {
		problem: DecimalAddSubProblem;
		support?: Support;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
		answer?: DecimalAddSubAnswer | null;
	} = $props();

	const hasHundredths = $derived(
		problem.a100 % 10 !== 0 || problem.b100 % 10 !== 0 || resultOfDecimalAddSub(problem) % 10 !== 0
	);
	const showColumn = $derived(Boolean(problem.showGrid) || support === 'guided');
	const a = $derived(toColumnDigits(problem.a100, hasHundredths));
	const b = $derived(toColumnDigits(problem.b100, hasHundredths));
	const padA = $derived(needsPaddingZero(problem.a100, problem.b100) && problem.a100 % 10 === 0);
	const padB = $derived(needsPaddingZero(problem.a100, problem.b100) && problem.b100 % 10 === 0);

	const options = $derived(
		problem.choices.map((val, i) => ({
			label: formatDecimalWithUnit(val, problem.unit, hasHundredths),
			value: i
		}))
	);

	function pick(idx: number) {
		if (locked || reveal) return;
		answer = idx;
	}
</script>

<div class="practice">
	{#if showAsk}
		<p class="ask">{questionOf(problem)}</p>
	{/if}

	<div class="stage-row">
		<div class="visual">
			{#if showColumn}
				<div class={['col-grid', hasHundredths && 'has-h']} aria-label="Cálculo en columna">
					<div class="hdr"></div>
					<div class="hdr">U</div>
					<div class="hdr">,</div>
					<div class="hdr">d</div>
					{#if hasHundredths}
						<div class="hdr">c</div>
					{/if}

					<div class="op-cell"></div>
					<div class="digit">{a.intPart}</div>
					<div class="comma">,</div>
					<div class="digit">{a.tenths}</div>
					{#if hasHundredths}
						<div class={['digit', padA && 'padded']}>{a.hundredths}</div>
					{/if}

					<div class="op-cell">{problem.op}</div>
					<div class="digit">{b.intPart}</div>
					<div class="comma">,</div>
					<div class="digit">{b.tenths}</div>
					{#if hasHundredths}
						<div class={['digit', padB && 'padded']}>{b.hundredths}</div>
					{/if}

					<div class="bar"></div>
					<div class="op-cell"></div>
					<div class="digit q">?</div>
					<div class="comma">,</div>
					<div class="digit q">?</div>
					{#if hasHundredths}
						<div class="digit q">?</div>
					{/if}
				</div>
			{:else}
				<div class="expr-card">{formatDecimalExpression(problem)} = ?</div>
			{/if}
		</div>

		<div class="choices" role="radiogroup" aria-label="Opciones de respuesta">
			{#each options as o (o.value)}
				{@const picked = answer === o.value}
				{@const isRight = reveal && o.value === problem.correct}
				{@const isWrongPicked = reveal && picked && o.value !== problem.correct}
				<button
					type="button"
					class={['btn', 'choice', picked && !reveal && 'picked', isRight && 'right', isWrongPicked && 'wrong']}
					role="radio"
					aria-checked={picked}
					disabled={locked || reveal}
					onclick={() => pick(o.value)}
				>
					<span>{o.label}</span>
					{#if isRight}
						<span class="mark" aria-hidden="true">&#x2713;&#xFE0E;</span>
					{:else if isWrongPicked}
						<span class="mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
					{/if}
				</button>
			{/each}
		</div>
	</div>

	{#if reveal}
		<p class="verdict">{verdictOf(problem)}</p>
	{/if}
</div>

<style>
	.practice {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 2.8cqi, 1.25rem);
		font-weight: 700;
		color: var(--ink);
		text-align: center;
	}
	.stage-row {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
	}
	.visual {
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		justify-content: center;
	}
	.choice {
		position: relative;
		font-family: var(--digits);
		font-size: clamp(1.15rem, 3.2cqi, 1.5rem);
		font-weight: 800;
		min-width: 4.5em;
		min-height: 44px;
		padding: 0.5rem 0.9rem;
		color: var(--ink);
	}
	.choice.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.choice.right {
		background: #dcfce7;
		border-color: var(--ok, #15803d);
		outline: 3px solid var(--ok, #15803d);
		outline-offset: 2px;
	}
	.choice.wrong {
		background: #fee2e2;
		border-style: dashed;
		border-color: var(--bad, #b91c1c);
	}
	.mark {
		margin-left: 0.35rem;
		font-weight: 900;
	}
	.verdict {
		margin: 0;
		font-weight: 700;
		color: var(--ink);
		text-align: center;
	}
	.col-grid {
		display: grid;
		grid-template-columns: 1.8rem 2.3rem 0.85rem 2.3rem;
		align-items: center;
		justify-items: center;
		gap: 0.1rem 0.15rem;
		padding: 0.6rem 1.1rem;
		background: var(--paper, #fff);
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		font-variant-numeric: tabular-nums;
	}
	.col-grid.has-h {
		grid-template-columns: 1.8rem 2.3rem 0.85rem 2.3rem 2.3rem;
	}
	.hdr {
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--ink-muted, #555);
	}
	.op-cell {
		font-size: 1.4rem;
		font-weight: 700;
		color: var(--ink);
	}
	.digit {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--ink);
	}
	.digit.padded {
		color: var(--accent, #2563eb);
		text-decoration: underline dashed;
		text-underline-offset: 4px;
	}
	.comma {
		font-size: 1.5rem;
		font-weight: 800;
		color: var(--accent, #2563eb);
	}
	.digit.q {
		color: var(--ink-muted, #777);
	}
	.bar {
		grid-column: 1 / -1;
		width: 100%;
		height: 3px;
		background: var(--ink);
		border-radius: 2px;
		margin: 0.15rem 0;
	}
	.expr-card {
		padding: 0.85rem 1.4rem;
		background: var(--paper, #fff);
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		font-size: clamp(1.3rem, 4cqi, 1.8rem);
		font-weight: 800;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem;
		}
		.stage-row {
			gap: 0.6rem 1rem;
		}
		.col-grid {
			padding: 0.35rem 0.75rem;
		}
		.digit,
		.comma,
		.op-cell {
			font-size: 1.2rem;
		}
		.expr-card {
			padding: 0.5rem 1rem;
			font-size: 1.3rem;
		}
	}
</style>
