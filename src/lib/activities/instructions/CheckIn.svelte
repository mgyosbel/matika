<script lang="ts">
	import type { InstructionsProblem } from '$lib/math/instructions';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: InstructionsProblem; answer?: number | null } = $props();
</script>

<Practice {problem} support="independent" compact reveal={false} locked={false} bind:answer />
