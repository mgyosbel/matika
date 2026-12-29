<script lang="ts">
	import { PART_COUNTS, pluralCount, SOLID_INFO_12, type PolyhedronPart, type SolidPartId } from '$lib/math/solid-parts';
	import { speak } from '$lib/theme/narration';
	import { describeSurfaces, PART_COUNT_TEXT, theSolid, volumeBreakdown, type SolidPartsDemo } from './activity';
	import CubeStack from './CubeStack.svelte';
	import SolidPartsFigure from './SolidPartsFigure.svelte';

	let { widget, ondone }: { widget: SolidPartsDemo; ondone: () => void } = $props();

	const POLY_PARTS: { key: PolyhedronPart; label: string }[] = [
		{ key: 'caras', label: 'Caras' },
		{ key: 'aristas', label: 'Aristas' },
		{ key: 'vertices', label: 'Vértices' }
	];

	let activePart: PolyhedronPart | null = $state(null);
	let seenParts: PolyhedronPart[] = $state([]);
	let seenSolids: SolidPartId[] = $state([]);
	let exploded = $state(false);

	function tapPart(solid: SolidPartId, part: PolyhedronPart) {
		activePart = part;
		const text = `${theSolid(solid)} tiene ${PART_COUNT_TEXT(solid, part)}.`;
		speak(text);
		if (!seenParts.includes(part)) seenParts = [...seenParts, part];
		if (seenParts.length === POLY_PARTS.length) ondone();
	}

	function tapRound(id: SolidPartId, total: number) {
		speak(describeSurfaces(id));
		if (!seenSolids.includes(id)) seenSolids = [...seenSolids, id];
		if (seenSolids.length === total) ondone();
	}

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
</script>

