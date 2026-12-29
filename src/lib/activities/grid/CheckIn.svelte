<script lang="ts">
	import type { GridProblem } from '$lib/math/grid';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: GridProblem; answer?: string | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
