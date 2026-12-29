<script lang="ts">
	import type { DivisibilityDemo } from './activity';
	import Multiples from './Multiples.svelte';
	import Rects from './Rects.svelte';
	import RuleDigits from './RuleDigits.svelte';

	let { widget: w }: { widget: DivisibilityDemo; ondone: () => void } = $props();
</script>

{#key w}
	{#if w.type === 'multiples'}
		<Multiples n={w.n} upto={w.upto} mark={w.mark} />
	{:else if w.type === 'rects'}
		<Rects n={w.n} />
	{:else}
		<RuleDigits n={w.n} d={w.d} />
	{/if}
{/key}
