<script lang="ts">
	import type { TablesProblem } from '$lib/math/tables';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: TablesProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
