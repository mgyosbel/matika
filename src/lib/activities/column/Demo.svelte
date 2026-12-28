<script lang="ts">
	import ColumnSum from '$lib/widgets/ColumnSum.svelte';
	import type { ColumnDemo } from './activity';
	import JoinBlocks from './JoinBlocks.svelte';

	let { widget: w, ondone }: { widget: ColumnDemo; ondone: () => void } = $props();
</script>

{#key w}
	{#if w.type === 'blocks'}
		<JoinBlocks op={w.op} a={w.a} b={w.b} steps {ondone} />
	{:else}
		<ColumnSum op={w.op} a={w.a} b={w.b} carry={!!w.carryRow} reveal locked />
	{/if}
{/key}
