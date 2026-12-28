<script lang="ts">
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';
	import { speak } from '$lib/theme/narration';
	import type { AddDemo } from './activity';

	let { widget, ondone }: { widget: AddDemo; ondone: () => void } = $props();

	let hops = $state(0);
	let turned = $state(false);
	const big = $derived(widget.type === 'track' ? Math.max(widget.a, widget.b) : 0);
	const small = $derived(widget.type === 'track' ? Math.min(widget.a, widget.b) : 0);
	const x = $derived(widget.type === 'turn' ? (turned ? widget.b : widget.a) : 0);
	const y = $derived(widget.type === 'turn' ? (turned ? widget.a : widget.b) : 0);
	let bond = $state(1);

	function hop(from: number, by: number) {
		hops += 1;
		speak(String(from + hops));
		if (hops === by) ondone();
	}
	function nextBond() {
		bond = (bond % 9) + 1;
		speak(`${bond} y ${10 - bond}, diez.`);
	}
	function turn(a: number, b: number) {
		turned = !turned;
		speak(turned ? `${b} más ${a}, ${a + b}` : `${a} más ${b}, ${a + b}`);
	}
</script>

<div class="demo">
	{#if widget.type === 'frame'}
		<TenFrame a={widget.a} b={widget.b} thing={widget.thing} counter {ondone} />
	{:else if widget.type === 'track'}
		<NumberTrack from={big} {hops} />
		<p class="sum">{widget.a} + {widget.b} = {hops === small ? big + small : '?'}</p>
		{#if hops < small}
			<button class="btn primary" onclick={() => hop(big, small)}>Saltar +1</button>
		{/if}
	{:else if widget.type === 'bonds'}
		<TenFrame a={bond} b={10 - bond} />
		<p class="sum">{bond} + {10 - bond} = 10</p>
		<button class="btn primary" onclick={nextBond}>Otro amigo</button>
	{:else}
		<TenFrame a={x} b={y} />
		<p class="sum">{x} + {y} = {x + y}</p>
		<button class="btn primary" onclick={() => turn(widget.a, widget.b)}>Dar la vuelta</button>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		width: 100%;
	}
	.sum {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(2rem, 8vw, 3rem);
		font-weight: 700;
	}
	.btn {
		font-size: 1.5rem;
		min-height: 48px;
		padding: 0.5rem 2rem;
	}
</style>
