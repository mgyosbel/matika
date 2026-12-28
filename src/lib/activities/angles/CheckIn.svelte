<script lang="ts">
	import type { AnglesProblem } from '$lib/math/angles';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: AnglesProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact bind:answer />
