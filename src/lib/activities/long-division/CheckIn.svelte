<script lang="ts">
	import type { LongDivProblem } from '$lib/math/long-division';
	import Practice from './Practice.svelte';

	let {
		problem,
		answer = $bindable<string | null>(null)
	}: { problem: LongDivProblem; answer?: string | null } = $props();
</script>

<Practice {problem} support="paper" bind:answer />
