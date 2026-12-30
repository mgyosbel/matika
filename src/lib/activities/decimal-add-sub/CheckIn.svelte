<script lang="ts">
	import type { DecimalAddSubAnswer, DecimalAddSubProblem } from '$lib/math/decimal-add-sub';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DecimalAddSubProblem; answer?: DecimalAddSubAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk={true} bind:answer />
