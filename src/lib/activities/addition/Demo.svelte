<script lang="ts">
	import Equation from './Equation.svelte';
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';
	import { speak } from '$lib/theme/narration';
	import type { AddDemo } from './activity';

	let { widget, ondone }: { widget: AddDemo; ondone: () => void } = $props();

	const TEN = 10;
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
		bond = (bond % (TEN - 1)) + 1;
		speak(`${bond} y ${TEN - bond}, ${TEN}.`);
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
		<Equation>{widget.a} + {widget.b} = {hops === small ? big + small : '?'}</Equation>
		{#if hops < small}
			<button class="btn primary" onclick={() => hop(big, small)}>Saltar +1</button>
		{/if}
	{:else if widget.type === 'bonds'}
		<TenFrame a={bond} b={TEN - bond} />
		<Equation>{bond} + {TEN - bond} = {TEN}</Equation>
		<button class="btn primary" onclick={nextBond}>Otro amigo</button>
	{:else}
		<TenFrame a={x} b={y} />
		<Equation>{x} + {y} = {x + y}</Equation>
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
	/* A short stage (a phone on its side): the picture, the sum and the button side by side. */
	@container (max-height: 320px) {
		.demo {
			flex-flow: row wrap;
			justify-content: center;
		}
	}
	.btn {
		font-size: 1.5rem;
		min-height: 48px;
		padding: 0.5rem 2rem;
	}
</style>
