<script lang="ts">
	import type { StatsSummaryProblem } from '$lib/math/stats-summary';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable<number | null>(null) }: { problem: StatsSummaryProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer reveal={false} locked={false} />
