<script lang="ts">
	import type { PosProblem } from '$lib/math/position';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PosProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
