<script lang="ts">
	import type { CircleProblem } from '$lib/math/circle';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CircleProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
