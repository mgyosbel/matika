<script lang="ts">
	import type { SolidPartsProblem } from '$lib/math/solid-parts';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: SolidPartsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
