<script lang="ts">
	import Parts from '$lib/activities/measure/Parts.svelte';

	/** 1 m as 10 tiras of 10 cm: the first `filled` tiras drawn, the rest dashed. `numbers` counts by tens below; `cm` says 1 m = 100 cm. */
	let { filled, numbers = false, cm = true }: { filled: number; numbers?: boolean; cm?: boolean } = $props();

	const W = 44;
	const H = 30;
	const strips = Array.from({ length: 10 }, (_, i) => i);
	const rect = (x: number) => `M${x} 0 L${x + W} 0 L${x + W} ${H} L${x} ${H} Z`;
</script>

<svg viewBox="-14 -26 {10 * W + 28} {H + 58}" role="img" aria-label="1 metro: {filled * 10} cm">
	<line x1="0" y1="-14" x2={10 * W} y2="-14" class="m" />
	<line x1="0" y1="-20" x2="0" y2="-8" class="m" />
	<line x1={10 * W} y1="-20" x2={10 * W} y2="-8" class="m" />
	<text x={5 * W} y="-18" text-anchor="middle" class="label">{cm ? '1 m = 100 cm' : '1 m'}</text>
	{#each strips as i (i)}
		{#if i < filled}
			<Parts parts={[{ d: rect(i * W), fill: i % 2 ? '#7fb3f0' : '#f5c542' }]} seed={i * 5 + 1} width={1.6} />
			<text x={i * W + W / 2} y={H / 2 + 5} text-anchor="middle" class="ten">10</text>
		{:else}
			<rect x={i * W} y="0" width={W} height={H} class="empty" />
		{/if}
	{/each}
	{#if numbers}
		{#each Array.from({ length: 11 }, (_, i) => i) as i (i)}
			<text x={i * W} y={H + 20} text-anchor="middle" class={['num', { on: i === filled }]}>{i * 10}</text>
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.m {
		stroke: var(--ink, #222);
		stroke-width: 2;
	}
	.label {
		font-size: 14px;
		fill: var(--ink, #222);
	}
	.empty {
		fill: none;
		stroke: #8a8f99;
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
	}
	.ten {
		font-family: var(--digits);
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.num {
		font-family: var(--digits);
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.num.on {
		fill: #c0392b;
		font-size: 16px;
	}
</style>
