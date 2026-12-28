<script lang="ts">
	import Parts from '$lib/activities/measure/Parts.svelte';
	import { markY, VESSEL, vesselShape, waterPath, type VesselKind } from './layout';

	/**
	 * A jug or a bucket with `marks` equal marks up to its top line, filled up to `filled` of them.
	 * `labels` gives the words beside each mark (index 0 is the lowest), null for none.
	 */
	let { kind, marks, filled, labels }: { kind: VesselKind; marks: number; filled: number; labels: (string | null)[] } = $props();

	const shape = $derived(vesselShape(kind));
	const water = $derived(waterPath(kind, marks, filled));
	const y = (i: number) => markY(marks, i);
	const X1 = VESSEL.X1;
</script>

<svg viewBox="10 -10 250 220" role="img" aria-label={kind === 'jug' ? 'Jarra con agua' : 'Cubo con agua'}>
	{#if water}<Parts parts={[{ d: water, fill: '#7fb3f0' }]} seed={5} width={1} />{/if}
	<Parts parts={[{ d: shape.outline }, { d: shape.handle }]} seed={3} width={2.5} />
	{#each Array.from({ length: marks }, (_, i) => i + 1) as i (i)}
		<line x1={X1 - 22} y1={y(i)} x2={X1} y2={y(i)} class="mark" />
		{#if labels[i - 1]}<text x={X1 + 8} y={y(i) + 5} class="label">{labels[i - 1]}</text>{/if}
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.mark {
		stroke: var(--ink, #222);
		stroke-width: 3;
	}
	.label {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
</style>
