<script lang="ts">
	import type { CompareFractionProblem } from '$lib/math/compare-fractions';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CompareFractionProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
