<script lang="ts">
	import type { ChanceProblem } from '$lib/math/chance';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ChanceProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
