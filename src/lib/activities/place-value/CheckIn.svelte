<script lang="ts">
	import type { PlaceProblem } from '$lib/math/place-value';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PlaceProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
