<script lang="ts">
	import BaseTenBlocks from '$lib/widgets/BaseTenBlocks.svelte';
	import ColumnSubtraction from '$lib/widgets/ColumnSubtraction.svelte';
	import type { SubtractionDemo } from './activity';

	let { widget, ondone }: { widget: SubtractionDemo; ondone: () => void } = $props();
</script>

{#if widget.type === 'blocks'}
	<BaseTenBlocks minuend={widget.minuend} subtrahend={widget.subtrahend} {ondone} />
{:else}
	<ColumnSubtraction minuend={widget.minuend} subtrahend={widget.subtrahend} reveal locked />
{/if}
