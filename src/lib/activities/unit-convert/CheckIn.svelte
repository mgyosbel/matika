<script lang="ts">
	import type { UnitConvertProblem } from '$lib/math/unit-convert';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: UnitConvertProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
