<script lang="ts">
	import type { SolidProblem } from '$lib/math/solids';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: SolidProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
