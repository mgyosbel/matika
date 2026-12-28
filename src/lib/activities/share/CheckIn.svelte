<script lang="ts">
	import type { ShareProblem } from '$lib/math/share';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: ShareProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
