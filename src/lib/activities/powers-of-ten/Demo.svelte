<script lang="ts">
	import type { PowersDemo } from './activity';
	import PlaceChart from './PlaceChart.svelte';

	let { widget: w }: { widget: PowersDemo; ondone: () => void } = $props();
</script>

{#key w}
	<PlaceChart n={w.n} k={w.k} op={w.op} />
{/key}
