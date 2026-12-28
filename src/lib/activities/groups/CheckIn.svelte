<script lang="ts">
	import type { GroupsProblem } from '$lib/math/groups';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: GroupsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
