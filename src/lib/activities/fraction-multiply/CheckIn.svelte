<script lang="ts">
	import type { MultiplyAnswer, MultiplyProblem } from '$lib/math/fraction-multiply';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MultiplyProblem; answer?: MultiplyAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk bind:answer />
