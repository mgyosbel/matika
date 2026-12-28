<script lang="ts">
	import type { ShapeProblem } from '$lib/math/shapes';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ShapeProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
