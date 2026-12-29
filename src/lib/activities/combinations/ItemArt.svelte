<script lang="ts">
	import type { ChoiceItem, ScenarioId } from '$lib/math/combinations';
	import { sketchCircle, sketchPath, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import Icon from '$lib/widgets/Icon.svelte';

	/**
	 * Hand-drawn Rough.js art for a combination item. Every item differs by
	 * silhouette/pattern and optional icon, never by colour alone.
	 */
	let {
		scenario,
		role,
		item,
		size = '2.4rem',
		seed = 1
	}: {
		scenario: ScenarioId;
		role: 'first' | 'second';
		item: ChoiceItem;
		size?: string;
		seed?: number;
	} = $props();

	const fillStyle = $derived(
		item.pattern === 'grid'
			? 'cross-hatch'
			: item.pattern === 'stripes'
				? 'hachure'
				: item.pattern === 'plain'
					? 'solid'
					: 'solid'
	);

	const shirtPath =
		'M28 18 L10 30 L18 48 L28 42 L28 84 L72 84 L72 42 L82 48 L90 30 L72 18 L60 22 C56 30 44 30 40 22 Z';
	const pantsShort = 'M24 20 L76 20 L80 62 L56 62 L50 40 L44 62 L20 62 Z';
	const pantsLong = 'M24 14 L76 14 L78 88 L55 88 L50 40 L45 88 L22 88 Z';
	const pantsPeto = 'M30 12 L42 12 L42 28 L58 28 L58 12 L70 12 L76 88 L55 88 L50 50 L45 88 L24 88 Z';
	const pantsJog = 'M24 16 L76 16 L78 82 L60 86 L50 44 L40 86 L22 82 Z';

	const patternPaths = $derived.by(() => {
		const out = [];
		if (item.pattern === 'dots') {
			const coords: [number, number][] =
				scenario === 'helado'
					? [
							[36, 40],
							[62, 38],
							[48, 56],
							[34, 62],
							[64, 60]
						]
					: [
							[38, 42],
							[60, 42],
							[48, 58],
							[38, 72],
							[60, 72]
						];
			for (let i = 0; i < coords.length; i++) {
				const [cx, cy] = coords[i];
				out.push(...sketchCircle(cx, cy, 8, { seed: seed + 20 + i, stroke: 'var(--ink)', strokeWidth: 1.5, fill: 'rgba(255,255,255,0.85)', fillStyle: 'solid' }));
			}
		} else if (item.pattern === 'wave') {
			out.push(
				...sketchPath('M28 46 Q40 38 50 46 T72 46 M28 60 Q40 52 50 60 T72 60', {
					seed: seed + 30,
					stroke: 'var(--ink)',
					strokeWidth: 2
				})
			);
		}
		return out;
	});

	const paths = $derived.by(() => {
		const opts = {
			seed,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			fill: item.color,
			fillStyle,
			hachureGap: 6,
			fillWeight: 2
		};
		if (scenario === 'ropa' && role === 'first') {
			return [...sketchPath(shirtPath, opts), ...patternPaths];
		}
		if (scenario === 'ropa' && role === 'second') {
			const d =
				item.id === 'corto'
					? pantsShort
					: item.id === 'peto'
						? pantsPeto
						: item.id === 'deporte'
							? pantsJog
							: pantsLong;
			return [...sketchPath(d, opts), ...patternPaths];
		}
		if (scenario === 'helado') {
			return [...sketchCircle(50, 50, 70, opts), ...patternPaths];
		}
		if (scenario === 'menu' && role === 'first') {
			return [
				...sketchCircle(50, 54, 78, { seed, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#fff', fillStyle: 'solid' }),
				...sketchCircle(50, 54, 52, opts),
				...patternPaths
			];
		}
		if (item.id === 'yogur') {
			return [
				...sketchPath('M26 26 L74 26 L68 86 L32 86 Z', opts),
				...sketchPath('M20 26 L80 26 L78 16 L22 16 Z', { seed: seed + 2, stroke: 'var(--ink)', strokeWidth: 2, fill: '#fff', fillStyle: 'solid' })
			];
		}
		if (item.id === 'zumo') {
			return [
				...sketchPath('M28 24 L72 24 L66 88 L34 88 Z', opts),
				...sketchPath('M58 24 L68 6', { seed: seed + 2, stroke: 'var(--ink)', strokeWidth: 3 })
			];
		}
		if (item.id === 'batido') {
			return [
				...sketchPath('M30 28 L70 28 L64 88 L36 88 Z', opts),
				...sketchPath('M28 28 C28 10 72 10 72 28 Z', { seed: seed + 2, stroke: 'var(--ink)', strokeWidth: 2, fill: '#fff', fillStyle: 'solid' }),
				...patternPaths
			];
		}
		if (item.id === 'bocadillo') {
			return [
				...sketchRect(14, 34, 72, 34, { ...opts, roughness: 1.5 }),
				...sketchPath('M14 52 Q32 46 50 52 T86 52', { seed: seed + 3, stroke: '#2e9e48', strokeWidth: 4 })
			];
		}
		return [...sketchCircle(50, 50, 68, opts), ...patternPaths];
	});
</script>

{#if item.icon}
	<Icon id={item.icon} {size} {seed} />
{:else}
	<svg viewBox="0 0 100 100" style:width={size} style:height={size} aria-hidden="true">
		<Sketch {paths} />
	</svg>
{/if}

<style>
	svg {
		display: inline-block;
		vertical-align: middle;
		flex: none;
	}
</style>
