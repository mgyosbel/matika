<script lang="ts">
	import type { CombinationsProblem } from '$lib/math/combinations';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CombinationsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
