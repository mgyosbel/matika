<script lang="ts">
	import { WEIGHTS, type WeighThing } from '$lib/math/measure';
	import { ICONS } from '$lib/widgets/icons';
	import Parts from './Parts.svelte';

	/** A balanza with a thing on each pan; the heavier side goes down (`level` keeps the beam flat, before weighing). */
	let { things, level = false, labels = true }: { things: [WeighThing, WeighThing]; level?: boolean; labels?: boolean } = $props();

	const W = 340;
	const PIVOT = { x: W / 2, y: 70 };
	const ARM = 120;
	const heavy = $derived(WEIGHTS[things[0]].weight > WEIGHTS[things[1]].weight ? 0 : 1);
	const angle = $derived(level ? 0 : heavy === 0 ? -0.2 : 0.2);
	const ends = $derived([-1, 1].map((s) => ({ x: PIVOT.x + s * ARM * Math.cos(angle), y: PIVOT.y + s * ARM * Math.sin(angle) })));
	const SIZE = { 1: 48, 2: 70, 3: 96 } as const;
	const name = (t: WeighThing) => WEIGHTS[t].one;
</script>

<svg viewBox="-30 -70 {W + 60} 255" role="img" aria-label="Balanza con {name(things[0])} y {name(things[1])}">
	<path d="M{PIVOT.x} {PIVOT.y} L{PIVOT.x - 30} 180 L{PIVOT.x + 30} 180 Z" class="stand" />
	<line x1={ends[0].x} y1={ends[0].y} x2={ends[1].x} y2={ends[1].y} class="beam" />
	<circle cx={PIVOT.x} cy={PIVOT.y} r="5" class="dot" />
	{#each ends as e, i (i)}
		{@const plate = e.y - 16}
		{@const s = SIZE[WEIGHTS[things[i]].look]}
		<line x1={e.x} y1={e.y} x2={e.x} y2={plate} class="string" />
		<path d="M{e.x - 50} {plate} L{e.x + 50} {plate} Q{e.x} {plate + 14} {e.x - 50} {plate} Z" class="pan" />
		<g transform="translate({e.x - s / 2} {plate - s}) scale({s / 100})">
			<Parts parts={ICONS[things[i]]} seed={i * 11 + 3} width={1.8 * (100 / s)} />
		</g>
		{#if labels}
			<text x={e.x} y={e.y + 26} text-anchor="middle" class="label">{name(things[i])}</text>
		{/if}
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.stand {
		fill: #d9dde4;
		stroke: var(--ink, #222);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.beam {
		stroke: var(--ink, #222);
		stroke-width: 6;
		stroke-linecap: round;
		transition: all 0.6s;
	}
	.dot {
		fill: var(--ink, #222);
	}
	.string {
		stroke: var(--ink, #222);
		stroke-width: 4;
	}
	.pan {
		fill: #fff;
		stroke: var(--ink, #222);
		stroke-width: 2.5;
	}
	.label {
		font-size: 16px;
		fill: var(--ink, #222);
	}
</style>
