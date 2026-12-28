<script lang="ts">
	import type { CompareProblem } from '$lib/math/compare';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CompareProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
