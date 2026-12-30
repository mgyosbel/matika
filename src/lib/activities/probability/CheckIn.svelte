<script lang="ts">
	import type { ProbabilityProblem } from '$lib/math/probability';
	import Practice from './Practice.svelte';

	let {
		problem,
		answer = $bindable(null),
		locked = false,
		showAsk = true
	}: {
		problem: ProbabilityProblem;
		answer?: number | null;
		locked?: boolean;
		showAsk?: boolean;
	} = $props();
</script>

<Practice {problem} support="independent" bind:answer reveal={false} {locked} {showAsk} />
