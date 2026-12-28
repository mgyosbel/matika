<script lang="ts">
	import type { ClockProblem, Hands } from '$lib/math/clock';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ClockProblem; answer?: Hands | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
