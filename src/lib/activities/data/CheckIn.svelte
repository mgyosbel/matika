<script lang="ts">
	import type { DataProblem } from '$lib/math/data';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: DataProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
