<script lang="ts">
	import type { PatternProblem } from '$lib/math/patterns';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PatternProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
