<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, DIR_LABEL, DIR_TOWARDS, expand, loopText, simulate, type Instr, type InstructionsProblem } from '$lib/math/instructions';
	import { promptText } from './activity';
	import GridBoard from './GridBoard.svelte';
	import ProgramStrip from './ProgramStrip.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: InstructionsProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** For Check-in (Reto) screens, which display the problem-specific prompt right here. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const rightIdx = $derived(answerOf(p));

	const flatProgram = $derived<Instr[]>(
		p.type === 'trace'
			? p.moves.map((dir) => ({ kind: 'step', dir }))
			: p.type === 'loop-trace'
				? p.program
				: p.type === 'compress-loop'
					? p.expanded.map((dir) => ({ kind: 'step', dir }))
					: p.type === 'find-bug'
						? p.moves.map((dir) => ({ kind: 'step', dir }))
						: []
	);

	const revealData = $derived.by(() => {
		if (!reveal) return { trail: [], target: null, crashAt: null };
		if (p.type === 'trace') {
			const sim = simulate(p.start, p.moves, p.obstacles);
			return { trail: sim.path, target: sim.end, crashAt: null };
		}
		if (p.type === 'loop-trace') {
			const sim = simulate(p.start, expand(p.program), p.obstacles);
			return { trail: sim.path, target: sim.end, crashAt: null };
		}
		if (p.type === 'choose-sequence') {
			const sim = simulate(p.start, p.options[rightIdx].moves, p.obstacles);
			return { trail: sim.path, target: p.goal, crashAt: null };
		}
		if (p.type === 'compress-loop') {
			const sim = simulate(p.start, p.expanded, p.obstacles);
			return { trail: sim.path, target: sim.end, crashAt: null };
		}
		// find-bug: show fixed route to goal
		const fixed = p.moves.map((d, i) => (i === p.bugIndex ? p.fixDir : d));
		const sim = simulate(p.start, fixed, p.obstacles);
		return { trail: sim.path, target: p.goal, crashAt: null };
	});

	const choiceState = (i: number) => {
		const picked = answer === i;
		const isRight = reveal && i === rightIdx;
		const isWrongPicked = reveal && picked && i !== rightIdx;
		return { picked, isRight, isWrongPicked };
	};
</script>

