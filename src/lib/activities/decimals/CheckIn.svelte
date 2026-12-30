<script lang="ts">
	import type { DecimalAnswer, DecimalProblem } from '$lib/math/decimals';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DecimalProblem; answer?: DecimalAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
