let ctx: AudioContext | undefined;
let enabled = true;

/** The current Learner's sounds setting, from the Zona de mayores. */
export const setSounds = (on: boolean) => void (enabled = on);

export function chime() {
	if (!enabled || typeof AudioContext === 'undefined') return;
	ctx ??= new AudioContext();
	const now = ctx.currentTime;
	[660, 880].forEach((f, i) => {
		const o = ctx!.createOscillator();
		const g = ctx!.createGain();
		o.frequency.value = f;
		o.type = 'triangle';
		g.gain.setValueAtTime(0.0001, now + i * 0.12);
		g.gain.exponentialRampToValueAtTime(0.2, now + i * 0.12 + 0.02);
		g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.4);
		o.connect(g).connect(ctx!.destination);
		o.start(now + i * 0.12);
		o.stop(now + i * 0.12 + 0.45);
	});
}
