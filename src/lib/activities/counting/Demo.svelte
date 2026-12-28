<script lang="ts">
	import Counters from '$lib/widgets/Counters.svelte';
	import HundredChart from '$lib/widgets/HundredChart.svelte';
	import Pairs from '$lib/widgets/Pairs.svelte';
	import { speak } from '$lib/theme/narration';
	import type { CountDemo } from './activity';

	let { widget, ondone }: { widget: CountDemo; ondone: () => void } = $props();

	let paired = $state(false);

	function pair(n: number) {
		paired = true;
		speak(n % 2 ? `Sobra una. ${n} es impar.` : `No sobra ninguna. ${n} es par.`);
		ondone();
	}
</script>

{#if widget.type === 'count'}
	<Counters count={widget.count} thing={widget.thing} counter {ondone} />
{:else if widget.type === 'chart'}
	<HundredChart step={widget.step} />
{:else}
	<div class="pairs">
		<Pairs n={widget.n} {paired} />
		{#if paired}
			<p class="say">
				{widget.n % 2 ? `Sobra una: ${widget.n} es impar.` : `No sobra ninguna: ${widget.n} es par.`}
			</p>
		{:else}
			<button class="btn primary" onclick={() => pair(widget.n)}>Hacer parejas</button>
		{/if}
	</div>
{/if}

<style>
	.pairs {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
	}
	.pairs .btn {
		font-size: 1.5rem;
		padding: 0.6rem 2rem;
	}
	.say {
		margin: 0;
		font-size: 1.6rem;
	}
</style>
