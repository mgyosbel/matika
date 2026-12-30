<script lang="ts">
	import type { CompareDecimalAnswer, CompareDecimalProblem } from '$lib/math/compare-decimals';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CompareDecimalProblem; answer?: CompareDecimalAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk={true} bind:answer />
