<script lang="ts">
	import type { DurationProblem } from '$lib/math/duration';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DurationProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
