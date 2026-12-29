<script lang="ts">
	import { CONTEXTS, type FractionContext } from '$lib/math/fraction-of';
	import { nounText } from '$lib/math/fractions';
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js equal-groups bar model splitting `total` into `den` equal parts
	 * with the first `num` parts hatched, bold-bordered, and marked with a checkmark badge.
	 *
	 * Security against answer leaks: when `showValues` is false (Guided Steps before answering),
	 * every segment displays `?` and the `aria-label` never mentions the value of each part.
	 */
	let {
		num,
		den,
		total,
		context,
		showValues = false,
		seed = 7
	}: {
		num: number;
		den: number;
		total: number;
		context?: FractionContext;
		showValues?: boolean;
		seed?: number;
	} = $props();

	const perGroup = $derived(total / den);
	const result = $derived(perGroup * num);
	const wholeLabel = $derived(context ? nounText(total, CONTEXTS[context]) : String(total));
	const ariaLabel = $derived(
		showValues
			? `Barra de ${wholeLabel} partida en ${den} partes iguales de ${perGroup}, con ${num} ${num === 1 ? 'parte marcada' : 'partes marcadas'} (${result})`
			: `Barra de ${wholeLabel} partida en ${den} partes iguales con ${num} ${num === 1 ? 'parte marcada' : 'partes marcadas'}`
	);

	// SVG coordinate box: crisp proportions from 2 up to 10 segments.
	const W = 400;
	const BAR_X = 12;
	const BAR_W = W - 24;
	const BAR_Y = 30;
	const BAR_H = 54;
	const segW = $derived(BAR_W / den);

	const markedPaths = $derived(
		sketchRect(BAR_X, BAR_Y, segW * num, BAR_H, {
			seed: seed + 1,
			stroke: 'var(--ink)',
			strokeWidth: 3.4,
			fill: '#b9d4ff',
			fillStyle: 'hachure',
			hachureGap: 8,
			hachureAngle: -41,
			fillWeight: 2.1,
			roughness: 0.7
		})
	);

	const restPaths = $derived(
		num < den
			? sketchRect(BAR_X + segW * num, BAR_Y, segW * (den - num), BAR_H, {
					seed: seed + 2,
					stroke: 'var(--pencil)',
					strokeWidth: 2,
					fill: '#fffdf7',
					fillStyle: 'solid',
					roughness: 0.65
				})
			: []
	);

	const outerPaths = $derived(
		sketchRect(BAR_X, BAR_Y, BAR_W, BAR_H, {
			seed: seed + 3,
			stroke: 'var(--ink)',
			strokeWidth: 3,
			roughness: 0.75
		})
	);

	const dividerPaths = $derived(
		Array.from({ length: Math.max(0, den - 1) }, (_, i) => i + 1).flatMap((i) =>
			sketchLine(BAR_X + segW * i, BAR_Y, BAR_X + segW * i, BAR_Y + BAR_H, {
				seed: seed + 10 + i,
				stroke: i === num ? 'var(--ink)' : 'var(--pencil)',
				strokeWidth: i === num ? 3.5 : 2,
				roughness: 0.7
			})
		)
	);

	// Top bracket showing the whole total.
	const topBracket = $derived([
		...sketchLine(BAR_X, 20, BAR_X + BAR_W, 20, { seed: seed + 30, stroke: 'var(--ink)', strokeWidth: 2, roughness: 0.6 }),
		...sketchLine(BAR_X, 20, BAR_X, 26, { seed: seed + 31, stroke: 'var(--ink)', strokeWidth: 2, roughness: 0.6 }),
		...sketchLine(BAR_X + BAR_W, 20, BAR_X + BAR_W, 26, { seed: seed + 32, stroke: 'var(--ink)', strokeWidth: 2, roughness: 0.6 })
	]);

	// Bottom bracket spanning the `num` highlighted segments.
	const bottomEndX = $derived(BAR_X + segW * num);
	const bottomBracket = $derived([
		...sketchLine(BAR_X, BAR_Y + BAR_H + 10, bottomEndX, BAR_Y + BAR_H + 10, {
			seed: seed + 40,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			roughness: 0.6
		}),
		...sketchLine(BAR_X, BAR_Y + BAR_H + 4, BAR_X, BAR_Y + BAR_H + 10, {
			seed: seed + 41,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			roughness: 0.6
		}),
		...sketchLine(bottomEndX, BAR_Y + BAR_H + 4, bottomEndX, BAR_Y + BAR_H + 10, {
			seed: seed + 42,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			roughness: 0.6
		})
	]);

	const bottomLabelLeft = $derived(segW * num < 100);
	const bottomLabelX = $derived(bottomLabelLeft ? BAR_X : (BAR_X + bottomEndX) / 2);
	const bottomLabelAnchor = $derived(bottomLabelLeft ? 'start' : 'middle');

	const segFont = $derived(den >= 8 ? 16 : den >= 6 ? 19 : 22);
	const badgeR = $derived(den >= 10 ? 6.2 : 7.5);
	const badgeInsetX = $derived(den >= 10 ? 8 : 10);
	const badgeInsetY = $derived(den >= 10 ? 8 : 9);
	const badgeTextY = $derived(den >= 10 ? 3 : 3.5);
	const badgeFont = $derived(den >= 10 ? 8 : 9.5);
	const segments = $derived(
		Array.from({ length: den }, (_, i) => ({
			i,
			cx: BAR_X + segW * (i + 0.5),
			marked: i < num,
			badgeX: BAR_X + segW * (i + 1) - badgeInsetX,
			badgeY: BAR_Y + badgeInsetY
		}))
	);
