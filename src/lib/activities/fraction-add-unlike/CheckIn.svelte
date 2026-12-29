<script lang="ts">
	import type { AddUnlikeAnswer, AddUnlikeProblem } from '$lib/math/fraction-add-unlike';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: AddUnlikeProblem; answer?: AddUnlikeAnswer | null } = $props();
</script>

<Practice {problem} support="independent" reveal={false} locked={false} showAsk bind:answer />
