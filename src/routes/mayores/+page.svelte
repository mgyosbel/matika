<script lang="ts">
	import { base } from '$app/paths';
	import { adultChallenge } from '$lib/progress/adult-check';
	import { parseBackup, toBackup, type BackupError } from '$lib/progress/backup';
	import { isParentZoneOpen, progressStore, setCurrentLearner, setParentZoneOpen } from '$lib/progress/device';
	import { checkPin, makePin } from '$lib/progress/pin';
	import { submitPin, type GateState } from '$lib/progress/pin-gate';
	import type { Learner } from '$lib/progress/progress';
	import BackButton from '$lib/theme/BackButton.svelte';
	import { SAMPLE_VOICE_TEXT, getNarratorVoice, listSpanishVoices, setNarratorVoice, speak } from '$lib/theme/narration';

	const BACKUP_ERRORS: Record<BackupError, string> = {
		'not-json': 'Ese archivo no es una copia de Matika.',
		'not-matika': 'Ese archivo no es una copia de Matika.',
		'unsupported-version': 'Esa copia es de una versión más nueva de Matika.',
		invalid: 'La copia está dañada.'
	};

	const store = progressStore();
	let gate = $state<GateState | { screen: 'loading' } | { screen: 'forgot' }>({ screen: 'loading' });
	let pin = $state('');
	let message = $state('');
	let challenge = $state(adultChallenge());
	let challengeAnswer = $state('');
	let learners = $state<Learner[]>([]);
	let voices = $state<SpeechSynthesisVoice[]>([]);
	let selectedVoice = $state(getNarratorVoice());

	function loadVoices() {
		voices = listSpanishVoices();
	}

	function chooseVoice(name: string) {
		selectedVoice = name;
		setNarratorVoice(name);
	}

	function testVoice() {
		speak(SAMPLE_VOICE_TEXT, { forceTts: !!selectedVoice });
	}

	$effect(() => {
		if (typeof speechSynthesis === 'undefined') return;
		loadVoices();
		speechSynthesis.addEventListener('voiceschanged', loadVoices);
		return () => speechSynthesis.removeEventListener('voiceschanged', loadVoices);
	});

	async function start() {
		if (isParentZoneOpen()) return open();
		gate = { screen: (await store.pin()) ? 'enter' : 'new' };
	}

	async function open() {
		setParentZoneOpen(true);
		learners = await store.learners();
		gate = { screen: 'open' };
	}

	async function enterPin() {
		if (gate.screen === 'loading' || gate.screen === 'forgot') return;
		const entered = pin;
		pin = '';
		const stored = gate.screen === 'enter' ? await store.pin() : undefined;
		const result = submitPin(gate, entered, !!stored && (await checkPin(entered, stored)));
		message = result.message ?? '';
		if (result.save) await store.savePin(await makePin(result.save));
		if (result.state.screen === 'open') await open();
		else gate = result.state;
	}

	function forgot() {
		challenge = adultChallenge();
		challengeAnswer = '';
		message = '';
		gate = { screen: 'forgot' };
	}

	async function submitChallenge() {
		if (!challenge.accepts(challengeAnswer)) {
			gate = { screen: 'enter' };
			return void (message = 'Respuesta incorrecta.');
		}
		// Only the PIN is wiped; progress stays.
		await store.savePin(undefined);
		message = 'Elige un PIN nuevo.';
		gate = { screen: 'new' };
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
		message = '';
		if (!file) return;
		const result = parseBackup(await file.text());
		if (!result.ok) return void (message = BACKUP_ERRORS[result.error]);
		if (!confirm('Esto sustituye todo el progreso guardado en este dispositivo. ¿Seguir?')) return;
		await store.importAll(result.data);
		setCurrentLearner(null);
		learners = await store.learners();
		message = 'Copia recuperada.';
	}

	start();
</script>

<BackButton href="/" label="Salir" />
<main>
	<h1>Zona de mayores</h1>
	{#if gate.screen === 'new' || gate.screen === 'confirm' || gate.screen === 'enter'}
		<form onsubmit={(e) => (e.preventDefault(), enterPin())}>
			<label for="pin">
				{gate.screen === 'new' ? 'Elige un PIN de 4 cifras' : gate.screen === 'confirm' ? 'Repite el PIN' : 'Escribe el PIN'}
			</label>
			<!-- svelte-ignore a11y_autofocus -->
			<input id="pin" class="field pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" autofocus bind:value={pin} />
			<button class="btn primary">Aceptar</button>
		</form>
		{#if gate.screen === 'enter'}<button class="small" onclick={forgot}>He olvidado el PIN</button>{/if}
	{:else if gate.screen === 'forgot'}
		<form onsubmit={(e) => (e.preventDefault(), submitChallenge())}>
			<label for="challenge">Para mayores: ¿cuánto es {challenge.question}?</label>
			<input id="challenge" class="field" inputmode="numeric" bind:value={challengeAnswer} />
			<button class="btn primary">Aceptar</button>
		</form>
		<p class="note">Solo se borra el PIN; el progreso se conserva.</p>
	{:else if gate.screen === 'open'}
		<h2>Jugadores</h2>
		<div class="list">
			{#each learners as l (l.id)}
				<a class="btn learner" href="{base}/mayores/jugador?id={encodeURIComponent(l.id)}">{l.avatar} {l.name}</a>
			{:else}
				<p>Todavía no hay jugadores.</p>
			{/each}
		</div>
		<h2>Copia</h2>
		<div class="row">
			{#if learners.length > 0}<button class="btn" onclick={exportBackup}>Guardar copia</button>{/if}
			<label class="btn">Recuperar copia<input type="file" accept="application/json,.json" onchange={importBackup} hidden /></label>
		</div>
		<h2>Voz</h2>
		<div class="row">
			<select class="btn voice-select" aria-label="Voz para leer" value={selectedVoice} onchange={(e) => chooseVoice(e.currentTarget.value)}>
				<option value="">Automática</option>
				{#each voices as v (v.name)}
					<option value={v.name}>{v.name} ({v.lang})</option>
				{/each}
			</select>
			<button class="btn" type="button" onclick={testVoice}>Probar</button>
		</div>
	{/if}
	{#if message}<p class="message">{message}</p>{/if}
</main>

<style>
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 4rem 2rem 2rem;
		text-align: center;
	}
	form {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.8rem;
	}
	.field {
		font: inherit;
		font-size: 1.5rem;
		width: 8rem;
		padding: 0.3rem 0.6rem;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
		text-align: center;
	}
	.pin {
		letter-spacing: 0.5em;
	}
	.list,
	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
	}
	.learner {
		text-decoration: none;
		font-size: 1.3rem;
	}
	label.btn {
		cursor: pointer;
	}
	.voice-select {
		max-width: 100%;
	}
	.small {
		font: inherit;
		font-size: 0.9rem;
		background: none;
		border: none;
		text-decoration: underline;
		margin-top: 1rem;
	}
	.note {
		font-size: 0.9rem;
		opacity: 0.7;
	}
</style>
