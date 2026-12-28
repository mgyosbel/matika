<script lang="ts">
	import Parts from '$lib/activities/measure/Parts.svelte';

	/**
	 * A jug or a bucket with `marks` equal marks up to its top line, filled up to `filled` of them.
	 * `labels` gives the words beside each mark (index 0 is the lowest), null for none.
	 */
	let { kind, marks, filled, labels }: { kind: 'jug' | 'bucket'; marks: number; filled: number; labels: (string | null)[] } = $props();

	const BOTTOM = 200;
	const TOP = 50;
	const X0 = 60;
	const X1 = 150;
	const y = (i: number) => BOTTOM - ((BOTTOM - TOP) * i) / marks;
	const level = $derived(y(filled));
	const outline = $derived(
		kind === 'jug'
			? `M${X0} 20 L${X1 + 14} 20 L${X1} 40 L${X1} ${BOTTOM} L${X0} ${BOTTOM} Z`
			: `M${X0 - 8} 24 L${X1 + 8} 24 L${X1} ${BOTTOM} L${X0} ${BOTTOM} Z`
	);
	const extra = $derived(kind === 'jug' ? `M${X0} 60 C${X0 - 40} 60 ${X0 - 40} 150 ${X0} 150` : `M${X0 - 8} 24 C${X0 - 8} -20 ${X1 + 8} -20 ${X1 + 8} 24`);
	const water = $derived(filled > 0 ? `M${X0 + 2} ${level} L${X1 - 2} ${level} L${X1 - 2} ${BOTTOM - 2} L${X0 + 2} ${BOTTOM - 2} Z` : '');
</script>

<svg viewBox="10 -10 250 220" role="img" aria-label={kind === 'jug' ? 'Jarra con agua' : 'Cubo con agua'}>
	{#if water}<Parts parts={[{ d: water, fill: '#7fb3f0' }]} seed={5} width={1} />{/if}
	<Parts parts={[{ d: outline }, { d: extra }]} seed={3} width={2.5} />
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