<div class={['practice', p.type, { compact, guided: support === 'guided' }]}>
	<div class="picture">
		{#if p.type === 'compress-loop'}
			<div class="expanded-card">
				<span class="card-label">Secuencia de flechas</span>
				<ProgramStrip program={flatProgram} />
			</div>
			{#if support === 'guided'}
				<GridBoard start={p.start} obstacles={p.obstacles} trail={revealData.trail} revealTarget={revealData.target} />
			{/if}
		{:else}
			<GridBoard
				start={p.start}
				goal={p.type === 'choose-sequence' || p.type === 'find-bug' ? p.goal : null}
				obstacles={p.obstacles}
				trail={revealData.trail}
				crashAt={revealData.crashAt}
				tap={p.type === 'trace' || p.type === 'loop-trace'}
				bind:answer
				{locked}
				revealTarget={p.type === 'trace' || p.type === 'loop-trace' ? revealData.target : null}
			/>
		{/if}
	</div>

	<div class="controls">
		{#if compact}<p class="ask">{promptText(p)}</p>{/if}
		{#if note}<p class="note">{note}</p>{/if}

		{#if p.type === 'trace' || p.type === 'loop-trace'}
			<div class="panel">
				<ProgramStrip program={flatProgram} />
			</div>
			<p class="hint-line" aria-live="polite">
				{#if reveal}
					La casilla final queda marcada.
				{:else if answer !== null}
					Casilla elegida. Pulsa Comprobar.
				{:else}
					Toca la casilla donde acaba el robot.
				{/if}
			</p>
		{:else if p.type === 'choose-sequence'}
			<div class="choices" role="radiogroup" aria-label="Caminos posibles">
				{#each p.options as opt, i (i)}
					<button
						type="button"
						class={[
							'btn',
							'choice',
							{
								picked: choiceState(i).picked && !reveal,
								right: choiceState(i).isRight,
								wrong: choiceState(i).isWrongPicked
							}
						]}
						role="radio"
						aria-checked={choiceState(i).picked}
						aria-label={`Opción ${i + 1}: ${opt.moves.map((d) => DIR_LABEL[d]).join(', ')}`}
						disabled={locked}
						onclick={() => (answer = i)}
					>
						<span class="opt-num" aria-hidden="true">{i + 1}</span>
						<ProgramStrip program={opt.moves.map((dir) => ({ kind: 'step', dir }))} compact />
						{#if choiceState(i).isRight}
							<span class="badge ok" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if choiceState(i).picked && !reveal}
							<span class="badge sel" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if choiceState(i).isWrongPicked}
							<span class="badge no" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if p.type === 'compress-loop'}
			<div class="choices" role="radiogroup" aria-label="Bucles posibles">
				{#each p.options as opt, i (i)}
					<button
						type="button"
						class={[
							'btn',
							'choice',
							{
								picked: choiceState(i).picked && !reveal,
								right: choiceState(i).isRight,
								wrong: choiceState(i).isWrongPicked
							}
						]}
						role="radio"
						aria-checked={choiceState(i).picked}
						aria-label={`Opción ${i + 1}: ${loopText(opt.loop)}`}
						disabled={locked}
						onclick={() => (answer = i)}
					>
						<ProgramStrip program={[opt.loop]} compact />
						{#if choiceState(i).isRight}
							<span class="badge ok" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if choiceState(i).picked && !reveal}
							<span class="badge sel" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if choiceState(i).isWrongPicked}
							<span class="badge no" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else}
			<div class="panel">
				<ProgramStrip program={flatProgram} pickable bind:answer {locked} revealBug={reveal ? p.bugIndex : null} revealFix={reveal ? p.fixDir : null} />
			</div>
			<p class="hint-line" aria-live="polite">
				{#if reveal}
					Paso {p.bugIndex + 1}: debe ir {DIR_TOWARDS[p.fixDir]}.
				{:else if answer !== null}
					Has marcado el paso {answer + 1}.
				{:else}
					Toca la flecha que falla.
				{/if}
			</p>
		{/if}
	</div>
</div>

<style>
	.practice {
		--cell: clamp(44px, min(10cqi, 17cqb), 64px);
		width: 100%;
		display: grid;
		grid-template-columns: auto minmax(12rem, 1fr);
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.25rem;
	}
	.practice.compress-loop:not(.guided) {
		grid-template-columns: minmax(12rem, 1fr) minmax(13rem, 1.15fr);
	}
	.practice.compress-loop.guided {
		--cell: clamp(44px, min(8cqi, 12.5cqb), 54px);
	}
	@container (max-width: 560px) {
		.practice,
		.practice.compress-loop:not(.guided) {
			grid-template-columns: 1fr;
			justify-items: center;
			--cell: clamp(44px, min(15.5cqi, calc((100cqb - 8.5rem) / 5)), 60px);
		}
		.practice.choose-sequence {
			--cell: clamp(44px, min(15cqi, calc((100cqb - 12.5rem) / 5)), 56px);
		}
		.practice.compress-loop.guided {
			--cell: clamp(44px, min(13cqi, calc((100cqb - 18rem) / 5)), 52px);
		}
		.practice.compact {
			--cell: clamp(44px, min(15cqi, calc((100cqb - 11rem) / 5)), 56px);
		}
		.practice.compact.choose-sequence {
			--cell: clamp(44px, min(14.5cqi, calc((100cqb - 14.5rem) / 5)), 54px);
		}
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		min-width: 0;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.55rem;
		width: 100%;
		min-width: 0;
	}
	.expanded-card,
	.panel {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		padding: 0.6rem 0.75rem;
		border: 2px solid var(--ink);
		border-radius: 0.9rem;
		background: #fffdf5;
		max-width: 100%;
	}
	.card-label {
		font-size: clamp(0.85rem, 3cqi, 1rem);
		font-weight: 700;
		color: var(--pencil);
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 3.8cqi, 1.25rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.2;
	}
	.note,
	.hint-line {
		margin: 0;
		font-size: clamp(0.92rem, 3.2cqi, 1.05rem);
		color: var(--pencil);
		text-align: center;
	}
	.choices {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		width: min(100%, 22rem);
	}
	.choice {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		min-height: 48px;
		width: 100%;
		padding: 0.35rem 0.7rem;
		background: #fff;
	}
	.opt-num {
		font-family: var(--digits);
		font-weight: 800;
		font-size: 1rem;
		min-width: 1.3rem;
		text-align: center;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		background: #d9f3e0;
		outline: 3px solid var(--good);
		outline-offset: 2px;
	}
	.wrong {
		background: #fbe1e1;
		border-style: dashed;
		outline: 3px dashed var(--ink);
		outline-offset: 2px;
	}
	.badge {
		position: absolute;
		top: -0.5rem;
		right: -0.5rem;
		display: grid;
		place-items: center;
		width: 1.3rem;
		height: 1.3rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-size: 0.85rem;
		font-weight: 700;
		line-height: 1;
	}
	.badge.sel {
		border-color: var(--ink);
		color: var(--ink);
	}
	.badge.ok {
		border-color: var(--good);
		color: var(--good);
	}
	.badge.no {
		border-style: dashed;
		color: var(--ink);
	}
	@media (max-height: 500px) {
		.practice {
			--cell: clamp(44px, calc((100cqb - 1rem) / 5), 54px);
			gap: 0.4rem 0.9rem;
		}
		.practice.compress-loop.guided {
			--cell: clamp(44px, calc((100cqb - 5.2rem) / 5), 48px);
		}
		.controls {
			gap: 0.35rem;
		}
		.panel,
		.expanded-card {
			padding: 0.4rem 0.45rem;
		}
		.choices {
			gap: 0.35rem;
		}
		.choice {
			min-height: 44px;
			padding: 0.25rem 0.5rem;
		}
		.ask {
			font-size: 0.95rem;
		}
		.hint-line,
		.note {
			font-size: 0.88rem;
		}
	}
</style>
