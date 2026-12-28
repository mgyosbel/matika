<script lang="ts">
	import { sideText, sideValue } from '$lib/math/equality';
	import Equation from '$lib/widgets/Equation.svelte';
	import type { EqDemo } from './activity';
	import Balance from './Balance.svelte';

	let { widget: w }: { widget: EqDemo; ondone: () => void } = $props();
	const blank = $derived([w.left, w.right].some((s) => s.a === null || (s.op !== undefined && s.b === null)));
	/** With a blank, the equality is given (the balanza stays level); otherwise it is written only when true. */
	const equal = $derived(blank || sideValue(w.left) === sideValue(w.right));
</script>

<div class="demo">
	<Balance left={w.left} right={w.right} />
	{#if equal}
		<Equation>{sideText(w.left)} = {sideText(w.right)}</Equation>
	{:else}
		<p class="not">{sideText(w.left)} y {sideText(w.right)} no valen lo mismo.</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	.not {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.3rem, 6cqi, 2rem);
		font-weight: 700;
	}
</style>
