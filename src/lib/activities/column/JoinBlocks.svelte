<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { placeCount, placesText } from '$lib/math/place-value';
	import PlaceBlocks from '$lib/widgets/PlaceBlocks.svelte';
	import { carries, tensOf, unitsOf, type ColumnOp } from '$lib/math/column';

	/**
	 * a and b as tens rods and unit cubes. With `steps`, two buttons join b's units, then its tens, into a
	 * (or take them away from a) and ondone fires at the end; without, it just shows the two numbers.
	 * When the joined units pass 9 (S5), a middle button changes 10 of them for 1 ten.
	 */
	let {
		op,
		a,
		b,
		steps = false,
		labels = true,
		ondone = () => {}
	}: { op: ColumnOp; a: number; b: number; steps?: boolean; labels?: boolean; ondone?: () => void } = $props();

	// svelte-ignore state_referenced_locally
	const [at, au, bt, bu] = [tensOf(a), unitsOf(a), tensOf(b), unitsOf(b)];
	/** Units first, then tens; a place b doesn't have is skipped. */
	// svelte-ignore state_referenced_locally
	const stages = [bu > 0 && 'unidades', carries(op, a, b) && 'cambio', bt > 0 && 'decenas'].filter((x): x is string => !!x);
	let phase = $state(0);
	const moved = (place: string) => stages.indexOf(place) > -1 && stages.indexOf(place) < phase;

	const moveBy = (k: number) => (op === '+' ? k : -k);
	const swapped = $derived(moved('cambio') ? 1 : 0);
	const top = $derived({
		tens: at + swapped + (moved('decenas') ? moveBy(bt) : 0),
		units: au + (moved('unidades') ? moveBy(bu) : 0) - 10 * swapped
	});
	const rest = $derived({ tens: moved('decenas') ? 0 : bt, units: moved('unidades') ? 0 : bu });
	const verb = $derived(op === '+' ? 'Juntar' : 'Quitar');
	const taken = $derived([rest.tens && placeCount(rest.tens, 1), rest.units && placeCount(rest.units, 0)].filter((x) => x).join(' y '));

	function next() {
		phase += 1;
		const v = top.tens * 10 + top.units;
		if (phase === stages.length) {
			speak(`${placesText([top.units, top.tens])}. ¡Son ${v}!`);
			ondone();
		} else speak(placesText([top.units, top.tens]));
	}
</script>

{#snippet group(g: { tens: number; units: number })}
	<div class="group">
		{#key g}
			<PlaceBlocks tens={g.tens} units={g.units} labels={false} compact />
		{/key}
		{#if labels}
			<p class="label">
				{#if g.tens}<b class="tens">{placeCount(g.tens, 1)}</b>{/if}{#if g.tens && g.units}{' y '}{/if}{#if g.units}<b class="units">
						{placeCount(g.units, 0)}
					</b>{/if}
			</p>
		{/if}
	</div>
{/snippet}

<div class="join">
	<div class="row">
		{@render group(top)}
		{#if op === '+' && (rest.tens || rest.units)}
			<span class="sign" aria-hidden="true">+</span>
			{@render group(rest)}
		{/if}
	</div>
	{#if op === '-' && taken}
		<p class="take">Quitamos {taken}</p>
	{/if}
	{#if steps && phase < stages.length}
		<button class="btn primary" onclick={next}>
			{stages[phase] === 'cambio' ? 'Cambiar 10 unidades por 1 decena' : `${verb} las ${stages[phase]}`}
		</button>
	{:else if steps}
		<p class="take">¡Son {top.tens * 10 + top.units}!</p>
	{/if}
</div>

<style>
	.join {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		max-width: 100%;
	}
	/* Small enough that both numbers stay on one row, and short screens keep the Keypad in view. */
	.join :global(.place-blocks.compact) {
		--u: min(0.75px, 0.14cqi, 0.12vh);
	}
	.row {
		display: flex;
		flex-wrap: nowrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem 1.5rem;
		max-width: 100%;
	}
	.group {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.label {
		margin: 0;
		font-size: clamp(0.9rem, 3.5cqi, 1.05rem);
		line-height: 1.2;
		text-align: center;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	.sign {
		font-family: var(--digits);
		font-size: 2.5rem;
		font-weight: 700;
	}
	.take {
		margin: 0;
		font-size: 1.3rem;
		text-align: center;
	}
	.btn {
		min-height: 44px;
		font-size: 1.3rem;
		padding: 0.5rem 1.5rem;
	}
</style>
