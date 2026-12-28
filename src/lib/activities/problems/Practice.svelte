<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isTwoStep, type AnyProblemsProblem } from './activity';
	import OneStepPractice from './OneStepPractice.svelte';
	import TwoStepPractice from './TwoStepPractice.svelte';

	let {
		problem,
		support,
		answer = $bindable(null),
		work = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: AnyProblemsProblem;
		support: Support;
		answer?: number | null;
		work?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();
</script>

{#if isTwoStep(problem)}
	<TwoStepPractice {problem} {support} bind:answer bind:work {reveal} {locked} />
{:else}
	<OneStepPractice {problem} {support} bind:answer {reveal} {locked} />
{/if}
