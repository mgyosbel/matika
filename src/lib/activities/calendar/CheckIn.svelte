<script lang="ts">
	import type { CalendarProblem } from '$lib/math/calendar';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: CalendarProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer />
