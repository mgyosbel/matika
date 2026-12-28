<script lang="ts">
	import type { SketchPath } from './rough';

	let { paths }: { paths: SketchPath[] } = $props();
</script>

{#each paths as p, i (i)}
	<path d={p.d} stroke={p.stroke} stroke-width={p.strokeWidth} fill={p.fill ?? 'none'} stroke-linecap="round" />
{/each}
