<script lang="ts">
	import Equation from '../addition/Equation.svelte';
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';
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
	function nextFact() {
		fact = (fact + 1) % 4;
		speak(facts[fact].replace('−', 'menos').replace('+', 'más').replace('=', 'igual a'));
	}
</script>

<div class="demo">
	{#if widget.type === 'take'}
		<TenFrame a={widget.a} b={0} crossed={done} thing={widget.thing} />
		<Equation>{widget.a} − {widget.b} = {done === widget.b ? c : '?'}</Equation>
		{#if done < widget.b}
			<button class="btn primary" onclick={step}>Quitar uno</button>
		{/if}
	{:else if widget.type === 'back'}
		<NumberTrack from={widget.a} back hops={done} />
		<Equation>{widget.a} − {widget.b} = {done === widget.b ? c : '?'}</Equation>
		{#if done < widget.b}
			<button class="btn primary" onclick={step}>Saltar −1</button>
		{/if}
	{:else if widget.type === 'family'}
		<TenFrame a={c} b={widget.b} />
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
	/* A short stage (a phone on its side): the picture, the sum and the button side by side. */
	@container (max-height: 320px) {
		.demo {
			flex-flow: row wrap;
			justify-content: center;
		}
	}
	.pair {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: min(100%, 20rem, 36cqh);
	}
	.btn {
		font-size: 1.5rem;
		min-height: 48px;
		padding: 0.5rem 2rem;
	}
</style>
