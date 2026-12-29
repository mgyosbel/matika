<script lang="ts">
	import type { InverseProblem } from '$lib/math/inverse';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: InverseProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
