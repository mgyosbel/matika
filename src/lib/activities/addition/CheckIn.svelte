<script lang="ts">
	import type { AddProblem } from '$lib/math/addition';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: AddProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
