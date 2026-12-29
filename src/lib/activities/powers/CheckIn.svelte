<script lang="ts">
	import type { PowerProblem } from '$lib/math/powers';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PowerProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
