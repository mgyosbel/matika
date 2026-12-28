<script lang="ts">
	import type { PowerDemo } from './activity';
	import Cube from './Cube.svelte';
	import Expand from './Expand.svelte';
	import Square from './Square.svelte';

	let { widget: w }: { widget: PowerDemo; ondone: () => void } = $props();
</script>

{#key w}
	{#if w.type === 'square'}
		<Square b={w.b} />
	{:else if w.type === 'cube'}
		<Cube b={w.b} />
	{:else}
		<Expand b={w.b} e={w.e} />
	{/if}
{/key}
