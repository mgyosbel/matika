<script lang="ts">
	import type { AreaProblem } from '$lib/math/area';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: AreaProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
