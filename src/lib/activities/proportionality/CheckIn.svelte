<script lang="ts">
	import type { ProportionalityAnswer, ProportionalityProblem } from '$lib/math/proportionality';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ProportionalityProblem; answer?: ProportionalityAnswer | null } = $props();
</script>

<Practice {problem} support="independent" showAsk={true} reveal={false} locked={false} bind:answer />
