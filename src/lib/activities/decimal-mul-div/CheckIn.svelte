<script lang="ts">
	import type { DecimalMulDivAnswer, DecimalMulDivProblem } from '$lib/math/decimal-mul-div';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DecimalMulDivProblem; answer?: DecimalMulDivAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk={true} bind:answer />
