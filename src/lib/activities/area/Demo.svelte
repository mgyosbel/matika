<script lang="ts">
	import { panelAria, panelCaption, type AreaDemo, type AreaPanel } from './activity';
	import Picture from './Picture.svelte';

	let { widget }: { widget: AreaDemo; ondone: () => void } = $props();

	const count = $derived(widget.panels.length);
	const size = $derived(count === 1 ? 'clamp(10rem, 50cqi, 24rem)' : `clamp(7.5rem, ${Math.floor(88 / count)}cqi - 1.25rem, 19rem)`);

	function propsFor(p: AreaPanel) {
		if (p.kind === 'area' || p.kind === 'perimeter') return { mode: p.kind, pts: p.pts, unit: p.unit };
		if (p.kind === 'rect') return { mode: 'rect' as const, base: p.base, height: p.height, unit: p.unit, showGrid: p.showGrid };
		if (p.kind === 'square') return { mode: 'square' as const, side: p.side, unit: p.unit, showGrid: p.showGrid };
		return { mode: 'triangle' as const, base: p.base, height: p.height, style: p.style, unit: p.unit };
	}
</script>

<div class="row" style:--count={count}>
	{#each widget.panels as p, i (i)}
		<figure>
			<Picture {...propsFor(p)} seed={i + 5} {size} tall="100cqb - 4.5rem" ariaLabel={panelAria(p)} />
			<figcaption aria-label={panelAria(p)}>{panelCaption(p)}</figcaption>
		</figure>
	{/each}
</div>

<style>
	.row {
		display: flex;
		flex-wrap: nowrap;
		align-items: flex-start;
		justify-content: center;
		gap: 0.75rem 1.5rem;
		width: 100%;
	}
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		max-width: calc(100cqi / var(--count) - 1rem);
	}
	figcaption {
		font-size: clamp(0.95rem, 3cqi, 1.2rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.25;
	}
</style>
