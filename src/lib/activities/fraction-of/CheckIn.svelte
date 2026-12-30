<script lang="ts">
	import type { FractionOfProblem } from '$lib/math/fraction-of';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: FractionOfProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
