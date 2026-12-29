<script lang="ts">
	import type { LongMulProblem } from '$lib/math/long-multiplication';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: LongMulProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
