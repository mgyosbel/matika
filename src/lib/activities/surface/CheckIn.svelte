<script lang="ts">
	import type { SurfaceProblem } from '$lib/math/surface';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: SurfaceProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" bind:answer showAsk={false} />
