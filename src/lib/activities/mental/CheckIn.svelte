<script lang="ts">
	import type { MentalProblem } from '$lib/math/mental';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MentalProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
