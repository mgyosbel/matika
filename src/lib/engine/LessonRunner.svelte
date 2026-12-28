<script lang="ts">
	import { base } from '$app/paths';
	import { feedbackFor, guideFor, REFUERZO_AFTER_WORKED } from './feedback';
	import { lessonStepAt } from './refuerzo';
	import type { AttemptResult, Feedback, Lesson, Step } from './types';
	import { speak } from '$lib/theme/narration';
	import { chime } from '$lib/theme/sound';
	import BaseTenBlocks from '$lib/widgets/BaseTenBlocks.svelte';
	import ColumnSubtraction from '$lib/widgets/ColumnSubtraction.svelte';
	import PaperAnswer from '$lib/widgets/PaperAnswer.svelte';
	import { checkMarks, type RegroupingMarks } from '$lib/math/subtraction';

	let {
		lesson,
		exit,
		start = 0,
		oncomplete,
		onstep = () => {},
		onattempt = () => {}
	}: {
		lesson: Lesson;
		/** Where the end screen returns to (the Lesson's Unit), without base. */
		exit: string;
		/** Step index (in lesson.steps) to resume at. */
		start?: number;
		oncomplete: () => void;
		/** Called on entering a Step, with its index in lesson.steps. */
		onstep?: (step: number) => void;
		onattempt?: (attempt: AttemptResult) => void;
	} = $props();

	let steps: Step[] = $state([...lesson.steps]);
	// svelte-ignore state_referenced_locally
	let index = $state(Math.min(Math.max(start, 0), lesson.steps.length - 1));
	/** Positions of Refuerzo Steps inserted into `steps`, so progress maps back to lesson.steps. */
	let inserted: number[] = [];
	let lessonStep = $derived(lessonStepAt(index, inserted));
	let attempt = $state(0);
	let feedback = $state<Feedback | null>(null);
	let answer = $state<number | null>(null);
	let marks = $state<RegroupingMarks>({ crossed: [], reduced: {} });
	let exploreDone = $state(false);
	let workedCount = $state(0);
	let done = $state(false);

	let step = $derived(steps[index]);
	let guide = $derived.by(() => {
		if (step.kind !== 'practice' || step.support !== 'guided' || feedback) return null;
		return guideFor(step.problem, checkMarks(step.problem.minuend, step.problem.subtrahend, marks));
	});
	let canContinue = $derived(
		step.kind === 'explore'
			? step.widget.type !== 'blocks' || exploreDone
			: feedback?.kind === 'correct' || feedback?.kind === 'worked'
	);

	$effect(() => speak(steps[index].text));
	$effect(() => onstep(lessonStep));

	function check() {
		if (step.kind !== 'practice' || answer === null) return;
		const next = feedbackFor(step.problem, { answer, attempt: attempt + 1, support: step.support, marks });
		feedback = next;
		if (next.kind === 'marks') return speak(next.text);
		attempt++;
		onattempt({
			step: lessonStep,
			answer,
			correct: next.kind === 'correct',
			mistake: next.kind === 'hint' ? next.mistake : null
		});
		if (feedback.kind === 'correct') chime();
		else speak(feedback.text);
		if (feedback.kind === 'worked' && step.problem.minuend < 1000 && ++workedCount >= REFUERZO_AFTER_WORKED) {
			workedCount = 0;
			const { minuend, subtrahend } = step.problem;
			inserted.push(index + 1);
			steps.splice(index + 1, 0, {
				kind: 'explore',
				text: `Vamos a verlo con cubitos. Tenemos ${minuend} y quitamos ${subtrahend}.`,
				widget: { type: 'blocks', minuend, subtrahend }
			});
		}
	}

	function next() {
		if (index + 1 >= steps.length) {
			done = true;
			chime();
			oncomplete();
			return;
		}
		index++;
		attempt = 0;
		feedback = null;
		answer = null;
		marks = { crossed: [], reduced: {} };
		exploreDone = false;
	}
</script>

<div class="runner">
	<div class="progress"><span style:width="{((index + (done ? 1 : 0)) / steps.length) * 100}%"></span></div>

	{#if done}
		<div class="end">
			<div class="sticker">⭐</div>
			<h2>¡Lección completada!</h2>
			<a class="btn primary" href="{base}{exit}">Volver a las lecciones</a>
		</div>
	{:else}
		<p class="prompt">
			{step.text}
			<button class="speak" onclick={() => speak(step.text)} aria-label="escuchar">🔊</button>
		</p>

		<div class="stage">
			{#key index}
				{#if step.kind === 'explore'}
					{#if step.widget.type === 'blocks'}
						<BaseTenBlocks minuend={step.widget.minuend} subtrahend={step.widget.subtrahend} ondone={() => (exploreDone = true)} />
					{:else if step.widget.type === 'column-demo'}
						<ColumnSubtraction minuend={step.widget.minuend} subtrahend={step.widget.subtrahend} reveal locked />
					{/if}
				{:else if step.support === 'paper' && feedback?.kind !== 'worked'}
					<PaperAnswer problem={step.problem} bind:answer locked={feedback?.kind === 'correct'} />
				{:else}
					<ColumnSubtraction
						minuend={step.problem.minuend}
						subtrahend={step.problem.subtrahend}
						bind:answer
						bind:marks
						reveal={feedback?.kind === 'worked'}
						locked={feedback?.kind === 'correct' || feedback?.kind === 'worked'}
					/>
				{/if}
			{/key}
		</div>

		<div class="footer">
			{#if guide}
				<p class="bubble guide"><span class="mascot">✏️</span> {guide}</p>
			{/if}
			{#if feedback}
				<p class="bubble" class:good={feedback.kind === 'correct'} class:guide={feedback.kind === 'marks'}>
					<span class="mascot">✏️</span>
					{feedback.kind === 'correct' ? '¡Muy bien!' : feedback.text}
				</p>
			{/if}
			{#if step.kind === 'practice' && !canContinue}
				<button class="btn primary" disabled={answer === null} onclick={check}>Comprobar</button>
			{:else}
				<button class="btn primary" disabled={!canContinue} onclick={next}>Continuar</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.runner {
		max-width: 1000px;
		margin: 0 auto;
		padding: 1rem 1.5rem;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.progress {
		height: 14px;
		border: 2.5px solid var(--ink);
		border-radius: 10px;
		background: #fff;
		overflow: hidden;
	}
	.progress span {
		display: block;
		height: 100%;
		background: #ffe27a;
		transition: width 0.4s;
	}
	.prompt {
		font-size: 1.3rem;
		margin: 0.5rem 0;
		line-height: 1.4;
	}
	.speak {
		background: none;
		border: none;
		font-size: 1.1rem;
	}
	.stage {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.footer {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 1.5rem;
		min-height: 4.5rem;
	}
	.bubble {
		flex: 1;
		margin: 0;
		padding: 0.6rem 1rem;
		background: #fff6d6;
		border: 2px dashed var(--warn);
		border-radius: 14px;
		line-height: 1.35;
	}
	.bubble.good {
		background: #e3f6e9;
		border-color: var(--good);
	}
	.bubble.guide {
		background: #eaf1fc;
		border-color: var(--units);
	}
	.mascot {
		font-size: 1.4rem;
	}
	.end {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}
	.end a {
		text-decoration: none;
	}
	.sticker {
		font-size: 6rem;
		animation: pop 0.6s cubic-bezier(0.3, 1.8, 0.5, 1);
	}
	@keyframes pop {
		from {
			transform: scale(0) rotate(-30deg);
		}
	}
</style>
