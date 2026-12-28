<script lang="ts">
	import type { SubProblem } from '$lib/math/subtraction10';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: SubProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
