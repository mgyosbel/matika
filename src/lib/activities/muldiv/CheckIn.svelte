<script lang="ts">
	import type { MulDivProblem } from './activity';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MulDivProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
