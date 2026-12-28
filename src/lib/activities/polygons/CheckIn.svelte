<script lang="ts">
	import type { PolygonsProblem } from '$lib/math/polygons';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PolygonsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
