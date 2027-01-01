<script lang="ts">
	import { CHILD, nounText, SHARE_ITEMS } from '$lib/math/share';
	import { sketchEllipse, sketchPath, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS, type IconId } from '$lib/widgets/icons';
	import { unText, type SharePicture } from './activity';

	/**
	 * A reparto (children, each with what they got) or an agrupamiento (bags, each holding the same number),
	 * with what is still to share drawn as a pile. Every item is drawn so it can be counted; nothing relies
	 * on colour. With `ongive`, each child is a button that takes one from the pile.
	 * `room` is how many each child or bag will hold, so the drawing keeps its size while it fills.
	 */
	let { picture, room, ongive, locked = false }: { picture: SharePicture; room: number; ongive?: (child: number) => void; locked?: boolean } = $props();

	const CELL = 40;
	const it = $derived(SHARE_ITEMS[picture.item]);

	const icon = (id: IconId, seed: number): SketchPath[] =>
		ICONS[id].flatMap((part, i) =>
			sketchPath(part.d, {
				seed: seed + i,
				stroke: 'var(--ink)',
				strokeWidth: 4,
				fill: part.fill,
				fillStyle: part.solid ? 'solid' : 'hachure',
				hachureGap: 8,
				fillWeight: 2
			})
		);
	const itemPaths = $derived(icon(it.icon, 7));
	const childPaths = icon('nino', 21);

	const cols = $derived(Math.min(5, Math.max(1, room)));
	const rows = $derived(Math.ceil(Math.max(1, room) / cols));
	const boxW = $derived(cols * CELL + 8);
	const boxH = $derived(rows * CELL + 8);
	const at = (i: number) => ({ x: 4 + (i % cols) * CELL, y: 4 + Math.floor(i / cols) * CELL });

	const childW = $derived(Math.max(boxW, 70));
	const bagPaths = $derived(
		sketchEllipse(boxW / 2, boxH / 2, boxW + 10, boxH + 10, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#f3e6cf', fillStyle: 'solid' })
	);
	const tray = $derived(sketchRect(1, 1, childW - 2, boxH - 2, { seed: 9, stroke: 'var(--pencil)', strokeWidth: 1.5 }));

	const PILE_COLS = 10;
	const pileRows = $derived(Math.ceil(picture.pile / PILE_COLS));

	const given = (n: number) => `${CHILD.one}: ${nounText(n, it)}`;
	const giveLabel = (h: number, n: number) => `${cap(CHILD.one)} ${h + 1}, tiene ${nounText(n, it)}. Darle ${unText(it)}.`;
	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
</script>

<div class="scene">
	{#if picture.pile > 0}
		<svg
			class="pile"
			viewBox="-2 -2 {Math.min(picture.pile, PILE_COLS) * CELL + 4} {pileRows * CELL + 4}"
			role="img"
			aria-label="Quedan {nounText(picture.pile, it)}."
		>
			{#each Array.from({ length: picture.pile }) as _, i (i)}
				<g transform="translate({(i % PILE_COLS) * CELL + 3} {Math.floor(i / PILE_COLS) * CELL + 3}) scale({(CELL - 6) / 100})"><Sketch paths={itemPaths} /></g>
			{/each}
		</svg>
	{/if}

	<div class={['holders', picture.mode]}>
		{#each picture.counts as n, h (h)}
			{#snippet items()}
				{#each Array.from({ length: n }) as _, i (i)}
					<g transform="translate({at(i).x + 3} {at(i).y + 3}) scale({(CELL - 6) / 100})"><Sketch paths={itemPaths} /></g>
				{/each}
			{/snippet}
			{#if picture.mode === 'share'}
				{#snippet child()}
					<svg viewBox="-2 -2 {childW + 4} {84 + boxH + 4}" aria-hidden="true">
						<g transform="translate({childW / 2 - 40} 0) scale(0.8)"><Sketch paths={childPaths} /></g>
						<g transform="translate(0 84)">
							<Sketch paths={tray} />
							<g transform="translate({(childW - boxW) / 2} 0)">{@render items()}</g>
						</g>
					</svg>
				{/snippet}
				{#if ongive}
					<button class="btn holder" disabled={locked || picture.pile === 0} aria-label={giveLabel(h, n)} onclick={() => ongive(h)}>{@render child()}</button>
				{:else}
					<div class="holder" role="img" aria-label={given(n)}>{@render child()}</div>
				{/if}
			{:else}
				<div class="holder" role="img" aria-label="{it.container.one}: {nounText(n, it)}">
					<svg viewBox="-8 -8 {boxW + 16} {boxH + 16}" aria-hidden="true">
						<Sketch paths={bagPaths} />
						{@render items()}
					</svg>
				</div>
			{/if}
		{/each}
	</div>
</div>

<style>
	.scene {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	.pile {
		width: 100%;
		max-width: 24rem;
		max-height: 14cqb;
	}
	.holders {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
	}
	.holder {
		display: flex;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0.2rem;
	}
	/* Up to 5 children stay in one row: each shrinks to a 44 px tap target before the row would wrap. */
	.holders.share {
		flex-wrap: nowrap;
		justify-content: safe center;
		gap: 0.25rem;
	}
	.share .holder {
		flex: 0 1 8rem;
		min-width: 44px;
	}
	/* A phone held upright: the children give up height so the question and Keypad stay on screen. */
	@media (orientation: portrait) and (max-width: 600px) {
		.share .holder svg {
			max-height: 16cqb;
		}
	}
	/* On a tablet each child to tap gets more room (#141). */
	@container (min-width: 700px) {
		.share .holder {
			flex-basis: 11rem;
		}
	}
	.group .holder {
		flex: 0 1 clamp(44px, 18cqi, 8rem);
	}
	.holder svg {
		width: 100%;
		max-height: 30cqb;
	}
	.group .holder svg {
		max-height: 18cqb;
	}
	button.holder {
		padding: 0.2rem;
	}
	button.holder:disabled {
		opacity: 1;
	}
</style>
