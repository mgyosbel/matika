<script lang="ts">
	import type { LinesProblem } from '$lib/math/lines';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: LinesProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
