<script lang="ts">
	import type { MixedAnswer, MixedProblem } from '$lib/math/mixed-numbers';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MixedProblem; answer?: MixedAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk bind:answer />
