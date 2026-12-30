<script lang="ts">
	import type { SexagesimalProblem } from '$lib/math/sexagesimal';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: SexagesimalProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
