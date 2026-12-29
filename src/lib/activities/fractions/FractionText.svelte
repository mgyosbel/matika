<script lang="ts">
	import { fractionWords } from '$lib/math/fractions';

	/**
	 * Vertical fraction layout: numerator above a crisp horizontal bar above denominator.
	 * Uses spoken Spanish words as its accessible label so TTS / screen readers never read a slash.
	 */
	let {
		num,
		den,
		size = '1.8rem',
		highlight,
		showLabels = false,
		label
	}: {
		num: number;
		den: number;
		size?: string;
		highlight?: 'num' | 'den';
		showLabels?: boolean;
		label?: string;
	} = $props();

	const spoken = $derived(label ?? fractionWords(num, den));
</script>

<span class="frac-wrap">
	<span class="frac" style:font-size={size} role="img" aria-label={spoken}>
		<span class={['term num', { hl: highlight === 'num' }]} aria-hidden="true">{num}</span>
		<span class="bar" aria-hidden="true"></span>
		<span class={['term den', { hl: highlight === 'den' }]} aria-hidden="true">{den}</span>
	</span>
	{#if showLabels}
		<span class="labels" aria-hidden="true">
			<span class="lbl num-lbl">← numerador (partes pintadas)</span>
			<span class="lbl den-lbl">← denominador (partes iguales)</span>
		</span>
	{/if}
</span>

<style>
	.frac-wrap {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		vertical-align: middle;
	}
	.frac {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		line-height: 1.05;
		font-family: var(--digits);
		font-weight: 700;
		color: var(--ink);
		min-width: 1.4em;
	}
	.term {
		display: block;
		padding: 0.04em 0.25em;
		border-radius: 6px;
		text-align: center;
	}
	.term.hl {
		background: #ffe27a;
		outline: 2.5px solid var(--ink);
	}
	.bar {
		display: block;
		width: 100%;
		min-width: 1.45em;
		height: max(3px, 0.13em);
		background: var(--ink);
		border-radius: 2px;
		margin: 0.06em 0;
	}
	.labels {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.9rem;
		font-size: clamp(0.82rem, 2.8cqi, 1.05rem);
		font-weight: 700;
		text-align: left;
		line-height: 1.15;
		color: var(--ink);
	}
	.lbl {
		white-space: nowrap;
	}
	@media (max-height: 500px) {
		.labels {
			font-size: 0.78rem;
			gap: 0.5rem;
		}
	}
</style>
