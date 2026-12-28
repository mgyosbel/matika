<script lang="ts">
	import type { AnyProblemsProblem } from './activity';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: AnyProblemsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
