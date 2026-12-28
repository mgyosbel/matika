<script lang="ts">
	import type { MeasureProblem } from '$lib/math/measure';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: MeasureProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
