let voice: SpeechSynthesisVoice | undefined;
let enabled = true;

/** The current Learner's narration setting, from the Zona de mayores. */
export function setNarration(on: boolean) {
	enabled = on;
	if (!on && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

/** Prototype narration via browser TTS; v1 ships pre-generated es-ES audio for fixed text. */
export function speak(text: string) {
	if (!enabled || typeof speechSynthesis === 'undefined') return;
	voice ??= speechSynthesis.getVoices().find((v) => v.lang === 'es-ES');
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text);
	u.lang = 'es-ES';
	u.rate = 0.95;
	if (voice) u.voice = voice;
	speechSynthesis.speak(u);
}
