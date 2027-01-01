<script lang="ts">
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A number track from 0 to `to`: `from` is circled, and `hops` arcs (+1 each, or −1 each with `back`) jump on from it.
	 * `hidden` shows "?" in place of that number. Scales to its container.
	 */
	let {
		from,
		hops = 0,
		hidden,
		to = 10,
		back = false
	}: { from: number; hops?: number; hidden?: number; to?: number; back?: boolean } = $props();

	const C = 90;
	const W = $derived(C * (to + 1) + 8);
	const TOP = 70;
	const H = TOP + C + 8;

	const cells = $derived(
		Array.from({ length: to + 1 }, (_, n) =>
			sketchRect(4 + n * C, TOP, C, C, {
				seed: n * 3 + 1,
				stroke: 'var(--ink)',
				strokeWidth: 2,
				fill: n === from ? '#d6e8ff' : n === hidden ? 'var(--warn-soft)' : '#fff',
				fillStyle: 'solid'
			})
		)
	);
	const cx = (n: number) => 4 + n * C + C / 2;
	const d = $derived(back ? -1 : 1);
	const arc = (n: number) => `M ${cx(n)} ${TOP - 4} Q ${cx(n) + (d * C) / 2} ${TOP - 60} ${cx(n + d)} ${TOP - 4}`;
	const head = (n: number) =>
		sketchLine(cx(n + d) - d * 12, TOP - 18, cx(n + d), TOP - 4, { seed: n + 40, stroke: 'var(--good)', strokeWidth: 4 });
</script>

<svg class="track" viewBox="0 0 {W} {H}" role="img" aria-label="Recta del 0 al {to}">
	{#each cells as c, n (n)}<Sketch paths={c} />{/each}
	{#each Array.from({ length: to + 1 }, (_, n) => n) as n (n)}
		<text x={cx(n)} y={TOP + C / 2} class={{ num: true, from: n === from, q: n === hidden }}>{n === hidden ? '?' : n}</text>
	{/each}
	{#each Array.from({ length: hops }, (_, k) => from + d * k) as n (n)}
		<path d={arc(n)} fill="none" stroke="var(--good)" stroke-width="4" />
		<Sketch paths={head(n)} />
		<text x={cx(n) + (d * C) / 2} y={TOP - 40} class="plus">{back ? '−1' : '+1'}</text>
	{/each}
</svg>

<style>
	.track {
		width: min(100%, 44rem);
		height: auto;
	}
	text {
		text-anchor: middle;
		dominant-baseline: central;
		font-family: var(--digits);
		font-weight: 700;
	}
	.num {
		font-size: 46px;
		fill: var(--ink);
	}
	.from {
		fill: var(--units);
	}
	.q {
		fill: var(--warn);
	}
	.plus {
		font-size: 26px;
		fill: var(--good);
	}
</style>
