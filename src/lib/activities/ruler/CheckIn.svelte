<script lang="ts">
	import type { LengthProblem } from '$lib/math/length';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: LengthProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
