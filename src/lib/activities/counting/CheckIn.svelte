<script lang="ts">
	import type { CountProblem } from '$lib/math/counting';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CountProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
