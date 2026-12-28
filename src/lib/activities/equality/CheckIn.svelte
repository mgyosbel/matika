<script lang="ts">
	import type { EqProblem } from '$lib/math/equality';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: EqProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
