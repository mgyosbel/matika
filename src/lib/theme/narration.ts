let voice: SpeechSynthesisVoice | undefined;

/** Prototype narration via browser TTS; v1 ships pre-generated es-ES audio for fixed text. */
export function speak(text: string) {
	if (typeof speechSynthesis === 'undefined') return;
	voice ??= speechSynthesis.getVoices().find((v) => v.lang === 'es-ES');
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text);
	u.lang = 'es-ES';
	u.rate = 0.95;
	if (voice) u.voice = voice;
	speechSynthesis.speak(u);
}
