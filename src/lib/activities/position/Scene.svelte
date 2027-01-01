<script lang="ts">
	import { boxOf, FLOOR, type Scene } from '$lib/math/position';
	import { sketchLine, sketchPath, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';

	/**
	 * A G1 scene, drawn by hand: the anchor (table, toy box, tree or shelf) and its things, in the
	 * order that makes what is in front cover what is behind. "Tú" marks where the viewer stands;
	 * `labels` writes izquierda and derecha under it.
	 */
	let { scene, labels = false, size, seed = 1 }: { scene: Scene; labels?: boolean; size: string; seed?: number } = $props();

	const icon = (id: keyof typeof ICONS, s: number): SketchPath[] =>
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

	const a = $derived(scene.anchor);
	const box = $derived(boxOf(scene, -1));
	/** The anchor in two layers: what things stand in front of, and (for the toy box) its front, drawn over what is inside. */
	const back = $derived.by((): SketchPath[] => {
		const o = { seed, stroke: 'var(--ink)', strokeWidth: 2 };
		switch (a.kind) {
			case 'mesa':
				return [
					...sketchRect(box.left + 6, box.top + 6, 8, FLOOR - box.top - 6, { ...o, fill: '#8a5a2b', fillStyle: 'solid' }),
					...sketchRect(box.right - 14, box.top + 6, 8, FLOOR - box.top - 6, { ...o, fill: '#8a5a2b', fillStyle: 'solid' }),
					...sketchRect(box.left, box.top, box.right - box.left, 8, { ...o, fill: '#c98b4a', fillStyle: 'solid' })
				];
			case 'caja':
				return sketchRect(box.left + 6, box.top - 8, box.right - box.left - 12, 10, { ...o, fill: '#a86b32', fillStyle: 'solid' });
			case 'estanteria':
				return sketchRect(box.left, box.top, box.right - box.left, 6, { ...o, fill: '#c98b4a', fillStyle: 'solid' });
			case 'arbol':
				return [];
		}
	});
	const front = $derived(
		a.kind === 'caja'
			? sketchRect(box.left, box.top, box.right - box.left, FLOOR - box.top, {
					seed,
					stroke: 'var(--ink)',
					strokeWidth: 2,
					fill: '#e0a868',
					fillStyle: 'solid'
				})
			: []
	);
	const tree = $derived(a.kind === 'arbol' ? icon('arbol', seed + 40) : []);
	/** Things drawn before the anchor's front: inside the box, or behind the tree. */
	const behind = (i: number) => (a.kind === 'caja' ? scene.items[i].bottom < FLOOR : a.kind === 'arbol' ? scene.items[i].bottom < a.bottom : false);
	const order = $derived(scene.items.map((_, i) => i).sort((x, y) => scene.items[x].bottom - scene.items[y].bottom));
	const floor = $derived(sketchLine(2, FLOOR, 238, FLOOR, { seed: seed + 7, stroke: 'var(--ink)', strokeWidth: 1.5 }));
	const art = $derived(scene.items.map((it, i) => icon(it.icon, seed + 10 * (i + 1))));
</script>

{#snippet thing(i: number)}
	<svg
		x={scene.items[i].x - scene.items[i].size / 2}
		y={scene.items[i].bottom - scene.items[i].size}
		width={scene.items[i].size}
		height={scene.items[i].size}
		viewBox="-4 -4 108 108"
	>
		<Sketch paths={art[i]} />
	</svg>
{/snippet}

<svg class="scene" viewBox="0 0 240 178" style:width={size} role="img" aria-label="Dibujo">
	<Sketch paths={floor} />
	{#if a.kind === 'arbol'}
		{#each order.filter(behind) as i (i)}{@render thing(i)}{/each}
		<svg x={box.left} y={box.top} width={a.size} height={a.size} viewBox="-4 -4 108 108"><Sketch paths={tree} /></svg>
		{#each order.filter((i) => !behind(i)) as i (i)}{@render thing(i)}{/each}
	{:else}
		<Sketch paths={back} />
		{#each order.filter(behind) as i (i)}{@render thing(i)}{/each}
		<Sketch paths={front} />
		{#each order.filter((i) => !behind(i)) as i (i)}{@render thing(i)}{/each}
	{/if}
	<text x="120" y="173" class="you">▲ tú miras desde aquí</text>
	{#if labels}
		<text x="6" y="173" class="lr" text-anchor="start">← izquierda</text>
		<text x="234" y="173" class="lr" text-anchor="end">derecha →</text>
	{/if}
</svg>

<style>
	.scene {
		display: block;
		height: auto;
		max-width: 100%;
	}
	.you {
		font-size: 10px;
		text-anchor: middle;
		fill: var(--ink);
	}
	.lr {
		font-size: 12px;
		font-weight: bold;
		fill: var(--ink);
	}
</style>
