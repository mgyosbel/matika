<script lang="ts">
	import type { FractionAnswer, FractionProblem } from '$lib/math/fractions';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: FractionProblem; answer?: FractionAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
