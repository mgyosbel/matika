<script lang="ts">
	import { formatNumber, type SubtractionProblem } from '$lib/math/subtraction';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';

	let {
		problem,
		answer = $bindable(null),
		locked = false
	}: { problem: SubtractionProblem; answer?: number | null; locked?: boolean } = $props();
</script>

<NumberEntry
	note="✏️ En tu cuaderno"
	text="{formatNumber(problem.minuend)} − {formatNumber(problem.subtrahend)} ="
	maxLength={String(problem.minuend).length}
	bind:answer
	{locked}
/>
