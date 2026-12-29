<script lang="ts">
	import type { PowersProblem } from '$lib/math/powers-of-ten';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: PowersProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
