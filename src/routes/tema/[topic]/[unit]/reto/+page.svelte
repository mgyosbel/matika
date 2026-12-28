<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { BUILT } from '$lib/content/built';
	import { unitPath } from '$lib/curriculum/map';
	import { DEFAULT_PASS_MARK, passes } from '$lib/progress/mastery';
	import { currentLearnerId, progressStore } from '$lib/progress/device';
	import BackButton from '$lib/theme/BackButton.svelte';
	import { speak } from '$lib/theme/narration';
	import PaperAnswer from '$lib/widgets/PaperAnswer.svelte';

	let { data } = $props();

	const learnerId = currentLearnerId();
	const store = progressStore();
	// svelte-ignore state_referenced_locally
	const { unitId } = data;
	const built = BUILT[unitId];
	const problems = built.checkIn!();

	let index = $state(0);
	let correct = $state(0);
	let answer = $state<number | null>(null);
	let result = $state<{ passed: boolean } | null>(null);

	const ready = (async () => {
		if (!learnerId) {
			await goto(`${base}/`, { replaceState: true });
			return null;
		}
		const learner = (await store.learners()).find((l) => l.id === learnerId);
		return { passMark: learner?.passMark ?? DEFAULT_PASS_MARK };
	})();

	$effect(() => {
		if (!result) speak('Resuelve la resta en tu cuaderno y escribe el resultado.');
	});

	async function next(passMark: number) {
		if (answer === null || !learnerId) return;
		const p = problems[index];
		if (answer === p.minuend - p.subtrahend) correct++;
		answer = null;
		if (index < problems.length - 1) return void index++;
		const passed = passes(correct, problems.length, passMark);
		await store.recordCheckIn({ learnerId, unitId, at: Date.now(), correct, total: problems.length, passed });
		result = { passed };
		speak(passed ? '¡Lo dominas! Has ganado una pegatina.' : 'Casi. Repasa un poco y vuelve a intentarlo mañana.');
	}
</script>

<main>
	<BackButton href={unitPath(unitId)} label="Lecciones" />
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
				<p>Resuelve la resta en tu cuaderno y escribe el resultado.</p>
				{#key index}
					<PaperAnswer problem={problems[index]} bind:answer />
				{/key}
				<button class="btn primary" disabled={answer === null} onclick={() => next(r.passMark)}>Siguiente</button>
			{/if}
		{/if}
	{/await}
</main>

<style>
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 2rem;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.count {
		opacity: 0.7;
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