</script>

<svg class="groups-bar" viewBox="0 0 {W} 118" role="img" aria-label={ariaLabel}>
	<text x={W / 2} y="14" text-anchor="middle" class="bracket-text" aria-hidden="true">{wholeLabel}</text>
	<Sketch paths={topBracket} />

	<Sketch paths={restPaths} />
	<Sketch paths={markedPaths} />
	<Sketch paths={outerPaths} />
	<Sketch paths={dividerPaths} />

	{#each segments as seg (seg.i)}
		<text
			x={seg.cx}
			y={BAR_Y + BAR_H / 2 + segFont * 0.36}
			text-anchor="middle"
			class={['seg-text', { marked: seg.marked }]}
			font-size={segFont}
			aria-hidden="true"
		>
			{showValues ? perGroup : '?'}
		</text>
		{#if seg.marked}
			<g transform="translate({seg.badgeX} {seg.badgeY})" aria-hidden="true">
				<circle r={badgeR} fill="#fff" stroke="var(--ink)" stroke-width="1.6" />
				<text y={badgeTextY} text-anchor="middle" font-size={badgeFont} font-weight="700" fill="var(--ink)">&#x2713;&#xFE0E;</text>
			</g>
		{/if}
	{/each}

	<Sketch paths={bottomBracket} />
	<text x={bottomLabelX} y="110" text-anchor={bottomLabelAnchor} class="sub-text" aria-hidden="true">
		{showValues ? `${num} ${num === 1 ? 'parte' : 'partes'} = ${result}` : `${num} ${num === 1 ? 'parte' : 'partes'} = ?`}
	</text>
</svg>

<style>
	.groups-bar {
		display: block;
		width: min(100%, 26rem);
		max-height: 28cqb;
		height: auto;
	}
	.bracket-text {
		font-family: var(--hand);
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink);
	}
	.seg-text {
		font-family: var(--digits);
		font-weight: 700;
		fill: var(--pencil);
	}
	.seg-text.marked {
		fill: var(--ink);
	}
	.sub-text {
		font-family: var(--digits);
		font-size: 15px;
		font-weight: 700;
		fill: var(--ink);
	}
	@media (max-height: 500px) {
		.groups-bar {
			max-height: 36cqb;
		}
	}
</style>
