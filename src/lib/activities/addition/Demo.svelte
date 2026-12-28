<script lang="ts">
	import Equation from '$lib/widgets/Equation.svelte';
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';
	import TenFrames from '$lib/widgets/TenFrames.svelte';
	import { makeTen } from '$lib/math/addition';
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
	/** Making ten: 0 = the two numbers, 1 = the ten completed, 2 = the rest added. */
	let moved = $state(0);
	let near = $state(false);

	function makeTenMove(a: number, b: number) {
		const { big, need, rest } = makeTen({ a, b });
		moved += 1;
		speak(moved === 1 ? `${big} más ${need}, 10.` : `10 más ${rest}, ${a + b}.`);
		if (moved === 2) ondone();
	}
	function oneMore(a: number) {
		near = !near;
		speak(near ? `${a} más ${a + 1}, ${2 * a + 1}` : `${a} más ${a}, ${2 * a}`);
	}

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
		{#if widget.a + widget.b > 10}
			<TenFrames a={widget.a} b={widget.b} thing={widget.thing} counter {ondone} />
		{:else}
			<TenFrame a={widget.a} b={widget.b} thing={widget.thing} counter {ondone} />
		{/if}
	{:else if widget.type === 'track'}
		<NumberTrack from={big} to={big + small > 10 ? 20 : 10} {hops} />
		<Equation>{widget.a} + {widget.b} = {hops === small ? big + small : '?'}</Equation>
		{#if hops < small}
			<button class="btn primary" onclick={() => hop(big, small)}>Saltar +1</button>
		{/if}
	{:else if widget.type === 'bonds'}
		<TenFrame a={bond} b={TEN - bond} />
		<Equation>{bond} + {TEN - bond} = {TEN}</Equation>
		<button class="btn primary" onclick={nextBond}>Otro amigo</button>
	{:else if widget.type === 'make-ten'}
		{@const m = makeTen(widget)}
		<TenFrames a={m.big} b={m.small} />
		<Equation>{widget.a} + {widget.b} = {moved === 2 ? widget.a + widget.b : '?'}</Equation>
		<div class="moves">
			{#if moved >= 1}<Equation known>{m.big} + {m.need} = 10</Equation>{/if}
			{#if moved === 2}<Equation known>10 + {m.rest} = {widget.a + widget.b}</Equation>{/if}
		</div>
		{#if moved === 0}
			<button class="btn primary" onclick={() => makeTenMove(widget.a, widget.b)}>Completar la decena</button>
		{:else if moved === 1}
			<button class="btn primary" onclick={() => makeTenMove(widget.a, widget.b)}>Sumar lo que queda</button>
		{/if}
	{:else if widget.type === 'doubles'}
		<TenFrames a={widget.a} b={near ? widget.a + 1 : widget.a} />
		<Equation>{widget.a} + {near ? widget.a + 1 : widget.a} = {near ? 2 * widget.a + 1 : 2 * widget.a}</Equation>
		<button class="btn primary" onclick={() => oneMore(widget.a)}>{near ? 'El doble' : 'Uno más'}</button>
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
	.moves {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 2rem;
	}
	.demo :global(.ten-frames) {
		width: min(100%, 36rem, 70vh);
	}
	.btn {
		font-size: 1.5rem;
		min-height: 48px;
		padding: 0.5rem 2rem;
	}
</style>
