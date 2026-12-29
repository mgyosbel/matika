<script lang="ts">
	import type { AddSameAnswer, AddSameProblem } from '$lib/math/fraction-add-same';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: AddSameProblem; answer?: AddSameAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk bind:answer />
