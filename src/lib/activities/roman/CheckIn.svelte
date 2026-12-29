<script lang="ts">
	import type { RomanProblem } from '$lib/math/roman';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: RomanProblem; answer?: string | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer showAsk />
