<script lang="ts">
	import type { LongMulDemo } from './activity';
	import ColumnProduct from './ColumnProduct.svelte';
	import MulBlocks from './MulBlocks.svelte';

	let { widget: w }: { widget: LongMulDemo; ondone: () => void } = $props();
</script>

{#key w}
	{#if w.type === 'blocks'}
		<MulBlocks a={w.a} b={w.b} />
	{:else}
		<ColumnProduct a={w.a} b={w.b} reveal locked />
	{/if}
{/key}
