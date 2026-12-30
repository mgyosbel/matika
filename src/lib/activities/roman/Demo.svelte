<script lang="ts">
	import { CONTEXT_LABEL, contextReading, toRoman } from '$lib/math/roman';
	import type { RomanDemo } from './activity';
	import RomanBreakdown from './RomanBreakdown.svelte';
	import RomanChart from './RomanChart.svelte';
	import RomanPlaque from './RomanPlaque.svelte';

	let { widget }: { widget: RomanDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.type === 'chart'}
		<RomanChart highlight={widget.highlight ?? []} showRule />
		<p class="legend">Borde continuo (×3): se repite hasta 3 veces · Borde discontinuo (×1): nunca se repite</p>
	{:else if widget.type === 'repeat'}
		{#if widget.rule === 'three'}
			<div class="row">
				<div class="card"><span class="rom">III</span><span class="sub">1 + 1 + 1 = 3</span></div>
				<div class="card"><span class="rom">XXX</span><span class="sub">10 + 10 + 10 = 30</span></div>
				<div class="card"><span class="rom">CCC</span><span class="sub">100 + 100 + 100 = 300</span></div>
			</div>
			<p class="legend">I, X, C y M se pueden repetir hasta 3 veces seguidas.</p>
		{:else}
			<div class="row">
				<div class="card once"><span class="sub">5 + 5 = 10</span><span class="rom">→ X</span></div>
				<div class="card once"><span class="sub">50 + 50 = 100</span><span class="rom">→ C</span></div>
				<div class="card once"><span class="sub">500 + 500 = 1000</span><span class="rom">→ M</span></div>
			</div>
			<p class="legend">V, L y D nunca se repiten: usamos la letra siguiente.</p>
		{/if}
	{:else if widget.type === 'breakdown'}
		<div class="row">
			{#each widget.numerals as n (n)}
				<RomanBreakdown {n} />
			{/each}
		</div>
	{:else}
		<div class="row">
			{#each widget.items as item, i (i)}
				<figure class="plaque-item">
					<RomanPlaque label={CONTEXT_LABEL[item.context]} text={toRoman(item.n)} compact seed={i + 11} />
					<figcaption>{contextReading(item.context, item.n)}</figcaption>
				</figure>
			{/each}
		</div>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.45rem, 2cqb, 1rem);
		width: 100%;
		padding-inline: 0.25rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		justify-content: center;
		gap: clamp(0.5rem, 2cqi, 1.2rem);
		width: 100%;
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		padding: 0.55rem 0.9rem;
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		background: #fffdf4;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.card.once {
		border-style: dashed;
	}
	.rom {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(1.3rem, 5cqi, 2rem);
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.sub {
		font-family: var(--digits);
		font-size: clamp(0.9rem, 3cqi, 1.2rem);
		color: var(--pencil);
		white-space: nowrap;
	}
	.plaque-item {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}
	figcaption {
		font-size: clamp(0.95rem, 3.2cqi, 1.2rem);
		font-weight: 700;
		color: var(--ink);
	}
	.legend {
		margin: 0;
		font-size: clamp(0.85rem, 2.8cqi, 1.05rem);
		color: var(--pencil);
		text-align: center;
		max-width: 36rem;
	}
</style>
