<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { sketchLine } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { digital, handsOf } from '$lib/math/clock';
	import { dur, durWords, hops, timeAt } from '$lib/math/duration';
	import ClockFace from '../clock/ClockFace.svelte';
	import type { DurationDemo } from './activity';

	let { widget, ondone }: { widget: DurationDemo; ondone: () => void } = $props();

	let shown = $state(0);
	const stops = $derived(
		widget.fives ? Array.from({ length: (widget.to - widget.from) / 5 + 1 }, (_, i) => widget.from + i * 5) : hops(widget.from, widget.to)
	);
	const total = $derived(stops.length - 1);
	const done = $derived(shown >= total);
	const now = $derived(stops[shown]);
	const passed = $derived(now - widget.from);

	const W = 320;
	const x = (v: number) => 36 + ((W - 72) * (v - widget.from)) / (widget.to - widget.from);
	const line = sketchLine(36, 40, W - 36, 40, { seed: 4, stroke: 'var(--ink)', strokeWidth: 3, roughness: 0.6 });
	const arcs = $derived(
		stops.slice(1, shown + 1).map((v, i) => {
			const a = x(stops[i]);
			const b = x(v);
			return `M${a} 40 Q${(a + b) / 2} ${40 - Math.min(30, 6 + (b - a) / 2)} ${b} 40`;
		})
	);

	function more() {
		if (done) return;
		shown += 1;
		speak(`${digital(timeAt(stops[shown]))}. Han pasado ${durWords(stops[shown] - widget.from)}.`);
		if (shown >= total) ondone();
	}
</script>

<div class="col">
	<div class="row">
		<ClockFace hands={handsOf(timeAt(now))} fives={!!widget.fives} size="min(12rem, 34cqi, 50cqb)" label="reloj: {digital(timeAt(now))}" />
		<div class="side">
			<span class="lcd" aria-label="reloj digital">{digital(timeAt(now))}</span>
			<p class="count" aria-live="polite">Han pasado <strong>{dur(passed)}</strong></p>
			<button class="btn primary" disabled={done} onclick={more}>Siguiente</button>
		</div>
	</div>
	<svg class="line" viewBox="0 0 {W} 72" role="img" aria-label="línea del tiempo">
		<Sketch paths={line} />
		{#each arcs as d, i (i)}<path {d} fill="none" stroke="var(--units, #2b6cd4)" stroke-width="2.5" />{/each}
		<circle cx={x(now)} cy="40" r="6" fill="var(--warn, #e07a2e)" />
		<text x={x(widget.from)} y="66">{digital(timeAt(widget.from))}</text>
		<text x={x(widget.to)} y="66">{digital(timeAt(widget.to))}</text>
	</svg>
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.5rem 1.5rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.count {
		margin: 0;
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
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
	.line {
		width: min(100%, 30rem, (100cqb - 4rem) * 2);
		display: block;
	}
	text {
		font-family: var(--digits, sans-serif);
		font-size: 18px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--ink, #222);
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.line {
			width: 100%;
		}
	}
</style>
