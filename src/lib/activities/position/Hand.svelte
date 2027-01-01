<script lang="ts">
	import type { HandSide } from '$lib/math/position';
	import { sketchPath, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS, type IconId } from '$lib/widgets/icons';

	/** A child facing us, holding `item` in the hand that shows on the viewer's `side`; `named` writes each hand's name under it. */
	let { item, side, named = false, size }: { item: IconId; side: HandSide; named?: boolean; size: string } = $props();

	const icon = (id: IconId, s: number): SketchPath[] =>
		ICONS[id].flatMap((part, i) =>
			sketchPath(part.d, {
				seed: s + i,
				stroke: 'var(--ink)',
				strokeWidth: 3,
				fill: part.fill,
				fillStyle: part.solid ? 'solid' : 'hachure',
				hachureGap: 6,
				fillWeight: 1.5
			})
		);
	const kid = icon('nino', 21);
	const thing = $derived(icon(item, 31));
	/** The child's hands end at (16, 64) and (84, 64) of the icon box, which is drawn 130 wide from x 35. */
	const hx = $derived(side === 'izquierda' ? 59 : 141);
</script>

<svg class="hand" viewBox="0 0 200 {named ? 160 : 140}" style:width={size} role="img" aria-label="Un niño que nos mira">
	<svg x="35" y="8" width="130" height="130" viewBox="-4 -4 108 108"><Sketch paths={kid} /></svg>
	<svg x={hx - 22} y="70" width="44" height="44" viewBox="-4 -4 108 108"><Sketch paths={thing} /></svg>
	{#if named}
		<text x="59" y="154" class="cap">su derecha</text>
		<text x="141" y="154" class="cap">su izquierda</text>
	{/if}
</svg>

<style>
	.hand {
		display: block;
		height: auto;
		max-width: 100%;
	}
	.cap {
		font-size: 13px;
		font-weight: bold;
		text-anchor: middle;
		fill: var(--ink);
	}
</style>
