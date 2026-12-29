<script lang="ts">
	import { CONTEXTS, divText } from '$lib/math/fraction-of';
	import { nounText } from '$lib/math/fractions';
	import Icon from '$lib/widgets/Icon.svelte';
	import FractionText from '../fractions/FractionText.svelte';
	import type { BarDemoSpec, FractionOfDemo } from './activity';
	import GroupsBar from './GroupsBar.svelte';

	let { widget }: { widget: FractionOfDemo; ondone: () => void } = $props();

	const singleBar = $derived(widget.kind === 'bar' ? widget.bar : null);

	const summary = (b: BarDemoSpec) => {
		const q = b.total / b.den;
		const ans = q * b.num;
		if (b.num === 1) return `${divText(b.total, b.den)} = ${q}`;
		return `${divText(b.total, b.den)} = ${q}  ·  ${q} × ${b.num} = ${ans}`;
	};
</script>

<div class="demo">
	{#if singleBar}
		<div class="head">
			{#if singleBar.context}
				<Icon id={CONTEXTS[singleBar.context].icon} size="clamp(2.2rem, 8cqi, 3rem)" seed={7} />
			{/if}
			<FractionText num={singleBar.num} den={singleBar.den} size="clamp(1.6rem, 6cqi, 2.3rem)" />
			<span class="of">de {singleBar.context ? nounText(singleBar.total, CONTEXTS[singleBar.context]) : singleBar.total}</span>
		</div>
		<GroupsBar num={singleBar.num} den={singleBar.den} total={singleBar.total} context={singleBar.context} showValues seed={11} />
		{#if singleBar.showSteps || singleBar.caption}
			<p class="steps">{singleBar.caption ?? summary(singleBar)}</p>
		{/if}
	{:else if widget.kind === 'compare'}
		<div class="compare">
			{#each widget.items as item, i (i)}
				<div class="compare-card">
					<div class="compare-head">
						<FractionText num={item.num} den={item.den} size="clamp(1.2rem, 4.4cqi, 1.7rem)" />
						<span class="of small">de {item.total}</span>
					</div>
					<GroupsBar num={item.num} den={item.den} total={item.total} context={item.context} showValues seed={19 + i * 11} />
					<p class="steps small">{item.caption ?? summary(item)}</p>
				</div>
			{/each}
		</div>
		{#if widget.caption}<p class="caption">{widget.caption}</p>{/if}
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.6cqb, 0.8rem);
		width: 100%;
	}
	.head,
	.compare-head {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2cqi, 0.9rem);
	}
	.of {
		font-family: var(--digits);
		font-size: clamp(1.35rem, 5cqi, 2rem);
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}
	.of.small {
		font-size: clamp(1.05rem, 3.8cqi, 1.45rem);
	}
	.steps {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.05rem, 4cqi, 1.55rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.steps.small {
		font-size: clamp(0.9rem, 3.2cqi, 1.2rem);
	}
	.compare {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: stretch;
		gap: clamp(0.5rem, 2.5cqi, 1.5rem);
		width: 100%;
	}
	.compare-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		flex: 1 1 0;
		min-width: 0;
		max-width: 22rem;
	}
	.caption {
		margin: 0;
		font-family: var(--hand);
		font-size: clamp(0.92rem, 3.2cqi, 1.2rem);
		font-weight: 700;
		text-align: center;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.compare {
			flex-direction: column;
			align-items: center;
		}
		.compare-card {
			width: min(100%, 20rem);
		}
	}
	@media (max-height: 500px) {
		.steps {
			font-size: 1.05rem;
		}
		.caption {
			font-size: 0.88rem;
		}
	}
</style>
