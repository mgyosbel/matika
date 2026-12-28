<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isChartProblem } from '$lib/math/charts';
	import type { DataOrChartProblem } from './activity';
	import ChartPractice from './ChartPractice.svelte';
	import TallyPractice from './TallyPractice.svelte';

	let {
		problem,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: DataOrChartProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();
</script>

{#if isChartProblem(problem)}
	<ChartPractice {problem} {support} bind:answer {reveal} {locked} {compact} />
{:else}
	<TallyPractice {problem} {support} bind:answer {reveal} {locked} {compact} />
{/if}