{#if widget.type === 'parts'}
	<div class="parts-demo">
		<div class="fig">
			<SolidPartsFigure solid={widget.solid} highlight={activePart} showAll={activePart !== null} seed={11} size="min(clamp(8rem, 42cqi, 15rem), 58cqb)" />
			<p class="name">{cap(SOLID_INFO_12[widget.solid].name)}</p>
		</div>
		<div class="controls">
			{#each POLY_PARTS as pt (pt.key)}
				{@const seen = seenParts.includes(pt.key)}
				<button class={['btn part-btn', { active: activePart === pt.key, seen }]} onclick={() => tapPart(widget.solid, pt.key)}>
					<span class="label">{pt.label}</span>
					<span class="count">{seen ? PART_COUNTS[widget.solid][pt.key] : '?'}</span>
				</button>
			{/each}
			{#if activePart}
				<p class="explain">
					{cap(theSolid(widget.solid))} tiene <b>{PART_COUNT_TEXT(widget.solid, activePart)}</b>.
				</p>
			{:else}
				<p class="explain hint">Toca cada botón para ver y contar.</p>
			{/if}
		</div>
	</div>
{:else if widget.type === 'surfaces'}
	<div class="surfaces-demo">
		{#each widget.solids as id, i (id)}
			{@const c = PART_COUNTS[id]}
			{@const seen = seenSolids.includes(id)}
			<button class={['btn round-card', { seen }]} onclick={() => tapRound(id, widget.solids.length)}>
				<SolidPartsFigure solid={id} highlight={seen ? 'caras' : null} showAll={seen} seed={i + 19} size="min(clamp(5.2rem, 22cqi, 9rem), 42cqb)" />
				<span class="card-name">{cap(SOLID_INFO_12[id].name)}</span>
				<span class={['card-detail', { hidden: !seen }]}>
					{pluralCount(c.caras, 'cara plana', 'caras planas')} · {pluralCount(c.superficies_curvas, 'superficie curva', 'superficies curvas')}
				</span>
			</button>
		{/each}
	</div>
{:else if widget.type === 'volume'}
	<div class="volume-demo">
		<div class="fig">
			<CubeStack l={widget.l} w={widget.w} h={widget.h} {exploded} showDims seed={29} size="min(clamp(9rem, 54cqi, 21rem), 62cqb)" />
		</div>
		<div class="controls">
			<button class="btn primary toggle" onclick={() => (exploded = !exploded)}>
				{#if exploded}
					{widget.h > 1 ? 'Juntar pisos' : 'Juntar filas'}
				{:else}
					{widget.h > 1 ? 'Separar pisos' : 'Separar filas'}
				{/if}
			</button>
			<p class="explain">{volumeBreakdown(widget.l, widget.w, widget.h)} cubos.</p>
		</div>
	</div>
{:else}
	<div class="euler-demo">
		{#each widget.solids as id, i (id)}
			{@const c = PART_COUNTS[id]}
			<div class="euler-card">
				<SolidPartsFigure solid={id} seed={i + 37} size="min(clamp(4.5rem, 18cqi, 7rem), 34cqb)" />
				<span class="card-name">{cap(SOLID_INFO_12[id].name)}</span>
				<span class="euler-eq">{c.caras} + {c.vertices} − {c.aristas} = <b>2</b></span>
			</div>
		{/each}
	</div>
{/if}

<style>
	.parts-demo,
	.volume-demo {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem 1.5rem;
	}
	.fig {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
	}
	.name {
		margin: 0;
		font-size: clamp(1rem, min(4cqi, 5.5cqb), 1.3rem);
		font-weight: 700;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		min-width: 11rem;
		max-width: 18rem;
	}
	.part-btn {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 44px;
		padding: 0.35rem 0.9rem;
		font-size: clamp(1rem, 3.8cqi, 1.25rem);
	}
	.part-btn.active {
		background: #ffe27a;
		border-width: 3.5px;
		font-weight: 700;
	}
	.part-btn.seen:not(.active) {
		background: #edf7ee;
	}
	.count {
		font-family: var(--digits);
		font-weight: 700;
		font-size: 1.25rem;
	}
	.explain {
		margin: 0;
		font-size: clamp(0.95rem, min(3.8cqi, 5cqb), 1.15rem);
		text-align: center;
		line-height: 1.2;
	}
	.hint {
		color: var(--pencil);
	}
	.toggle {
		min-height: 44px;
		font-size: clamp(1rem, 3.8cqi, 1.2rem);
		padding: 0.45rem 1.1rem;
	}
	.surfaces-demo,
	.euler-demo {
		width: 100%;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(0.4rem, 2cqi, 0.9rem);
		max-width: 44rem;
		align-items: stretch;
	}
	.round-card,
	.euler-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		padding: 0.45rem 0.35rem;
		min-height: 44px;
		overflow: hidden;
	}
	.round-card.seen {
		background: #fff9de;
		border-width: 3.5px;
	}
	.euler-card {
		background: #fff;
		border: 2.5px solid var(--ink);
		border-radius: 14px 18px 12px 16px / 16px 12px 18px 14px;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.card-name {
		font-size: clamp(0.9rem, min(3.5cqi, 4.8cqb), 1.15rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.1;
	}
	.card-detail,
	.euler-eq {
		font-size: clamp(0.75rem, min(3cqi, 4cqb), 0.95rem);
		text-align: center;
		line-height: 1.15;
	}
	.euler-eq {
		font-family: var(--digits);
	}
	.hidden {
		visibility: hidden;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.surfaces-demo,
		.euler-demo {
			grid-template-columns: 1fr;
			gap: 0.4rem;
		}
		.round-card,
		.euler-card {
			flex-direction: row;
			justify-content: flex-start;
			gap: 0.7rem;
			padding: 0.3rem 0.6rem;
		}
		.card-name,
		.card-detail,
		.euler-eq {
			text-align: left;
		}
	}
	@media (max-height: 500px) {
		.parts-demo,
		.volume-demo {
			flex-wrap: nowrap;
			gap: 0.4rem 1rem;
		}
		.controls {
			min-width: 9rem;
			gap: 0.35rem;
		}
		.part-btn {
			padding: 0.2rem 0.7rem;
		}
	}
</style>
