<script lang="ts">
	import Equation from '$lib/widgets/Equation.svelte';
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';
	import TenFrames from '$lib/widgets/TenFrames.svelte';
	import { crossTen } from '$lib/math/subtraction10';
	import { speak } from '$lib/theme/narration';
	import type { SubDemo } from './activity';

	let { widget, ondone }: { widget: SubDemo; ondone: () => void } = $props();

	let done = $state(0);
	let fact = $state(0);
	const c = $derived(widget.a - widget.b);
	const facts = $derived([
		`${c} + ${widget.b} = ${widget.a}`,
		`${widget.b} + ${c} = ${widget.a}`,
		`${widget.a} − ${widget.b} = ${c}`,
		`${widget.a} − ${c} = ${widget.b}`
	]);

	function step() {
		done += 1;
		if (widget.type === 'back') speak(String(widget.a - done));
		else speak(done === widget.b ? `Quedan ${c}.` : String(done));
		if (done === widget.b) ondone();
	}
	/** Crossing back: 0 = nothing taken, 1 = down to 10, 2 = the rest taken. */
	let moved = $state(0);
	function crossMove(a: number, b: number) {
		const { down, rest } = crossTen({ a, b });
		moved += 1;
		speak(moved === 1 ? `${a} menos ${down}, 10.` : `10 menos ${rest}, ${a - b}.`);
		if (moved === 2) ondone();
	}
	function nextFact() {
		fact = (fact + 1) % 4;
		speak(facts[fact].replace('−', 'menos').replace('+', 'más').replace('=', 'igual a'));
	}
</script>

<div class="demo">
	{#if widget.type === 'take'}
		{#if widget.a > 10}
			<TenFrames a={widget.a} b={0} crossed={done} thing={widget.thing} />
		{:else}
			<TenFrame a={widget.a} b={0} crossed={done} thing={widget.thing} />
		{/if}
		<Equation>{widget.a} − {widget.b} = {done === widget.b ? c : '?'}</Equation>
		{#if done < widget.b}
			<button class="btn primary" onclick={step}>Quitar uno</button>
		{/if}
	{:else if widget.type === 'back'}
		<NumberTrack from={widget.a} to={widget.a > 10 ? 20 : 10} back hops={done} />
		<Equation>{widget.a} − {widget.b} = {done === widget.b ? c : '?'}</Equation>
		{#if done < widget.b}
			<button class="btn primary" onclick={step}>Saltar −1</button>
		{/if}
	{:else if widget.type === 'cross'}
		{@const m = crossTen(widget)}
		<TenFrames a={widget.a} b={0} crossed={moved === 0 ? 0 : moved === 1 ? m.down : widget.b} />
		<Equation>{widget.a} − {widget.b} = {moved === 2 ? c : '?'}</Equation>
		<div class="moves">
			{#if moved >= 1}<Equation known>{widget.a} − {m.down} = 10</Equation>{/if}
			{#if moved === 2}<Equation known>10 − {m.rest} = {c}</Equation>{/if}
		</div>
		{#if moved === 0}
			<button class="btn primary" onclick={() => crossMove(widget.a, widget.b)}>Bajar al 10</button>
		{:else if moved === 1}
			<button class="btn primary" onclick={() => crossMove(widget.a, widget.b)}>Quitar lo que queda</button>
		{/if}
	{:else if widget.type === 'family'}
		{#if widget.a > 10}<TenFrames a={c} b={widget.b} />{:else}<TenFrame a={c} b={widget.b} />{/if}
		<Equation>{facts[fact]}</Equation>
		<button class="btn primary" onclick={nextFact}>Otra cuenta</button>
	{:else}
		<div class="pair">
			<TenFrame a={widget.a} b={0} />
			<TenFrame a={0} b={widget.b} />
		</div>
		<Equation>{widget.a} − {widget.b} = {c}</Equation>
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
	.pair {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: min(100%, 14rem);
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
