<script lang="ts">
	import { formatNumber, type SubtractionProblem } from '$lib/math/subtraction';
	import Keypad from './Keypad.svelte';

	let {
		problem,
		answer = $bindable(null),
		locked = false
	}: { problem: SubtractionProblem; answer?: number | null; locked?: boolean } = $props();

	let typed = $state('');
	const maxLen = String(problem.minuend).length;

	$effect(() => {
		answer = typed === '' ? null : Number(typed);
	});

	function key(k: string) {
		if (locked) return;
		if (k === '⌫') typed = typed.slice(0, -1);
		else if (typed.length < maxLen) typed += k;
	}
</script>

<div class="paper">
	<div class="card">
		<div class="note">✏️ En tu cuaderno</div>
		<div class="sum">
			{formatNumber(problem.minuend)} − {formatNumber(problem.subtrahend)} = <span class="box">{typed}</span>
		</div>
	</div>
	{#if !locked}<Keypad onkey={key} />{/if}
</div>

<style>
	.paper {
		display: flex;
		gap: calc(var(--cell) * 2);
		align-items: center;
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.note {
		color: var(--pencil);
		font-size: 1.2rem;
	}
	.sum {
		font-family: var(--digits);
		font-size: 3rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.box {
		display: inline-block;
		min-width: 2.4em;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
	}
</style>
