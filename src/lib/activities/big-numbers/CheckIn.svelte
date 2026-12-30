<script lang="ts">
	import type { BigNumberProblem } from '$lib/math/big-numbers';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: BigNumberProblem; answer?: string | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer showAsk />
