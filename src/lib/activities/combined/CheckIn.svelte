<script lang="ts">
	import type { CombinedProblem } from './activity';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CombinedProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
