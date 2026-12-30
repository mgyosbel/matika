<script lang="ts">
	import { base } from '$app/paths';
	import { activityEntry } from '$lib/activities/registry';
	import { BUILT } from '$lib/content/built';
	import type { Answer } from '$lib/engine/types';
	import { unitPath } from '$lib/curriculum/map';
	import { DEFAULT_PASS_MARK, passes } from '$lib/progress/mastery';
	import { progressStore, requireLearner } from '$lib/progress/device';
	import Fit from '$lib/theme/Fit.svelte';
	import TopBar from '$lib/theme/TopBar.svelte';
	import { speak } from '$lib/theme/narration';

	let { data } = $props();

	const store = progressStore();
	// svelte-ignore state_referenced_locally
	const { unitId } = data;
	const built = BUILT[unitId];
	const { activity, view } = activityEntry(built.activity.id);
	const checkInText = built.checkInText ?? activity.checkInText;
	const CheckIn = view.CheckIn;
	const problems = built.checkIn!();

	let index = $state(0);
	let correct = $state(0);
	let answer = $state<Answer | null>(null);
	let result = $state<{ passed: boolean } | null>(null);

	const ready = (async () => {
		const learnerId = await requireLearner();
		if (!learnerId) return null;
		const learner = (await store.learners()).find((l) => l.id === learnerId);
		return { learnerId, passMark: learner?.passMark ?? DEFAULT_PASS_MARK };
	})();

	$effect(() => {
		if (!result) speak(checkInText);
	});

	async function next({ learnerId, passMark }: { learnerId: string; passMark: number }) {
		if (answer === null) return;
		if (activity.isCorrect(problems[index], answer)) correct++;
		answer = null;
		if (index < problems.length - 1) return void index++;
		const passed = passes(correct, problems.length, passMark);
		await store.recordCheckIn({ learnerId, unitId, at: Date.now(), correct, total: problems.length, passed });
		result = { passed };
		speak(passed ? '¡Lo dominas! Has ganado una pegatina.' : 'Casi. Repasa un poco y vuelve a intentarlo mañana.');
	}
</script>

<main>
	<TopBar href={unitPath(unitId)} label="Lecciones" progress={(index + (result ? 1 : 0)) / problems.length} />
	{#await ready then r}
		{#if r}
			<h1>Reto: {built.unit(0).title}</h1>
			{#if result}
				<div class="result">
					{#if result.passed}
						<div class="sticker" aria-label="pegatina">🏅</div>
						<p>¡Lo dominas! Has acertado {correct} de {problems.length}.</p>
					{:else}
						<p>Has acertado {correct} de {problems.length}. Casi. Repasa un poco y vuelve a intentarlo mañana.</p>
					{/if}
					<a class="btn primary" href="{base}{unitPath(unitId)}">Volver a las lecciones</a>
				</div>
			{:else}
				<p class="question"><span class="count">{index + 1} de {problems.length}</span> {checkInText}</p>
				<Fit>
					{#key index}
						<CheckIn problem={problems[index]} bind:answer />
					{/key}
				</Fit>
				<button class="btn primary next" disabled={answer === null} onclick={() => next(r)}>Siguiente</button>
			{/if}
		{/if}
	{/await}
</main>

<style>
	main {
		max-width: 1000px;
		margin: 0 auto;
		padding: 1rem clamp(0.75rem, 3vw, 1.5rem);
		/* One screen: the problem and Siguiente never need scrolling (AGENTS.md, Layout). */
		height: 100vh;
		height: 100dvh;
		container-type: inline-size;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.count {
		opacity: 0.7;
		margin-right: 0.5rem;
	}
	/* Tight vertical spacing, so a problem and Siguiente fit on screen without scrolling. */
	h1 {
		font-size: clamp(1.4rem, 6cqi, 2rem);
		margin: 0;
	}
	main > p {
		margin: 0;
	}
	@media (max-height: 500px) {
		main {
			padding-block: 0.4rem;
			gap: 0.3rem;
		}
		h1 {
			font-size: 1.3rem;
		}
	}
	/* Landscape: Siguiente sits in a column beside the problem, as Comprobar does in a Lesson. */
	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		main {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 8rem;
			grid-template-rows: auto auto auto minmax(0, 1fr);
			gap: 0.6rem 1rem;
		}
		h1 {
			font-size: 1.6rem;
		}
		main > :global(*) {
			grid-column: 1 / -1;
		}
		main > :global(.fit) {
			grid-column: 1;
			align-self: stretch;
		}
		.next {
			grid-column: 2;
			align-self: end;
		}
	}
	/* Short landscape phones: the top bar, question and Siguiente share a column beside the problem,
	   which gets the full height; the title goes (the top bar already leads back to the Unit). */
	@media (max-height: 500px) and (orientation: landscape) {
		main {
			grid-template-columns: minmax(0, 1fr) 9rem;
			grid-template-rows: auto minmax(0, 1fr) auto;
			align-items: start;
		}
		main > :global(*) {
			grid-column: 2;
		}
		h1 {
			display: none;
		}
		main > :global(.top-bar) {
			flex-wrap: wrap;
			gap: 0.4rem;
		}
		main > :global(.top-bar .progress) {
			flex-basis: 100%;
		}
		main > :global(.fit) {
			grid-column: 1;
			grid-row: 1 / -1;
			height: 100%;
		}
		.question {
			min-width: 0;
			min-height: 0;
			max-height: 100%;
			overflow-y: auto;
			overflow-wrap: break-word;
			font-size: 0.95rem;
			line-height: 1.25;
		}
		.next {
			grid-column: 2;
		}
		.result {
			grid-column: 1 / -1;
		}
	}
	.result {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		font-size: 1.3rem;
	}
	.result a {
		text-decoration: none;
	}
	.sticker {
		font-size: 6rem;
	}
</style>
