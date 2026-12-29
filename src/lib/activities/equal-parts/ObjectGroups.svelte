<script lang="ts">
	import { nounText, PART_ITEMS, ungroupedCols, type PartCount, type PartItem } from '$lib/math/equal-parts';
	import { sketchPath, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';

	/**
	 * Draws a collection of everyday objects from `icons.ts`.
	 * When `grouped` is true (Explore, Guided, Refuerzo, reveal), objects sit in `part` equal boxes
	 * and the first box is hatched and bordered so one part stands out without relying on colour alone.
	 */
	let {
		item,
		total,
		part,
		grouped = false
	}: {
		item: PartItem;
		total: number;
		part: PartCount;
		grouped?: boolean;
	} = $props();

	const noun = $derived(PART_ITEMS[item]);
	const perGroup = $derived(total / part);

	const iconPaths = $derived<SketchPath[]>(
		ICONS[noun.icon].flatMap((p, i) =>
			sketchPath(p.d, {
				seed: 5 + i,
				stroke: 'var(--ink)',
				strokeWidth: 4,
				fill: p.fill,
				fillStyle: p.solid ? 'solid' : 'hachure',
				hachureGap: 8,
				fillWeight: 2
			})
		)
	);

	// Group box layout: up to 5 icons per row inside each box.
	const CELL = 38;
	const gCols = $derived(Math.min(part === 4 ? 3 : 5, Math.max(1, perGroup)));
	const gRows = $derived(Math.ceil(perGroup / gCols));
	const gW = $derived(gCols * CELL + 12);
	const gH = $derived(gRows * CELL + 12);

	const firstBox = $derived(
		sketchRect(2, 2, gW - 4, gH - 4, {
			seed: 3,
			stroke: 'var(--ink)',
			strokeWidth: 3.5,
			fill: '#cfe3ff',
			fillStyle: 'hachure',
			hachureGap: 8,
			fillWeight: 2
		})
	);
	const otherBox = $derived(
		sketchRect(2, 2, gW - 4, gH - 4, {
			seed: 7,
			stroke: 'var(--pencil)',
			strokeWidth: 2,
			fill: '#fffdf7',
			fillStyle: 'solid'
		})
	);

	// Ungrouped grid layout: avoid making `part` equal rows or columns so the grid doesn't reveal the answer.
	const uCols = $derived(ungroupedCols(total, part));
	const uRows = $derived(Math.ceil(total / uCols));
	const uW = $derived(uCols * CELL + 8);
	const uH = $derived(uRows * CELL + 8);
</script>

{#if grouped}
	<div class="groups" role="img" aria-label="{nounText(total, noun)} en {part} grupos iguales de {perGroup}">
		{#each Array.from({ length: part }) as _, g (g)}
			<div class={['group', { marked: g === 0 }]}>
				<svg viewBox="0 0 {gW} {gH}" aria-hidden="true">
					<Sketch paths={g === 0 ? firstBox : otherBox} />
					{#each Array.from({ length: perGroup }) as _, i (i)}
						<g transform="translate({6 + (i % gCols) * CELL + 3} {6 + Math.floor(i / gCols) * CELL + 3}) scale({(CELL - 6) / 100})">
							<Sketch paths={iconPaths} />
						</g>
					{/each}
				</svg>
				<span class="tag">{g === 0 ? `1 parte de ${part}` : `parte ${g + 1}`}</span>
			</div>
		{/each}
	</div>
{:else}
	<div class="ungrouped" role="img" aria-label={nounText(total, noun)}>
		<svg viewBox="0 0 {uW} {uH}" aria-hidden="true">
			{#each Array.from({ length: total }) as _, i (i)}
				<g transform="translate({4 + (i % uCols) * CELL + 3} {4 + Math.floor(i / uCols) * CELL + 3}) scale({(CELL - 6) / 100})">
					<Sketch paths={iconPaths} />
				</g>
			{/each}
		</svg>
		<span class="count">{nounText(total, noun)}</span>
	</div>
{/if}

<style>
	.groups {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: flex-start;
		gap: clamp(0.25rem, 1.5cqi, 0.7rem);
		width: 100%;
	}
	.group {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		flex: 1 1 0;
		min-width: 0;
		max-width: 12rem;
	}
	.group svg {
		width: 100%;
		max-height: 28cqb;
	}
	.tag {
		font-size: clamp(0.68rem, 2.3cqi, 0.92rem);
		color: var(--pencil);
		text-align: center;
		white-space: nowrap;
	}
	.group.marked .tag {
		color: var(--ink);
		font-weight: 700;
	}
	.ungrouped {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		width: 100%;
	}
	.ungrouped svg {
		width: min(100%, 16rem);
		max-height: 30cqb;
	}
	.count {
		font-size: clamp(0.9rem, 3cqi, 1.1rem);
		color: var(--pencil);
	}
	@media (max-height: 500px) {
		.group svg {
			max-height: 34cqb;
		}
		.ungrouped svg {
			max-height: 36cqb;
		}
		.tag {
			font-size: 0.72rem;
		}
	}
</style>
