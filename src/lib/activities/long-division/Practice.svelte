<script lang="ts">
	import Keypad from '$lib/widgets/Keypad.svelte';
	import { encodeLongDivAnswer, solveGalera, type LongDivProblem } from '$lib/math/long-division';
	import type { Support } from '$lib/engine/types';
	import GaleraBoard from './GaleraBoard.svelte';

	let {
		problem,
		support = 'guided',
		answer = $bindable<string | null>(null)
	}: {
		problem: LongDivProblem;
		support?: Support;
		answer?: string | null;
	} = $props();

	const plan = $derived(solveGalera(problem.dividend, problem.divisor));
	const askExactOnly = $derived(Boolean(problem.askExactOnly));
	const showGalera = $derived(support !== 'paper');
	const showArc = $derived(support === 'guided');

	let field: 'q' | 'r' = $state('q');
	let qText = $state('');
	let rText = $state('');
	let revealedSteps = $state(0);

	function syncAnswer() {
		if (qText === '') {
			answer = null;
			return;
		}
		const q = Number(qText);
		const r = askExactOnly ? 0 : rText === '' ? 0 : Number(rText);
		if (!Number.isInteger(q) || (!askExactOnly && rText === '')) {
			answer = null;
			return;
		}
		answer = encodeLongDivAnswer(q, r);
	}

	function pressDigit(d: number) {
		if (field === 'q') {
			if (qText.length < 4) qText += String(d);
			if (showGalera && revealedSteps < plan.steps.length) {
				const target = String(plan.quotient).slice(0, revealedSteps + 1);
				if (qText === target) {
					revealedSteps += 1;
				}
			}
		} else {
			if (rText.length < 2) rText += String(d);
		}
		syncAnswer();
	}

	function pressBackspace() {
		if (field === 'q') {
			qText = qText.slice(0, -1);
			if (showGalera) {
				revealedSteps = Math.min(revealedSteps, qText.length);
			}
		} else {
			rText = rText.slice(0, -1);
		}
		syncAnswer();
	}

	function handleKey(k: string) {
		if (k === '⌫') {
			pressBackspace();
			return;
		}
		pressDigit(Number(k));
	}

	$effect(() => {
		// Reset when problem changes
		problem.dividend;
		problem.divisor;
		qText = '';
		rText = '';
		field = 'q';
		revealedSteps = 0;
		answer = null;
	});
</script>

<div class="practice long-div">
	{#if showGalera}
		<div class="board">
			<GaleraBoard
				dividend={problem.dividend}
				divisor={problem.divisor}
				{showArc}
				reveal={false}
				{revealedSteps}
			/>
		</div>
	{:else}
		<div class="notebook-expr">
			<span class="expr">{problem.dividend} : {problem.divisor}</span>
			{#if askExactOnly}
				<span class="note">División exacta</span>
			{/if}
		</div>
	{/if}

	<div class="controls">
		<div class="fields">
			<button
				type="button"
				class={['field-btn', field === 'q' && 'active']}
				aria-pressed={field === 'q'}
				onclick={() => (field = 'q')}
			>
				<span class="label">Cociente</span>
				<span class="value">{qText || '—'}</span>
			</button>

			{#if !askExactOnly}
				<button
					type="button"
					class={['field-btn', field === 'r' && 'active']}
					aria-pressed={field === 'r'}
					onclick={() => (field = 'r')}
				>
					<span class="label">Resto</span>
					<span class="value">{rText || '—'}</span>
				</button>
			{/if}
		</div>

		<Keypad onkey={handleKey} />
	</div>
</div>

<style>
	.long-div {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		gap: 16px;
		width: 100%;
		max-width: 100%;
	}

	.board,
	.notebook-expr {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-width: 0;
	}

	.expr {
		font-size: clamp(1.4rem, 5cqi, 2.2rem);
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		color: var(--ink, #233040);
	}

	.note {
		font-size: 0.9rem;
		color: var(--muted, #546170);
	}

	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}

	.fields {
		display: flex;
		gap: 8px;
	}

	.field-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-width: 96px;
		min-height: 48px;
		padding: 4px 12px;
		border: 2px solid var(--line, #cbd5e1);
		border-radius: 10px;
		background: var(--card, #fff);
		color: var(--ink, #233040);
		cursor: pointer;
		font-variant-numeric: tabular-nums;
	}

	.field-btn.active {
		border-color: var(--primary, #2b6cb0);
		box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary, #2b6cb0) 25%, transparent);
	}

	.label {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--muted, #546170);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.value {
		font-size: 1.25rem;
		font-weight: 800;
	}

	@media (orientation: portrait) and (max-width: 600px) {
		.long-div {
			flex-direction: column;
			gap: 8px;
		}
	}
</style>
