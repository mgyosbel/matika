<script lang="ts">
	import type { LongMulDemo } from './activity';
	import AreaParts from './AreaParts.svelte';
	import ColumnLong from './ColumnLong.svelte';
	import ColumnProduct from './ColumnProduct.svelte';
	import MulBlocks from './MulBlocks.svelte';

	let { widget: w }: { widget: LongMulDemo; ondone: () => void } = $props();
</script>

{#key w}
	{#if w.type === 'blocks'}
		<MulBlocks a={w.a} b={w.b} />
	{:else if w.type === 'area'}
		<AreaParts a={w.a} b={w.b} />
	{:else if w.type === 'long'}
		<ColumnLong a={w.a} b={w.b} reveal locked />
	{:else}
		<ColumnProduct a={w.a} b={w.b} reveal locked />
	{/if}
{/key}
