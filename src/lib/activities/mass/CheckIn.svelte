<script lang="ts">
	import type { MassProblem } from '$lib/math/mass';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MassProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
