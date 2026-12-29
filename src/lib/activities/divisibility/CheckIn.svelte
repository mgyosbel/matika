<script lang="ts">
	import type { DivisibilityAnswer, DivisibilityProblem } from '$lib/math/divisibility';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DivisibilityProblem; answer?: DivisibilityAnswer | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
