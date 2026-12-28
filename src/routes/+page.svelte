<script lang="ts">
	import { base } from '$app/paths';
	import { unitS6 } from '$lib/content/s6';
	import { unitS7a } from '$lib/content/s7a';
	import { adultChallenge } from '$lib/progress/adult-check';
	import { parseBackup, toBackup, type BackupError } from '$lib/progress/backup';
	import { resumeStep, type Learner } from '$lib/progress/progress';
	import { DEFAULT_PASS_MARK, continueTarget, unitMastery, type ContinueTarget, type MasteryStatus, type UnitMastery } from '$lib/progress/mastery';
	import { currentLearnerId, progressStore, setCurrentLearner } from '$lib/progress/device';

	const AVATARS = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐢', '🐧', '🐝', '🐳', '🦖', '🐱'];
	const unit6 = unitS6(0);
	const units = [
		{ id: 'n2', title: 'Decenas y unidades', available: false },
		{ id: 's5', title: 'Sumas llevando', available: false },
		{ id: 's6', title: unit6.title, available: true },
		{ id: 's7a', title: unitS7a().title, available: true },
		{ id: 's7b', title: 'Llevar con ceros', available: false }
	];
	const STATUS: Record<MasteryStatus, string> = {
		'not-started': '',
		'in-progress': '✏️',
		completed: '⭐',
		mastered: '🏅',
		'needs-review': '🔁'
	};
	const STATUS_LABEL: Record<MasteryStatus, string> = {
		'not-started': '',
		'in-progress': 'empezada',
		completed: 'completada',
		mastered: 'dominada',
		'needs-review': 'para repasar'
	};
	const BACKUP_ERRORS: Record<BackupError, string> = {
		'not-json': 'Ese archivo no es una copia de Matika.',
		'not-matika': 'Ese archivo no es una copia de Matika.',
		'unsupported-version': 'Esa copia es de una versión más nueva de Matika.',
		invalid: 'La copia está dañada.'
	};

	const store = progressStore();
	let learners = $state<Learner[]>([]);
	let current = $state<Learner | null>(null);
	let creating = $state(false);
	let name = $state('');
	let avatar = $state(AVATARS[0]);
	let s6 = $state<UnitMastery | null>(null);
	let next = $state<ContinueTarget>(null);
	let message = $state('');
	// Adult check before import: TEMPORARY stand-in for the Zona de mayores PIN.
	let gate = $state<ReturnType<typeof adultChallenge> | null>(null);
	let gateAnswer = $state('');
	let importUnlocked = $state(false);

	function openGate() {
		gate = adultChallenge();
		gateAnswer = '';
		message = '';
	}

	function submitGate() {
		if (gate?.accepts(gateAnswer)) importUnlocked = true;
		else message = 'Respuesta incorrecta.';
		gate = null;
	}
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
		setCurrentLearner(l?.id ?? null);
		if (!l) return;
		const lessonId = unit6.lessons[0].id;
		const bookmark = await store.bookmark({ learnerId: l.id, unitId: unit6.id, lessonId });
		const completions = await store.completions(l.id);
		const m = unitMastery(unit6, completions, await store.checkIns(l.id), Date.now());
		// A fresh Bookmark shows the Unit as started before any Lesson is Completed.
		if (m.status === 'not-started' && resumeStep(bookmark, Date.now())) m.status = 'in-progress';
		s6 = m;
		// Only S6 has the mastery loop for now; S7a joins later.
		next = continueTarget([unit6], { [unit6.id]: m }, completions);
	}

	async function create() {
		const learner = { id: crypto.randomUUID(), name: name.trim(), avatar, createdAt: Date.now(), passMark: DEFAULT_PASS_MARK };
		await store.addLearner(learner);
		learners = [...learners, learner];
		name = '';
		creating = false;
		await choose(learner);
	}

	async function exportBackup() {
		const blob = new Blob([toBackup(await store.exportAll(), Date.now())], { type: 'application/json' });
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = `matika-copia-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(a.href);
	}

	async function importBackup(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		importUnlocked = false;
		if (!file) return;
		const result = parseBackup(await file.text());
		if (!result.ok) return void (message = BACKUP_ERRORS[result.error]);
		if (!confirm('Esto sustituye todo el progreso guardado en este dispositivo. ¿Seguir?')) return;
		await store.importAll(result.data);
		setCurrentLearner(null);
		message = 'Copia recuperada.';
		await load();
	}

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
			{current.avatar} {current.name}
		</button>
		{#if next}
			<a class="continue btn primary" href={next.kind === 'check-in' ? `${base}/learn/${next.unitId}/reto` : `${base}/learn/${next.unitId}`}>
				{next.kind === 'check-in' ? '▶ Seguir: ¡Reto!' : '▶ Seguir'}
			</a>
		{/if}
		<h2>Tema: Suma y resta</h2>
		<div class="path">
			{#each units as u (u.id)}
				{#if u.available}
					<a class="unit btn primary" href="{base}/learn/{u.id}">
						{u.title}
						{#if u.id === 's6' && s6 && STATUS[s6.status]}<span aria-label={STATUS_LABEL[s6.status]}>{STATUS[s6.status]}</span>{/if}
					</a>
					{#if u.id === 's6' && s6}
						{#if s6.checkInReady}
							<a class="reto btn" href="{base}/learn/s6/reto">¡Reto!</a>
						{:else if s6.status !== 'mastered'}
							<a class="reto btn" href="{base}/learn/s6/reto">Pruébalo</a>
						{/if}
					{/if}
				{:else}
					<span class="unit btn locked">🔒 {u.title}</span>
				{/if}
			{/each}
		</div>
	{/if}

	{#if loaded}
		<footer>
			{#if message}<p>{message}</p>{/if}
			{#if learners.length > 0}
				<button class="small" onclick={exportBackup}>Guardar copia</button>
			{/if}
			{#if importUnlocked}
				<label class="small">Elegir archivo de copia<input type="file" accept="application/json,.json" onchange={importBackup} hidden /></label>
			{:else if gate}
				<form class="gate" onsubmit={(e) => (e.preventDefault(), submitGate())}>
					<span>Para mayores: ¿cuánto es {gate.question}?</span>
					<input bind:value={gateAnswer} inputmode="numeric" aria-label="respuesta" />
					<button class="small">Aceptar</button>
					<button type="button" class="small" onclick={() => (gate = null)}>Cancelar</button>
				</form>
			{:else}
				<button class="small" onclick={openGate}>Recuperar copia</button>
			{/if}
		</footer>
	{/if}
</main>

<style>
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
	.reto {
		margin-top: -1rem;
		text-decoration: none;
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
	footer p {
		width: 100%;
		margin: 0;
	}
	.gate {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.gate input {
		font: inherit;
		width: 5rem;
		padding: 0.2rem 0.4rem;
		border: 2px solid var(--ink);
		border-radius: 8px;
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
