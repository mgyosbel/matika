<script lang="ts">
	import type { RoundProblem } from '$lib/math/rounding';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: RoundProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
