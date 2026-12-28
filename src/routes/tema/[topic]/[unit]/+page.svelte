<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { BUILT } from '$lib/content/built';
	import { unitInfo } from '$lib/curriculum/catalogue';
	import { STATUS_ICON, STATUS_LABEL } from '$lib/curriculum/labels';
	import { learnerMap, lessonPath, checkInPath, topicPath } from '$lib/curriculum/map';
	import { currentLearnerId, progressStore } from '$lib/progress/device';
	import type { UnitMastery } from '$lib/progress/mastery';
	import BackButton from '$lib/theme/BackButton.svelte';

	let { data } = $props();

	let built = $derived(BUILT[data.info.id]);
	let lessons = $derived(built.unit(0).lessons);

	async function load(unitId: string) {
		const learnerId = currentLearnerId();
		if (!learnerId) return void (await goto(`${base}/`, { replaceState: true }));
		const store = progressStore();
		const [map, completions] = await Promise.all([learnerMap(store, learnerId, Date.now()), store.completions(learnerId)]);
		const done = new Set(completions.filter((c) => c.unitId === unitId).map((c) => c.lessonId));
		return { done, status: map.statuses[unitId], mastery: map.mastery[unitId] as UnitMastery | undefined, statuses: map.statuses };
	}
	let ready = $derived(load(data.info.id));
</script>

<BackButton href={topicPath(data.topic.slug)} label={data.topic.name} />
<main>
	<h1>{data.info.name}</h1>
	{#await ready then r}
		{#if r}
			{#if STATUS_ICON[r.status]}<p>{STATUS_ICON[r.status]} {STATUS_LABEL[r.status]}</p>{/if}
			{#if r.status === 'locked'}
				<p class="needs">
					Primero:
					{data.info.prerequisites
						.filter((p) => r.statuses[p.unit] !== 'coming-soon')
						.map((p) => unitInfo(p.unit)?.name + (p.mastered ? ' (dominada)' : ''))
						.join(', ')}
				</p>
			{/if}
			<div class="path">
				{#each lessons as l, i (l.id)}
					<a class="lesson btn primary" href="{base}{lessonPath(data.info.id, l.id)}">
						Lección {i + 1}: {l.title}
						{#if r.done.has(l.id)}<span aria-label="completada">⭐</span>{/if}
					</a>
				{/each}
				{#if built.checkIn && r.mastery}
					{#if r.mastery.checkInReady}
						<a class="reto btn primary" href="{base}{checkInPath(data.info.id)}">¡Reto!</a>
					{:else if r.mastery.status !== 'mastered'}
						<a class="reto btn" href="{base}{checkInPath(data.info.id)}">Pruébalo</a>
					{/if}
				{/if}
			</div>
		{/if}
	{/await}
</main>

<style>
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 4rem 2rem 2rem;
		text-align: center;
	}
	.path {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.2rem;
		margin-top: 2rem;
	}
	.lesson {
		display: block;
		width: 340px;
		text-decoration: none;
		font-size: 1.2rem;
		padding: 0.8rem;
	}
	.reto {
		text-decoration: none;
	}
	.needs {
		opacity: 0.7;
	}
</style>
