<script lang="ts">
	import type { MoneyProblem } from '$lib/math/money';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MoneyProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
