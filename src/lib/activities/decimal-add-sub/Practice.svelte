<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import type { PracticeProps } from '$lib/engine/view';
	import {
		formatDecimalExpression,
		formatDecimalWithUnit,
		needsPaddingZero,
		resultOfDecimalAddSub,
		toColumnDigits,
		type DecimalAddSubAnswer,
		type DecimalAddSubProblem
	} from '$lib/math/decimal-add-sub';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { questionOf } from './activity';

	let {
		problem,
		answer,
		phase,
		support = 'independent',
		showAsk = true,
		onchange
	}: PracticeProps<DecimalAddSubProblem, null, DecimalAddSubAnswer> & {
		support?: Support;
		showAsk?: boolean;
	} = $props();

	const hasHundredths = $derived(problem.a100 % 10 !== 0 || problem.b100 % 10 !== 0 || resultOfDecimalAddSub(problem) % 10 !== 0);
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

	const revealed = $derived(phase === 'revealed');
	const correctIndex = $derived(revealed ? problem.correct : null);
	const pick = $derived(answer);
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

		<div class="controls">
			<MultipleChoice
				{options}
				value={pick}
				locked={revealed}
				correct={correctIndex}
				onselect={(val) => {
					if (!revealed) onchange(val);
				}}
			/>
		</div>
	</div>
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
	.controls {
		display: flex;
		justify-content: center;
		min-width: 12rem;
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
