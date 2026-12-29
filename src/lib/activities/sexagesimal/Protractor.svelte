<script lang="ts">
	import { sketchCircle, sketchLine, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	let {
		deg,
		side = 'right',
		size = 'min(22rem, 90cqi, 56cqb)'
	}: {
		deg: number;
		side?: 'right' | 'left';
		size?: string;
	} = $props();

	const W = 360;
	const H = 200;
	const CX = W / 2;
	const CY = 166;
	const R_OUT = 140;
	const R_IN = 104;

	const rad = (angleFromRight: number) => (angleFromRight * Math.PI) / 180;
	const pt = (r: number, angleFromRight: number) => ({
		x: CX + r * Math.cos(rad(angleFromRight)),
		y: CY - r * Math.sin(rad(angleFromRight))
	});

	// Hand-drawn semicircle body
	const bodyD = `M ${CX - R_OUT} ${CY} A ${R_OUT} ${R_OUT} 0 0 1 ${CX + R_OUT} ${CY} Z`;
	const bodyPaths = sketchPath(bodyD, {
		seed: 13,
		stroke: 'var(--ink, #222)',
		strokeWidth: 2.2,
		roughness: 0.7,
		fill: 'rgba(255, 250, 235, 0.72)',
		fillStyle: 'solid'
	});

	// Inner semicircle arc
	const innerD = `M ${CX - R_IN} ${CY} A ${R_IN} ${R_IN} 0 0 1 ${CX + R_IN} ${CY}`;
	const innerPaths = sketchPath(innerD, {
		seed: 14,
		stroke: 'var(--muted, #666)',
		strokeWidth: 1.2,
		roughness: 0.5
	});

	// Baseline ticks every 5 degrees
	const ticks = Array.from({ length: 37 }, (_, i) => i * 5);

	// The angle rays
	const baseAngle = $derived(side === 'right' ? 0 : 180);
	const targetAngle = $derived(side === 'right' ? deg : 180 - deg);
	const baseEnd = $derived(pt(R_OUT + 14, baseAngle));
	const targetEnd = $derived(pt(R_OUT + 14, targetAngle));

	const baseRay = $derived(
		sketchLine(CX, CY, baseEnd.x, baseEnd.y, {
			seed: 21,
			stroke: 'var(--units, #2b6cd4)',
			strokeWidth: 3.5,
			roughness: 0.4
		})
	);
	const targetRay = $derived(
		sketchLine(CX, CY, targetEnd.x, targetEnd.y, {
			seed: 22,
			stroke: 'var(--warn, #e07a2e)',
			strokeWidth: 3.5,
			roughness: 0.4
		})
	);

	// Angle opening arc
	const arcR = 44;
	const aStart = $derived(pt(arcR, baseAngle));
	const aEnd = $derived(pt(arcR, targetAngle));
	const arcSweep = $derived(side === 'right' ? 0 : 1);
	const arcD = $derived(`M ${aStart.x} ${aStart.y} A ${arcR} ${arcR} 0 0 ${arcSweep} ${aEnd.x} ${aEnd.y}`);
	const arcPaths = $derived(
		sketchPath(arcD, {
			seed: 23,
			stroke: 'var(--warn, #e07a2e)',
			strokeWidth: 2.5,
			roughness: 0.4
		})
	);

	const vertexDot = sketchCircle(CX, CY, 10, {
		seed: 24,
		fill: 'var(--ink, #222)',
		fillStyle: 'solid',
		stroke: 'var(--ink, #222)',
		strokeWidth: 1.5,
		roughness: 0.3
	});

	// Outer labels every 20 degrees (0 on the right, 180 on the left)
	const outerLabels = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180];
	// Inner labels every 20 degrees (0 on the left, 180 on the right)
	const innerLabels = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180];
</script>

<svg
	class="protractor"
	viewBox="0 0 {W} {H}"
	style:width={size}
	role="img"
	aria-label="transportador de ángulos con un ángulo apoyado en el cero de la {side === 'right' ? 'derecha' : 'izquierda'}"
>
	<Sketch paths={bodyPaths} />
	<Sketch paths={innerPaths} />

	{#each ticks as t (t)}
		{@const major = t % 10 === 0}
		{@const p1 = pt(R_OUT, t)}
		{@const p2 = pt(major ? R_OUT - 12 : R_OUT - 7, t)}
		<line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--ink, #222)" stroke-width={major ? 1.8 : 1} />
	{/each}

	{#each outerLabels as v (v)}
		{@const p = pt(R_OUT - 23, v)}
		<text x={p.x} y={p.y} class="scale outer">{v}</text>
	{/each}

	{#each innerLabels as v (v)}
		{@const p = pt(R_IN - 12, 180 - v)}
		<text x={p.x} y={p.y} class="scale inner">{v}</text>
	{/each}

	<Sketch paths={arcPaths} />
	<Sketch paths={baseRay} />
	<Sketch paths={targetRay} />
	<Sketch paths={vertexDot} />
</svg>

<style>
	.protractor {
		display: block;
		height: auto;
		max-width: 100%;
	}
	.scale {
		font-family: var(--digits, sans-serif);
		text-anchor: middle;
		dominant-baseline: central;
		font-weight: 700;
		user-select: none;
	}
	.outer {
		font-size: 11px;
		fill: var(--units, #2b6cd4);
	}
	.inner {
		font-size: 10px;
		fill: var(--muted, #555);
	}
</style>
