<script lang="ts">
	import type { Hands } from '$lib/math/clock';
	import { sketchCircle, sketchLine } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn analogue clock, scaled by its viewBox. The hour hand is short and thick, the minute
	 * hand long and thin, so they differ by length and thickness, not colour. `guided` shades the part of
	 * the hour the minute hand has gone round, and `fives` writes the minutes (5, 10, …) around the outside.
	 * With `ontap`, the 12 numbers are tap targets.
	 */
	let {
		hands,
		size = 'min(16rem, 70cqb)',
		guided = false,
		fives = false,
		highlight,
		ontap,
		locked = false,
		label = 'reloj'
	}: {
		hands: Hands;
		/** The CSS width of the clock. */
		size?: string;
		guided?: boolean;
		fives?: boolean;
		/** Points out one hand (the Demo). */
		highlight?: 'hour' | 'minute';
		ontap?: (n: number) => void;
		locked?: boolean;
		label?: string;
	} = $props();

	const R = 100;
	const NUM = 80;
	const at = (deg: number, r: number) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)] as const;

	const face = sketchCircle(0, 0, 2 * R, { seed: 3, stroke: 'var(--ink)', strokeWidth: 3.5, fill: '#fffdf4', fillStyle: 'solid' });
	const ticks = Array.from({ length: 12 }, (_, i) => {
		const [x1, y1] = at(i * 30, R - 4);
		const [x2, y2] = at(i * 30, R - (i % 3 ? 10 : 15));
		return sketchLine(x1, y1, x2, y2, { seed: 20 + i, stroke: 'var(--ink)', strokeWidth: i % 3 ? 2 : 3, roughness: 0.6 });
	}).flat();
	const numbers = Array.from({ length: 12 }, (_, i) => {
		const n = i + 1;
		const [x, y] = at(n * 30, NUM);
		return { n, x, y };
	});

	const minuteLabels = Array.from({ length: 12 }, (_, i) => {
		const [x, y] = at(i * 30, 121);
		return { m: i * 5, x, y };
	});

	const hand = (deg: number, length: number, width: number, seed: number, stroke: string) => {
		const [x, y] = at(deg, length);
		const [bx, by] = at(deg + 180, length * 0.12);
		return sketchLine(bx, by, x, y, { seed, stroke, strokeWidth: width, roughness: 0.4 });
	};
	const hourColor = $derived(highlight === 'hour' ? 'var(--warn, #e07a2e)' : 'var(--ink)');
	const minuteColor = $derived(highlight === 'minute' ? 'var(--warn, #e07a2e)' : 'var(--ink)');
	const hourHand = $derived(hand(hands.hour, 48, 11, 7, hourColor));
	const minuteHand = $derived(hand(hands.minute, 82, 4.5, 8, minuteColor));

	/** The slice of the clock face the minute hand has swept since the 12. */
	const sector = $derived.by(() => {
		const deg = ((hands.minute % 360) + 360) % 360;
		if (!guided || deg < 1) return null;
		const [x, y] = at(deg, R - 6);
		return `M0 0 L0 ${-(R - 6)} A${R - 6} ${R - 6} 0 ${deg > 180 ? 1 : 0} 1 ${x} ${y} Z`;
	});
</script>

<svg class="clock" viewBox={fives ? '-136 -136 272 272' : '-118 -118 236 236'} style:width={size} role="img" aria-label={label}>
	<Sketch paths={face} />
	{#if sector}<path d={sector} fill="#cfe0f7" opacity="0.7" />{/if}
	<Sketch paths={ticks} />
	{#each numbers as { n, x, y } (n)}
		{#if ontap}
			<g
				class="num"
				role="button"
				tabindex={locked ? -1 : 0}
				aria-label={String(n)}
				aria-disabled={locked}
				onclick={() => !locked && ontap(n)}
				onkeydown={(e) => e.key === 'Enter' && !locked && ontap(n)}
			>
				<circle cx={x} cy={y} r="22" fill="#dbe7f8" fill-opacity="0.55" />
				<text {x} y={y + 1}>{n}</text>
			</g>
		{:else}
			<text {x} y={y + 1}>{n}</text>
		{/if}
	{/each}
	{#if fives}
		{#each minuteLabels as { m, x, y } (m)}<text class="min" {x} y={y + 1}>{String(m).padStart(2, '0')}</text>{/each}
	{/if}
	<Sketch paths={minuteHand} />
	<Sketch paths={hourHand} />
	<circle r="6" fill="var(--ink)" />
</svg>

<style>
	.clock {
		display: block;
		max-width: 100%;
		flex: none;
	}
	text {
		font-family: var(--digits, sans-serif);
		font-size: 22px;
		font-weight: 700;
		text-anchor: middle;
		dominant-baseline: middle;
		fill: var(--ink, #222);
		pointer-events: none;
	}
	.min {
		font-size: 15px;
		font-weight: 700;
		fill: var(--units, #2b6cd4);
	}
	.num {
		cursor: pointer;
		outline: none;
	}
	.num:focus-visible circle {
		stroke: var(--units, #2b6cd4);
		stroke-width: 3;
	}
	.num[aria-disabled='true'] {
		cursor: default;
	}
</style>
