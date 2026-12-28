<script lang="ts">
	import type { PerimeterProblem } from '$lib/math/perimeter';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PerimeterProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
