<script lang="ts">
	import type { ColumnProblem } from '$lib/math/column';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ColumnProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
