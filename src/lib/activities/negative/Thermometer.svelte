<script lang="ts">
	import { signedInt } from '$lib/math/negative';
	import { sketchCircle, sketchLine, sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js thermometer showing °C above and below 0.
	 * Colour-blind-safe: dashed 0 °C reference line, explicit +/− signs, hatched liquid below zero,
	 * and a triangle pointer arrow at the current level.
	 */
	let {
		value,
		min = -10,
		max = 10,
		step = 1,
		jump = null,
		reveal = false,
		showValue = false,
		compact = false,
		seed = 11
	}: {
		value: number;
		min?: number;
		max?: number;
		step?: number;
		jump?: number | null;
		reveal?: boolean;
		showValue?: boolean;
		compact?: boolean;
		seed?: number;
	} = $props();

	const W = $derived(jump !== null ? 210 : compact ? 148 : 170);
	const H = 264;
	const TUBE_X = 68;
	const TUBE_W = 24;
	const TOP_Y = 24;
	const BOT_Y = 204;
	const BULB_CY = 228;
	const BULB_D = 42;
	const CX = TUBE_X + TUBE_W / 2;

	const clamped = (v: number) => Math.max(min, Math.min(max, v));
	const yOf = (v: number) => BOT_Y - ((clamped(v) - min) / (max - min)) * (BOT_Y - TOP_Y);

	const ticks = $derived(Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step));
	const majorEvery = $derived(max - min > 12 ? 5 : step === 1 ? 5 : step);
	const isMajor = (v: number) => v === 0 || v === min || v === max || Math.abs(v) % majorEvery === 0;

	const liquidVal = $derived(jump !== null && reveal ? value + jump : value);
	const liquidTop = $derived(yOf(liquidVal));
	const zeroY = $derived(yOf(0));
	const pointerY = $derived(yOf(value));
	const targetY = $derived(jump !== null ? yOf(value + jump) : null);

	const tubePaths = $derived([
		...sketchRect(TUBE_X, TOP_Y - 8, TUBE_W, BOT_Y - TOP_Y + 20, { seed, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#fff', fillStyle: 'solid' }),
		...sketchCircle(CX, BULB_CY, BULB_D, { seed: seed + 1, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#dce6f5', fillStyle: 'solid' })
	]);

	const liquidColor = $derived(liquidVal < 0 ? '#5c84b8' : liquidVal === 0 ? '#7a8a9e' : '#d67a5c');
	const liquidPaths = $derived([
		...sketchRect(TUBE_X + 5, liquidTop, TUBE_W - 10, BULB_CY - liquidTop, {
			seed: seed + 2,
			stroke: liquidColor,
			strokeWidth: 1,
			fill: liquidColor,
			fillStyle: liquidVal < 0 ? 'cross-hatch' : 'solid',
			hachureGap: 4
		}),
		...sketchCircle(CX, BULB_CY, BULB_D - 10, { seed: seed + 3, stroke: liquidColor, strokeWidth: 1, fill: liquidColor, fillStyle: 'solid' })
	]);

	const pointerPaths = $derived(
		sketchPolygon(
			[
				[TUBE_X - 4, pointerY],
				[TUBE_X - 18, pointerY - 7],
				[TUBE_X - 18, pointerY + 7]
			],
			{ seed: seed + 4, stroke: 'var(--ink)', strokeWidth: 2, fill: '#ffe27a', fillStyle: 'solid' }
		)
	);

	const jumpPaths = $derived.by(() => {
		if (jump === null || targetY === null) return [];
		const ax = TUBE_X + TUBE_W + 58;
		const up = jump > 0;
		const tipY = targetY + (up ? 3 : -3);
		const d = up ? 1 : -1;
		return [
			...sketchLine(ax, pointerY, ax, tipY, { seed: seed + 5, stroke: 'var(--ink)', strokeWidth: 2.5 }),
			...sketchPolygon(
				[
					[ax, tipY - d * 6],
					[ax - 7, tipY + d * 8],
					[ax + 7, tipY + d * 8]
				],
				{ seed: seed + 6, stroke: 'var(--ink)', strokeWidth: 2, fill: 'var(--ink)', fillStyle: 'solid' }
			)
		];
	});

	const aria = $derived(
		jump !== null
			? `Termómetro en ${signedInt(value)}\u00a0°C que ${jump > 0 ? 'sube' : 'baja'} ${Math.abs(jump)}\u00a0°C`
			: showValue || reveal
				? `Termómetro marcando ${signedInt(value)}\u00a0°C`
				: 'Termómetro con una temperatura para leer'
	);
</script>

<div class={['thermo-wrap', { compact }]}>
	<svg class="thermo" viewBox="0 0 {W} {H}" role="img" aria-label={aria}>
		<!-- 0 °C dashed reference line -->
		<line class="zero-line" x1={12} y1={zeroY} x2={TUBE_X + TUBE_W} y2={zeroY} />

		<Sketch paths={[...tubePaths, ...liquidPaths, ...pointerPaths]} />

		<!-- Ticks on the right side of the tube -->
		{#each ticks as t (t)}
			{@const y = yOf(t)}
			{@const major = isMajor(t)}
			<line class={['tick', { zero: t === 0, major }]} x1={TUBE_X + TUBE_W} y1={y} x2={TUBE_X + TUBE_W + (major ? 12 : 6)} y2={y} />
			{#if major}
				<text class={['lbl', { zero: t === 0 }]} x={TUBE_X + TUBE_W + 17} y={y + 6}>{signedInt(t)}</text>
			{/if}
		{/each}

		<!-- Level cap line across tube -->
		<line class="cap-line" x1={TUBE_X + 2} y1={liquidTop} x2={TUBE_X + TUBE_W - 2} y2={liquidTop} />

		<!-- Arrowed jump indicator for change problems -->
		{#if jump !== null && targetY !== null}
			<Sketch paths={jumpPaths} />
			<text class="jump-lbl" x={TUBE_X + TUBE_W + 66} y={(pointerY + targetY) / 2 + 6} text-anchor="start">{signedInt(jump)}</text>
		{/if}

		<!-- °C header -->
		<text class="unit" x={CX} y={14}>°C</text>

		<!-- Value label badge on left of pointer -->
		{#if showValue || reveal}
			<text class="val" x={TUBE_X - 24} y={pointerY + 6} text-anchor="end">{signedInt(value)}</text>
		{:else if jump === null}
			<text class="val q" x={TUBE_X - 24} y={pointerY + 6} text-anchor="end">?</text>
		{/if}
	</svg>
</div>

<style>
	.thermo-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
		max-height: 100%;
	}
	.thermo {
		width: auto;
		height: clamp(8.5rem, 48cqb, 17.5rem);
		max-width: 100%;
	}
	.compact .thermo {
		height: clamp(7.5rem, 40cqb, 14rem);
	}
	.zero-line {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 5 4;
		opacity: 0.7;
	}
	.tick {
		stroke: var(--ink);
		stroke-width: 1.4;
	}
	.tick.major {
		stroke-width: 2.2;
	}
	.tick.zero {
		stroke-width: 3;
	}
	.cap-line {
		stroke: var(--ink);
		stroke-width: 2.4;
	}
	.lbl {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 600;
		fill: var(--ink);
		text-anchor: start;
	}
	.lbl.zero {
		font-size: 18px;
		font-weight: 700;
	}
	.unit {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 700;
		fill: var(--pencil);
		text-anchor: middle;
	}
	.val {
		font-family: var(--digits);
		font-size: 20px;
		font-weight: 700;
		fill: var(--ink);
	}
	.val.q {
		fill: var(--warn);
		font-size: 24px;
	}
	.jump-lbl {
		font-family: var(--digits);
		font-size: 19px;
		font-weight: 700;
		fill: var(--ink);
	}
	@media (max-height: 500px) {
		.thermo {
			height: min(64vh, 13.5rem);
		}
		.compact .thermo {
			height: min(56vh, 11.5rem);
		}
	}
</style>
