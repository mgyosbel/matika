<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import type { RegroupingMarks, SubtractionProblem } from '$lib/math/subtraction';
	import ColumnSubtraction from '$lib/widgets/ColumnSubtraction.svelte';
	import PaperAnswer from '$lib/widgets/PaperAnswer.svelte';

	let {
		problem,
		support,
		answer = $bindable(null),
		work = $bindable({ crossed: [], reduced: {} }),
		reveal,
		locked
	}: {
		problem: SubtractionProblem;
		support: Support;
		answer?: number | null;
		work?: RegroupingMarks;
		reveal: boolean;
		locked: boolean;
	} = $props();
</script>

{#if support === 'paper' && !reveal}
	<PaperAnswer {problem} bind:answer {locked} />
{:else}
	<ColumnSubtraction minuend={problem.minuend} subtrahend={problem.subtrahend} bind:answer bind:marks={work} {reveal} {locked} />
{/if}
