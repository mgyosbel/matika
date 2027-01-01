<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		formatDecimalMulDivExpression,
		formatDecimalMulDivWithUnit,
		scaleFactorForDivisor,
		shiftPlacesForPower10,
		type DecimalMulDivAnswer,
		type DecimalMulDivProblem
	} from '$lib/math/decimal-mul-div';
	import { formatDecimal } from '$lib/math/decimals';
	import { questionOf, verdictOf } from './activity';

	let {
		problem,
		support = 'independent',
		reveal = false,
		locked = false,
		showAsk = true,
		answer = $bindable(null)
	}: {
		problem: DecimalMulDivProblem;
		support?: Support;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
		answer?: DecimalMulDivAnswer | null;
	} = $props();

	const showHintCard = $derived(Boolean(problem.showHelper) || support === 'guided');
	const places = $derived(problem.kind === 'power10' ? shiftPlacesForPower10(problem.b100) : 0);
	const factor = $derived(problem.kind === 'div-dec' ? scaleFactorForDivisor(problem.b100) : 1);

	const options = $derived(
		problem.choices.map((val, i) => ({
			label: formatDecimalMulDivWithUnit(val, problem.unit, problem.unit === '€'),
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
			<div class="expr-card">
				<div class="expr">{formatDecimalMulDivExpression(problem)} = ?</div>
				{#if showHintCard}
					{#if problem.kind === 'power10'}
						<p class="helper">
							{problem.op === '×' ? '→' : '←'}
							{places === 1 ? '1 lugar' : `${places} lugares`} a la {problem.op === '×' ? 'derecha' : 'izquierda'}
						</p>
					{:else if problem.kind === 'div-dec'}
						<p class="helper">
							× {factor}: {formatDecimal(problem.a100 * factor)} : {formatDecimal(problem.b100 * factor)}
						</p>
					{/if}
				{/if}
			</div>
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
	.expr-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		padding: 0.85rem 1.4rem;
		background: var(--paper, #fff);
		border: 2.5px solid var(--ink);
		border-radius: 14px;
	}
	.expr {
		font-family: var(--digits);
		font-size: clamp(1.3rem, 4cqi, 1.85rem);
		font-weight: 800;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.helper {
		margin: 0;
		font-size: clamp(0.85rem, 2.2cqi, 1rem);
		font-weight: 700;
		color: var(--accent, #2563eb);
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
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem;
		}
		.stage-row {
			gap: 0.6rem 1rem;
		}
		.expr-card {
			padding: 0.5rem 1rem;
		}
		.expr {
			font-size: 1.3rem;
		}
	}
</style>
