<script lang="ts">
	import type { SymmetryProblem } from '$lib/math/symmetry';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: SymmetryProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
