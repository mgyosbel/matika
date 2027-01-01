<script lang="ts" generics="P, D, W, A extends Answer">
	import { base } from '$app/paths';
	import { feedbackFor, REFUERZO_AFTER_WORKED } from './feedback';
	import { lessonStepAt } from './refuerzo';
	import type { Activity, Answer, AttemptResult, Feedback, Lesson, Step } from './types';
	import type { ActivityView } from './view';
	import { speak } from '$lib/theme/narration';
	import { chime } from '$lib/theme/sound';
	import Fit from '$lib/theme/Fit.svelte';
	import TopBar from '$lib/theme/TopBar.svelte';

	let {
		activity,
		view,
		lesson,
		exit,
		start = 0,
		oncomplete,
		onstep = () => {},
		onattempt = () => {}
	}: {
		activity: Activity<P, D, W, A>;
		view: ActivityView<P, D, W, A>;
		lesson: Lesson<P, D>;
		/** Where the back button and end screen return to (the Lesson's Unit), without base. */
		exit: string;
		/** Step index (in lesson.steps) to resume at. */
		start?: number;
		oncomplete: () => void;
		/** Called on entering a Step, with its index in lesson.steps. */
		onstep?: (step: number) => void;
		onattempt?: (attempt: AttemptResult) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let steps: Step<P, D>[] = $state([...lesson.steps]);
	// svelte-ignore state_referenced_locally
	let index = $state(Math.min(Math.max(start, 0), lesson.steps.length - 1));
	/** Positions of Refuerzo Steps inserted into `steps`, so progress maps back to lesson.steps. */
	let inserted: number[] = [];
	let lessonStep = $derived(lessonStepAt(index, inserted));
	let attempt = $state(0);
	let feedback = $state<Feedback | null>(null);
	let answer = $state<A | null>(null);
	// svelte-ignore state_referenced_locally
	let work = $state<W>(activity.initialWork());
	let exploreDone = $state(false);
	let workedCount = $state(0);
	let done = $state(false);

	let step = $derived(steps[index]);
	let guide = $derived.by(() => {
		if (step.kind !== 'practice' || feedback) return null;
		return activity.guide?.(step.problem, { support: step.support, work }) ?? null;
	});
	let canContinue = $derived(
		step.kind === 'explore'
			? step.widget === undefined || !activity.demoNeedsDone?.(step.widget) || exploreDone
			: feedback?.kind === 'correct' || feedback?.kind === 'worked'
	);

	$effect(() => speak(steps[index].text));
	$effect(() => onstep(lessonStep));

	function check() {
		if (step.kind !== 'practice' || answer === null) return;
		const next = feedbackFor(activity, step.problem, { answer, attempt: attempt + 1, support: step.support, work });
		feedback = next;
		if (next.kind === 'prompt') return speak(next.text);
		attempt++;
		onattempt({
			step: lessonStep,
			answer,
			correct: next.kind === 'correct',
			mistake: next.kind === 'hint' ? next.mistake : null
		});
		if (next.kind === 'correct') chime();
		else speak(next.text);
		if (next.kind !== 'worked') return;
		const refuerzo = activity.refuerzo?.(step.problem);
		if (refuerzo && ++workedCount >= REFUERZO_AFTER_WORKED) {
			workedCount = 0;
			inserted.push(index + 1);
			steps.splice(index + 1, 0, refuerzo);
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
		work = activity.initialWork();
		exploreDone = false;
	}
</script>

<div class="runner">
	<TopBar href={exit} label="Lecciones" progress={(index + (done ? 1 : 0)) / steps.length} />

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

		<Fit>
			{#key index}
				{#if step.kind === 'explore'}
					{#if step.widget !== undefined}
						<view.Demo widget={step.widget} ondone={() => (exploreDone = true)} />
					{/if}
				{:else}
					<view.Practice
						problem={step.problem}
						support={step.support}
						bind:answer
						bind:work
						reveal={feedback?.kind === 'worked'}
						locked={feedback?.kind === 'correct' || feedback?.kind === 'worked'}
					/>
				{/if}
			{/key}
		</Fit>

		<div class="footer">
			{#if guide}
				<p class="bubble guide"><span class="mascot">✏️</span> {guide}</p>
			{/if}
			{#if feedback}
				<p class="bubble" class:good={feedback.kind === 'correct'} class:guide={feedback.kind === 'prompt'}>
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
		padding: 1rem clamp(0.75rem, 3vw, 1.5rem);
		/* One screen: the Step's question, Widget and button never need scrolling (AGENTS.md, Layout). */
		height: 100vh;
		height: 100dvh;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.prompt {
		font-size: clamp(1.1rem, 5cqi, 1.3rem);
		margin: 0.5rem 0;
		line-height: 1.4;
	}
	.speak {
		background: none;
		border: none;
		font-size: 1.1rem;
		min-width: 44px;
		min-height: 44px;
		vertical-align: middle;
	}
	.footer {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 1rem 1.5rem;
		min-height: 4.5rem;
	}
	.bubble {
		flex: 1 1 14rem;
		margin: 0;
		padding: 0.6rem 1rem;
		background: var(--warn-soft);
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
	/* Short landscape phones: tighter spacing so a Step's question and controls fit without scrolling. */
	@media (max-height: 500px) {
		.runner {
			padding-block: 0.4rem;
			gap: 0.4rem;
		}
		.prompt {
			margin: 0;
			line-height: 1.25;
		}
		.footer {
			min-height: 0;
		}
	}
	/* Phones held upright: less space around the Widget. */
	@media (orientation: portrait) and (max-width: 600px) {
		.runner {
			padding-block: 0.6rem;
			gap: 0.6rem;
		}
		.prompt {
			margin: 0;
			line-height: 1.3;
		}
		.footer {
			min-height: 0;
			gap: 0.6rem;
		}
		.bubble {
			padding: 0.4rem 0.7rem;
			font-size: 0.95rem;
			line-height: 1.3;
		}
		.mascot {
			font-size: 1.1rem;
		}
	}
	/* Landscape: the feedback and button sit in a column beside the Widget, which gets their height. */
	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		.runner {
			display: grid;
			grid-template: 'top top' auto 'prompt prompt' auto 'stage footer' minmax(0, 1fr) / minmax(0, 1fr) 8rem;
			gap: 0.75rem 1rem;
		}
		.runner > :global(.top-bar) {
			grid-area: top;
		}
		.prompt {
			grid-area: prompt;
			margin: 0;
		}
		.runner > :global(.fit) {
			grid-area: stage;
		}
		.footer {
			grid-area: footer;
			min-height: 0;
			flex-direction: column;
			flex-wrap: nowrap;
			justify-content: flex-end;
			align-items: stretch;
			gap: 0.6rem;
		}
		.bubble {
			flex: none;
		}
		.end {
			grid-column: 1 / -1;
		}
	}
	/* Short landscape phones: the top bar, question, feedback and button share a column beside the
	   Widget, which gets the full height. */
	@media (max-height: 500px) and (orientation: landscape) {
		.runner {
			display: grid;
			grid-template: 'stage top' auto 'stage prompt' minmax(0, 1fr) 'stage footer' auto / minmax(0, 1fr) 9rem;
			column-gap: 1rem;
		}
		.runner > :global(.top-bar) {
			grid-area: top;
			flex-wrap: wrap;
			gap: 0.4rem;
		}
		.runner > :global(.top-bar .progress) {
			flex-basis: 100%;
		}
		.prompt {
			grid-area: prompt;
			/* A long explanation wraps and scrolls in its column rather than clipping or pushing the button off screen. */
			min-width: 0;
			min-height: 0;
			overflow-y: auto;
			overflow-wrap: break-word;
			font-size: 0.95rem;
		}
		.runner > :global(.fit) {
			grid-area: stage;
		}
		.footer {
			grid-area: footer;
			flex-direction: column;
			flex-wrap: nowrap;
			justify-content: flex-end;
			align-items: stretch;
			gap: 0.4rem;
		}
		.bubble {
			flex: none;
			min-width: 0;
			overflow-wrap: break-word;
			padding: 0.4rem 0.6rem;
			font-size: 0.9rem;
		}
		.end {
			grid-column: 1 / -1;
		}
	}
	@keyframes pop {
		from {
			transform: scale(0) rotate(-30deg);
		}
	}
</style>
