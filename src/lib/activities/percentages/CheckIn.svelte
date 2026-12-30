<script lang="ts">
	import type { PercentageAnswer, PercentageProblem } from '$lib/math/percentages';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PercentageProblem; answer?: PercentageAnswer | null } = $props();
</script>

<Practice {problem} support="independent" showAsk={true} reveal={false} locked={false} bind:answer />
