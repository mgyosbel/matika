<script lang="ts">
	import { SET_ITEMS, type SetItem } from '$lib/math/fractions';
	import { sketchPath, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';

	/**
	 * A discrete set of `den` hand-drawn objects (`icons.ts`) with the first `num` marked.
	 * Colour-blind safe: marked items sit inside a hatched, bold-bordered frame with a small dot badge.
	 */
	let {
		item,
		num,
		den,
		label = 'grupo de objetos'
	}: {
		item: SetItem;
		num: number;
		den: number;
		label?: string;
	} = $props();

	const noun = $derived(SET_ITEMS[item]);
	const iconPaths = $derived<SketchPath[]>(
		ICONS[noun.icon].flatMap((p, i) =>
			sketchPath(p.d, {
				seed: 7 + i,
				stroke: 'var(--ink)',
				strokeWidth: 4,
				fill: p.fill,
				fillStyle: p.solid ? 'solid' : 'hachure',
				hachureGap: 8,
				fillWeight: 2
			})
		)
	);
	const markedFrame = $derived(
		sketchRect(2, 2, 46, 46, {
			seed: 3,
			stroke: 'var(--ink)',
			strokeWidth: 3.4,
			fill: '#b9d4ff',
			fillStyle: 'hachure',
			hachureGap: 7,
			hachureAngle: -41,
			fillWeight: 2.2,
			roughness: 0.7
		})
	);
	const plainFrame = $derived(
		sketchRect(3, 3, 44, 44, {
			seed: 11,
			stroke: 'var(--pencil)',
			strokeWidth: 1.6,
			fill: '#fffdf7',
			fillStyle: 'solid',
			roughness: 0.6
		})
	);

	const cols = $derived(den <= 5 ? den : Math.ceil(den / 2));
</script>

<div class="set-grid" style:--cols={cols} role="img" aria-label={label}>
	{#each Array.from({ length: den }) as _, i (i)}
		{@const marked = i < num}
		<div class={['slot', { marked }]} aria-hidden="true">
			<svg viewBox="0 0 50 50">
				<Sketch paths={marked ? markedFrame : plainFrame} />
				<g transform="translate(8 8) scale(0.34)">
					<Sketch paths={iconPaths} />
				</g>
			</svg>
			{#if marked}<span class="badge">&#x2713;&#xFE0E;</span>{/if}
		</div>
	{/each}
</div>

<style>
	.set-grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, clamp(2.6rem, 12cqi, 4.1rem)));
		justify-content: center;
		gap: clamp(0.25rem, 1.4cqi, 0.55rem);
		max-width: 100%;
	}
	.slot {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
	}
	.slot svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.badge {
		position: absolute;
		top: -0.22rem;
		right: -0.22rem;
		width: 1.05rem;
		height: 1.05rem;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 2px solid var(--ink);
		background: #fff;
		color: var(--ink);
		font-size: 0.68rem;
		font-weight: 700;
		line-height: 1;
	}
</style>
