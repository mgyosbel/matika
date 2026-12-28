<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { digital, handsOf } from '$lib/math/clock';
	import { itIs, type ClockDemo } from './activity';
	import ClockFace from './ClockFace.svelte';

	let { widget, ondone }: { widget: ClockDemo; ondone: () => void } = $props();

	let shown = $state(0);

	const HANDS = ['La aguja corta y gruesa marca la hora.', 'La aguja larga y fina marca los minutos.'];
	const total = $derived(widget.type === 'hands' ? 3 : widget.times.length - 1);
	const done = $derived(shown >= total);
	const time = $derived(widget.type === 'hands' ? widget.time : widget.times[shown]);
	const highlight = $derived(widget.type === 'hands' ? (['hour', 'minute'] as const)[shown - 1] : undefined);
	/** The hands Demo names each hand first, then the time. */
	const naming = $derived(widget.type === 'hands' && shown < 3);
	const caption = $derived(naming ? (HANDS[shown - 1] ?? '') : `${itIs(time)}.`);

	function more() {
		if (done) return;
		shown += 1;
		speak(caption);
		if (shown >= total) ondone();
	}
</script>

<div class="col">
	<ClockFace hands={handsOf(time)} {highlight} fives={widget.type === 'times' && !!widget.fives} size="min(17rem, 48cqi, 80cqb)" />
	<div class="side">
		<p class="caption" aria-live="polite">
			{caption}
			{#if !naming}<span class="lcd" aria-label="reloj digital">{digital(time)}</span>{/if}
		</p>
		<button class="btn primary" disabled={done} onclick={more}>Siguiente</button>
	</div>
</div>

<style>
	.col {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.75rem 1.5rem;
		width: 100%;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		max-width: 16rem;
	}
	.caption {
		margin: 0;
		min-height: 2.6em;
		text-align: center;
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	.lcd {
		font-family: var(--digits, monospace);
		font-weight: 700;
		background: #263238;
		color: #b9f6ca;
		border-radius: 10px;
		padding: 0.15rem 0.8rem;
		font-size: 1.5rem;
	}
	.btn {
		font-size: 1.4rem;
		padding: 0.5rem 2rem;
		min-height: 44px;
	}
</style>
