<script lang="ts">
	import type { MoneyAnswer, MoneyProblem } from '$lib/math/money';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MoneyProblem; answer?: MoneyAnswer | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
