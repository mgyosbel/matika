<script lang="ts">
	import type { GraphProblem } from '$lib/math/graphs';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable<number | null>(null) }: { problem: GraphProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer reveal={false} locked={false} />
