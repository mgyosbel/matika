import { base } from '$app/paths';
import manifest from './narration-manifest.json';
import { pickBestSpanishVoice, rankSpanishVoices, speechChunks } from './speech';

export const NARRATOR_VOICE_KEY = 'matika:narrator-voice';
export const SAMPLE_VOICE_TEXT = 'Hola, esta es mi voz para leer las lecciones.';

const CLIPS: Record<string, string> = manifest;
const RATE = 0.85;

let enabled = true;
let currentAudio: HTMLAudioElement | null = null;
let speakToken = 0;

/** Reads the device's preferred browser TTS voice name ('' means automatic). */
export function getNarratorVoice(): string {
	if (typeof localStorage === 'undefined') return '';
	try {
		return localStorage.getItem(NARRATOR_VOICE_KEY) ?? '';
	} catch {
		return '';
	}
}

/** Saves the device's preferred browser TTS voice name ('' resets to automatic). */
export function setNarratorVoice(name: string) {
	if (typeof localStorage === 'undefined') return;
	try {
		if (name) localStorage.setItem(NARRATOR_VOICE_KEY, name);
		else localStorage.removeItem(NARRATOR_VOICE_KEY);
	} catch {
		// Ignore storage quota/privacy mode errors.
	}
}

/** Returns installed Spanish TTS voices ranked best-first. */
export function listSpanishVoices(): SpeechSynthesisVoice[] {
	if (typeof speechSynthesis === 'undefined') return [];
	return rankSpanishVoices(speechSynthesis.getVoices());
}

function stopAll() {
	speakToken++;
	if (currentAudio) {
		currentAudio.pause();
		currentAudio = null;
	}
	if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

/** The current Learner's narration setting, from the Zona de mayores. */
export function setNarration(on: boolean) {
	enabled = on;
	if (!on) stopAll();
}

function speakTts(text: string, token: number) {
	if (typeof speechSynthesis === 'undefined') return;
	const chunks = speechChunks(text);
	if (chunks.length === 0) return;

	const preferred = getNarratorVoice() || undefined;
	const voice = pickBestSpanishVoice(speechSynthesis.getVoices(), preferred);

	let i = 0;
	const next = () => {
		if (!enabled || token !== speakToken || i >= chunks.length) return;
		const u = new SpeechSynthesisUtterance(chunks[i++]);
		u.lang = voice?.lang || 'es-ES';
		u.rate = RATE;
		if (voice) u.voice = voice;
		u.onend = () => {
			if (!enabled || token !== speakToken || i >= chunks.length) return;
			setTimeout(next, 120);
		};
		u.onerror = () => {
			// Stop quietly on browser TTS error.
		};
		speechSynthesis.speak(u);
	};
	next();
}

/** Plays a pre-generated es-ES Piper clip for fixed text, falling back to browser TTS. */
export function speak(text: string, opts?: { forceTts?: boolean }) {
	if (!enabled) return;
	stopAll();
	const token = speakToken;

	const clip = !opts?.forceTts ? CLIPS[text] : undefined;
	if (clip && typeof Audio !== 'undefined') {
		const audio = new Audio(`${base}/audio/narration/${clip}`);
		currentAudio = audio;
		audio.onerror = () => {
			if (token !== speakToken) return;
			currentAudio = null;
			speakTts(text, token);
		};
		audio.onended = () => {
			if (currentAudio === audio) currentAudio = null;
		};
		audio.play().catch(() => {
			if (token !== speakToken) return;
			currentAudio = null;
			speakTts(text, token);
		});
		return;
	}

	speakTts(text, token);
}
