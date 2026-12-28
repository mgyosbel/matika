<script lang="ts">
	import type { ProblemsProblem } from './activity';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ProblemsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
