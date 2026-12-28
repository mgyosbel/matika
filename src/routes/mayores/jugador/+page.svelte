<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { BUILT_IDS } from '$lib/content/built';
	import { TOPICS, unitInfo, unitsOf } from '$lib/curriculum/catalogue';
	import { STATUS_ICON, STATUS_LABEL } from '$lib/curriculum/labels';
	import { skillTree, type SkillTree } from '$lib/curriculum/map';
	import { currentLearnerId, isParentZoneOpen, progressStore, setCurrentLearner } from '$lib/progress/device';
	import { toggleUnlock } from '$lib/progress/learner';
	import type { CheckIn } from '$lib/progress/mastery';
	import type { Learner } from '$lib/progress/progress';
	import { AVATARS } from '$lib/theme/avatars';
	import BackButton from '$lib/theme/BackButton.svelte';

	const RECENT = 10;
	const store = progressStore();
	const id = new URLSearchParams(location.search).get('id');

	let learner = $state<Learner | null>(null);
	let name = $state('');
	let map = $state<SkillTree | null>(null);
	let checkIns = $state<CheckIn[]>([]);

	async function load() {
		if (!isParentZoneOpen()) return void goto(`${base}/mayores`, { replaceState: true });
		const found = (await store.learners()).find((l) => l.id === id);
		if (!found) return void goto(`${base}/mayores`, { replaceState: true });
		learner = found;
		name = found.name;
		await refresh();
	}

	async function refresh() {
		if (!learner) return;
		[map, checkIns] = await Promise.all([skillTree(store, learner.id, Date.now()), store.checkIns(learner.id)]);
		checkIns = checkIns.sort((a, b) => b.at - a.at).slice(0, RECENT);
	}

	async function save(change: Partial<Learner>) {
		if (!learner) return;
		learner = { ...learner, ...change };
		await store.updateLearner($state.snapshot(learner));
		if (learner.id === currentLearnerId()) setCurrentLearner(learner);
		if (change.unlocked) await refresh();
	}

	async function remove() {
		if (!learner || !confirm(`¿Borrar a ${learner.name} y todo su progreso? No se puede deshacer.`)) return;
		await store.deleteLearner(learner.id);
		if (learner.id === currentLearnerId()) setCurrentLearner(null);
		await goto(`${base}/mayores`);
	}

	const date = (at: number) => new Date(at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

	load();
</script>

<BackButton href="/mayores" label="Zona de mayores" />
<main>
	{#if learner}
		<h1>{learner.avatar} {learner.name}</h1>

		<section>
			<h2>Ajustes</h2>
			<label>
				Nota para aprobar un reto: {Math.round(learner.passMark * 100)}%
				<input
					type="range"
					min="50"
					max="100"
					step="5"
					value={Math.round(learner.passMark * 100)}
					onchange={(e) => save({ passMark: Number(e.currentTarget.value) / 100 })}
					aria-label="nota para aprobar"
				/>
			</label>
			<label><input type="checkbox" checked={learner.narration} onchange={(e) => save({ narration: e.currentTarget.checked })} /> Voz</label>
			<label><input type="checkbox" checked={learner.sounds} onchange={(e) => save({ sounds: e.currentTarget.checked })} /> Sonidos</label>
		</section>

		<section>
			<h2>Perfil</h2>
			<form onsubmit={(e) => (e.preventDefault(), name.trim() && save({ name: name.trim() }))}>
				<input class="field" bind:value={name} maxlength="20" aria-label="nombre" />
				<button class="btn" disabled={!name.trim() || name.trim() === learner.name}>Cambiar nombre</button>
			</form>
			<div class="avatars" role="radiogroup" aria-label="dibujo">
				{#each AVATARS as a (a)}
					<button class="avatar" class:chosen={a === learner.avatar} role="radio" aria-checked={a === learner.avatar} onclick={() => save({ avatar: a })}>
						{a}
					</button>
				{/each}
			</div>
			<button class="btn danger" onclick={remove}>Borrar jugador</button>
		</section>

		{#if map}
			<section>
				<h2>Mapa</h2>
				{#each TOPICS as t (t.slug)}
					{@const units = unitsOf(t.slug).filter((u) => BUILT_IDS.has(u.id))}
					{#if units.length > 0}
						<h3>{t.name}</h3>
						<ul>
							{#each units as u (u.id)}
								{@const s = map.statuses[u.id]}
								<li>
									<span>{u.name}: {STATUS_ICON[s]} {STATUS_LABEL[s]}</span>
									<label class="unlock">
										<input
											type="checkbox"
											checked={learner.unlocked.includes(u.id)}
											onchange={() => save({ unlocked: toggleUnlock(learner!.unlocked, u.id) })}
										/>
										Desbloquear a mano
									</label>
								</li>
							{/each}
						</ul>
					{/if}
				{/each}
			</section>

			<section>
				<h2>Últimos retos</h2>
				{#if checkIns.length === 0}
					<p>Todavía no ha hecho ningún reto.</p>
				{:else}
					<ul>
						{#each checkIns as c (c.at)}
							<li>{date(c.at)} · {unitInfo(c.unitId)?.name ?? c.unitId} · {c.correct} de {c.total} {c.passed ? '🏅' : ''}</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/if}
	{/if}
</main>

<style>
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 4rem 2rem 2rem;
	}
	h1 {
		text-align: center;
	}
	section {
		margin-bottom: 2rem;
	}
	section > label {
		display: block;
		margin: 0.6rem 0;
	}
	input[type='range'] {
		display: block;
		width: 100%;
	}
	form {
		display: flex;
		gap: 0.6rem;
	}
	.field {
		font: inherit;
		padding: 0.3rem 0.6rem;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
	}
	.avatars {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 1rem 0;
	}
	.avatar {
		font-size: 1.8rem;
		width: 3rem;
		height: 3rem;
		border: 2.5px dashed transparent;
		border-radius: 50%;
		background: none;
	}
	.avatar.chosen {
		border-color: var(--ink);
		background: #ffe27a;
	}
	.danger {
		background: #fbd3d0;
	}
	ul {
		padding-left: 1.2rem;
	}
	li {
		margin: 0.4rem 0;
	}
	.unlock {
		display: block;
		font-size: 0.9rem;
		opacity: 0.8;
	}
</style>
