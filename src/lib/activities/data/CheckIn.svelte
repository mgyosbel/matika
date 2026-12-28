<script lang="ts">
	import type { DataOrChartProblem } from './activity';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DataOrChartProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
