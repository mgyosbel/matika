<script lang="ts">
	import type { CheckInProps } from '$lib/engine/view';
	import type { DecimalAddSubAnswer, DecimalAddSubProblem } from '$lib/math/decimal-add-sub';
	import Practice from './Practice.svelte';

	let { problem, answer, phase, onchange }: CheckInProps<DecimalAddSubProblem, DecimalAddSubAnswer> = $props();
</script>

<Practice {problem} work={null} {answer} {phase} support="independent" {onchange} />
