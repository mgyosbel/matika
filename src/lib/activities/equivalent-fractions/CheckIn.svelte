<script lang="ts">
	import type { EquivalentFractionAnswer, EquivalentFractionProblem } from '$lib/math/equivalent-fractions';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: EquivalentFractionProblem; answer?: EquivalentFractionAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
