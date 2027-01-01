<script lang="ts">
	import { base } from '$app/paths';
	import { TOPICS } from '$lib/curriculum/catalogue';
	import { nextRetoLabel, skillTree, lessonPath, checkInPath, topicPath, type SkillTree } from '$lib/curriculum/map';
	import { topicSummary } from '$lib/curriculum/status';
	import { learnerOf } from '$lib/progress/learner';
	import type { Learner } from '$lib/progress/progress';
	import { AVATARS } from '$lib/theme/avatars';
	import { currentLearnerId, progressStore, setCurrentLearner, setParentZoneOpen } from '$lib/progress/device';

	const store = progressStore();
	let learners = $state<Learner[]>([]);
	let current = $state<Learner | null>(null);
	let creating = $state(false);
	let name = $state('');
	let avatar = $state(AVATARS[0]);
	let map = $state<SkillTree | null>(null);
	let loaded = $state(false);

	async function load() {
		learners = await store.learners();
		const id = currentLearnerId() ?? (learners.length === 1 ? learners[0].id : null);
		await choose(learners.find((l) => l.id === id) ?? null);
		creating = learners.length === 0;
		loaded = true;
	}

	async function choose(l: Learner | null) {
		current = l;
		setCurrentLearner(l);
		if (!l) return;
		map = await skillTree(store, l.id, Date.now());
	}

	async function create() {
		const learner = learnerOf({ id: crypto.randomUUID(), name: name.trim(), avatar, createdAt: Date.now() });
		await store.addLearner(learner);
		learners = [...learners, learner];
		name = '';
		creating = false;
		await choose(learner);
	}

	setParentZoneOpen(false);
	load();
</script>

<main>
	<h1>Matika</h1>
	{#if !loaded}
		<p>…</p>
	{:else if creating}
		<h2>¿Cómo te llamas?</h2>
		<input class="name" bind:value={name} maxlength="20" placeholder="Tu nombre" aria-label="nombre" />
		<div class="avatars" role="radiogroup" aria-label="elige tu dibujo">
			{#each AVATARS as a (a)}
				<button class="avatar" class:chosen={a === avatar} role="radio" aria-checked={a === avatar} onclick={() => (avatar = a)}>
					{a}
				</button>
			{/each}
		</div>
		<div class="row">
			{#if learners.length > 0}
				<button class="btn" onclick={() => (creating = false)}>Volver</button>
			{/if}
			<button class="btn primary" disabled={!name.trim()} onclick={create}>¡Listo!</button>
		</div>
	{:else if !current}
		<h2>¿Quién juega?</h2>
		<div class="avatars">
			{#each learners as l (l.id)}
				<button class="learner btn" onclick={() => choose(l)}><span>{l.avatar}</span>{l.name}</button>
			{/each}
			<button class="learner btn" onclick={() => (creating = true)}><span>➕</span>Nuevo</button>
		</div>
	{:else}
		<button class="who btn" onclick={() => choose(null)} aria-label="cambiar de jugador">
			{current.avatar}
			{current.name}
		</button>
		{#if map?.next?.kind === 'check-in'}
			<a class="continue btn primary" href="{base}{checkInPath(map.next.unitId)}">▶ Seguir: ¡Reto!</a>
		{:else if map?.next}
			<a class="continue btn primary" href="{base}{lessonPath(map.next.unitId, map.next.lessonId)}">▶ Seguir</a>
		{:else if map?.nextCheckInAt}
			<p class="wait">{nextRetoLabel(map.nextCheckInAt, Date.now())}</p>
		{/if}
		{#if map}
			<h2>Temas</h2>
			<div class="path">
				{#each TOPICS.map((t) => ({ ...t, sum: topicSummary(t.slug, map!.statuses) })) as { slug, name, sum } (slug)}
					{#if sum.built > 0}
						<a class="unit btn primary" href="{base}{topicPath(slug)}">
							{name}
							<small>{sum.completed} de {sum.total} completadas{sum.mastered ? ` · ${sum.mastered} 🏅` : ''}</small>
						</a>
					{:else}
						<span class="unit btn locked">{name} <small>Próximamente</small></span>
					{/if}
				{/each}
			</div>
		{/if}
	{/if}

	{#if loaded}
		<footer><a class="small" href="{base}/mayores">Zona de mayores</a></footer>
	{/if}
</main>

<style>
	.wait {
		font-size: 1.3rem;
		text-align: center;
	}
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 2rem;
		text-align: center;
	}
	h1 {
		font-size: 3rem;
		margin: 0;
	}
	.path {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.6rem;
		margin-top: 2rem;
	}
	.unit {
		display: block;
		width: 340px;
		text-decoration: none;
		font-size: 1.3rem;
		padding: 0.8rem;
	}
	.continue {
		display: inline-block;
		margin-top: 1.5rem;
		font-size: 1.5rem;
		text-decoration: none;
	}
	.unit small {
		display: block;
		font-size: 0.8rem;
	}
	.locked {
		opacity: 0.5;
	}
	.avatars {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
		margin: 1.5rem 0;
	}
	.avatar {
		font-size: 2.6rem;
		width: 4.5rem;
		height: 4.5rem;
		border: 2.5px dashed transparent;
		border-radius: 50%;
		background: none;
	}
	.avatar.chosen {
		border-color: var(--ink);
		background: #ffe27a;
	}
	.learner {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 7rem;
		font-size: 1.2rem;
	}
	.learner span {
		font-size: 3rem;
	}
	.name {
		font: inherit;
		font-size: 1.5rem;
		padding: 0.5rem 1rem;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
		text-align: center;
	}
	.row {
		display: flex;
		justify-content: center;
		gap: 1rem;
	}
	.who {
		font-size: 1.2rem;
		margin-top: 0.5rem;
	}
	footer {
		margin-top: 3rem;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
		opacity: 0.7;
	}
	.small {
		font: inherit;
		font-size: 0.9rem;
		background: none;
		border: none;
		text-decoration: underline;
		cursor: pointer;
	}
</style>
