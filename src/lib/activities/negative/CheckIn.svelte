<script lang="ts">
	import type { NegativeProblem } from '$lib/math/negative';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: NegativeProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer showAsk />
