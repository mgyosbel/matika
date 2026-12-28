<script lang="ts">
	import Parts from '$lib/activities/measure/Parts.svelte';
	import { dialMarks, needleAngle, nameOf, type Dial, type ScaleThing } from '$lib/math/mass';
	import { ICONS } from '$lib/widgets/icons';

	/** A kitchen scale with a thing on its pan and its needle at `value`. `numbers` writes a number on every mark of the gram dial. */
	let { dial, thing, value, numbers = false }: { dial: Dial; thing: ScaleThing; value: number; numbers?: boolean } = $props();

	const C = { x: 100, y: 130 };
	const R = 66;
	const at = (deg: number, r: number) => {
		const a = (deg * Math.PI) / 180;
		return { x: C.x + r * Math.sin(a), y: C.y - r * Math.cos(a) };
	};
	const marks = $derived(dialMarks(dial));
	const tip = $derived(at(needleAngle(dial, value), R - 12));
	const label = (v: number) => String(v);
</script>

<svg viewBox="0 -50 200 270" role="img" aria-label="Báscula con {nameOf(thing).one}">
	<g transform="translate(70 -48) scale(0.6)">
		<Parts parts={ICONS[thing]} seed={7} width={3} />
	</g>
	<path d="M30 12 L170 12 Q100 30 30 12 Z" class="pan" />
	<rect x="90" y="18" width="20" height="26" class="stem" />
	<rect x="22" y="44" width="156" height="166" rx="22" class="body" />
	<circle cx={C.x} cy={C.y} r={R + 8} class="face" />
	{#each marks as m (m.value)}
		{@const a = at(m.angle, R)}
		{@const b = at(m.angle, R - (m.major ? 13 : 8))}
		<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} class={['mark', { major: m.major }]} />
		{#if m.major || (numbers && dial === 'g')}
			{@const t = at(m.angle, R - (m.major ? 29 : 22))}
			<text x={t.x} y={t.y + (m.major ? 7 : 4)} text-anchor="middle" class={['num', { minor: !m.major }]}>{label(m.value)}</text>
		{/if}
	{/each}
	<text x={C.x} y={C.y + 40} text-anchor="middle" class="unit">{dial}</text>
	<line x1={C.x} y1={C.y} x2={tip.x} y2={tip.y} class="needle" />
	<circle cx={C.x} cy={C.y} r="5" class="hub" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.pan,
	.stem,
	.body {
		fill: #d9dde4;
		stroke: var(--ink, #222);
		stroke-width: 2.5;
	}
	.face {
		fill: #fff;
		stroke: var(--ink, #222);
		stroke-width: 2.5;
	}
	.mark {
		stroke: var(--ink, #222);
		stroke-width: 1.5;
	}
	.mark.major {
		stroke-width: 3;
	}
	.num {
		font-family: var(--digits);
		font-size: 19px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.num.minor {
		font-size: 12px;
		font-weight: 400;
	}
	/* Upright phones draw the dial small: only the numbered marks keep their numbers. */
	@media (orientation: portrait) and (max-width: 600px) {
		.num.minor {
			display: none;
		}
	}
	.unit {
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.needle {
		stroke: #d62828;
		stroke-width: 3.5;
		stroke-linecap: round;
		transition: all 0.4s;
	}
	.hub {
		fill: var(--ink, #222);
	}
</style>
