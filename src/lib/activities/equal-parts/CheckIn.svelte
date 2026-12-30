<script lang="ts">
	import type { EqualPartsProblem } from '$lib/math/equal-parts';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: EqualPartsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} bind:answer />
