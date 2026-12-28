<script lang="ts">
	import { base } from '$app/paths';
	import { activityEntry } from '$lib/activities/registry';
	import { BUILT } from '$lib/content/built';
	import { unitPath } from '$lib/curriculum/map';
	import { DEFAULT_PASS_MARK, passes } from '$lib/progress/mastery';
	import { progressStore, requireLearner } from '$lib/progress/device';
	import TopBar from '$lib/theme/TopBar.svelte';
	import { speak } from '$lib/theme/narration';

	let { data } = $props();

	const store = progressStore();
	// svelte-ignore state_referenced_locally
	const { unitId } = data;
	const built = BUILT[unitId];
	const { activity, view } = activityEntry(built.activity.id);
	const CheckIn = view.CheckIn;
	const problems = built.checkIn!();

	let index = $state(0);
	let correct = $state(0);
	let answer = $state<number | null>(null);
	let result = $state<{ passed: boolean } | null>(null);

	const ready = (async () => {
		const learnerId = await requireLearner();
		if (!learnerId) return null;
		const learner = (await store.learners()).find((l) => l.id === learnerId);
		return { learnerId, passMark: learner?.passMark ?? DEFAULT_PASS_MARK };
	})();

	$effect(() => {
		if (!result) speak(activity.checkInText);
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
				<p class="count">{index + 1} de {problems.length}</p>
				<p>{activity.checkInText}</p>
				{#key index}
					<CheckIn problem={problems[index]} bind:answer />
				{/key}
				<button class="btn primary" disabled={answer === null} onclick={() => next(r)}>Siguiente</button>
			{/if}
		{/if}
	{/await}
</main>

<style>
	main {
		max-width: 1000px;
		margin: 0 auto;
		padding: 1rem clamp(0.75rem, 3vw, 1.5rem) 2rem;
		container-type: inline-size;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.count {
		opacity: 0.7;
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
