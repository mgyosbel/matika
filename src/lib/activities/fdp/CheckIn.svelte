<script lang="ts">
	import type { FdpAnswer, FdpProblem } from '$lib/math/fdp';
	import Practice from './Practice.svelte';

	let { problem, answer = $bindable(null) }: { problem: FdpProblem; answer?: FdpAnswer | null } = $props();
</script>

<Practice {problem} support="independent" showAsk={true} reveal={false} locked={false} bind:answer />
