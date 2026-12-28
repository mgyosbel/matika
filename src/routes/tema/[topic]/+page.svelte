<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { unitsOf } from '$lib/curriculum/catalogue';
	import { STATUS_ICON, STATUS_LABEL } from '$lib/curriculum/labels';
	import { learnerMap, unitPath } from '$lib/curriculum/map';
	import { currentLearnerId, progressStore } from '$lib/progress/device';
	import BackButton from '$lib/theme/BackButton.svelte';

	let { data } = $props();

	async function load() {
		const learnerId = currentLearnerId();
		if (!learnerId) return void (await goto(`${base}/`, { replaceState: true }));
		return learnerMap(progressStore(), learnerId, Date.now());
	}
	const ready = load();
</script>

<BackButton href="/" label="Mapa" />
<main>
	<h1>{data.topic.name}</h1>
	{#await ready then map}
		{#if map}
			<div class="path">
				{#each unitsOf(data.topic.slug).map((u) => ({ u, s: map.statuses[u.id] })) as { u, s } (u.id)}
					{#if s === 'coming-soon'}
						<span class="unit btn soon">{u.name} <small>Próximamente</small></span>
					{:else}
						<a class={['unit btn', s === 'locked' ? 'locked' : 'primary']} href="{base}{unitPath(u.id)}">
							{u.name}
							{#if STATUS_ICON[s]}<span aria-label={STATUS_LABEL[s]}>{STATUS_ICON[s]}</span>{/if}
						</a>
					{/if}
				{/each}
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
	.unit {
		display: block;
		width: 340px;
		text-decoration: none;
		font-size: 1.3rem;
		padding: 0.8rem;
	}
	.locked,
	.soon {
		opacity: 0.5;
	}
	small {
		display: block;
		font-size: 0.8rem;
	}
</style>
