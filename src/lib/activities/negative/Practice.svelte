<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { EQ, GT, LT, SIGNS } from '$lib/math/compare';
	import { answerOf, compareOptions, formatValue, scaleBounds, unitSuffix, type NegativeProblem } from '$lib/math/negative';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { askOf } from './activity';
	import BuildingElevator from './BuildingElevator.svelte';
	import NegativeOrderTaps from './NegativeOrderTaps.svelte';
	import SeaLevel from './SeaLevel.svelte';
	import SignedEntry from './SignedEntry.svelte';
	import SignedLine from './SignedLine.svelte';
	import Thermometer from './Thermometer.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		showAsk = false
	}: {
		problem: NegativeProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
	} = $props();

	const guided = $derived(support === 'guided');
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const ans = $derived(answerOf(p));
	const unit = $derived(unitSuffix(p.context));

	const cmpBounds = $derived.by(() => {
		if (p.type !== 'compare') return { min: -5, max: 5, step: 1 };
		return scaleBounds([p.a, p.b], p.context);
	});

	const chgBounds = $derived.by(() => {
		if (p.type !== 'change') return { min: -5, max: 5, step: 1 };
		return scaleBounds([p.from, p.from + p.delta], p.context);
	});

	const orderBounds = $derived.by(() => {
		if (p.type !== 'order') return { min: -5, max: 5, step: 1 };
		return scaleBounds(p.items, p.context === 'sea' ? 'sea' : 'line');
	});

	const opts = $derived(p.type === 'compare' ? compareOptions(p, guided && p.ask === 'sign') : []);
	const signBox = $derived.by(() => {
		if (p.type !== 'compare' || p.ask !== 'sign') return '?';
		if (reveal) return SIGNS[ans];
		if (answer === GT || answer === LT || answer === EQ) return SIGNS[answer];
		return '?';
	});
</script>

<div class="practice">
	{#if p.type === 'read'}
		<div class="picture">
			{#if showAsk}<p class="ask">{askOf(p)}</p>{/if}
			{#if p.context === 'temp'}
				<Thermometer value={p.n} min={p.min} max={p.max} step={p.step} {reveal} seed={p.n + 40} />
			{:else if p.context === 'sea'}
				<SeaLevel values={[p.n]} min={p.min} max={p.max} step={p.step} {reveal} seed={p.n + 80} />
			{:else if p.context === 'floor'}
				<BuildingElevator floor={p.n} min={p.min} max={p.max} {reveal} seed={p.n + 120} />
			{:else}
				<SignedLine min={p.min} max={p.max} step={p.step} hole={p.n} {reveal} showDirection={guided} hideLabels={!guided && !reveal} />
			{/if}
		</div>
		<div class="controls">
			<SignedEntry {note} text="? =" {unit} maxLength={2} bind:answer {locked} />
		</div>
	{:else if p.type === 'compare'}
		<div class="picture">
			{#if showAsk}<p class="ask">{askOf(p)}</p>{/if}
			{#if p.context === 'temp'}
				<div class="pair">
					<div class="card">
						<Thermometer value={p.a} min={cmpBounds.min} max={cmpBounds.max} step={cmpBounds.step} showValue compact seed={11} />
						<span class="val">{formatValue(p.a, 'temp')}</span>
					</div>
					{#if p.ask === 'sign'}
						<span class={['sign-box', { picked: answer !== null }]}>{signBox}</span>
					{:else}
						<span class="vs">y</span>
					{/if}
					<div class="card">
						<Thermometer value={p.b} min={cmpBounds.min} max={cmpBounds.max} step={cmpBounds.step} showValue compact seed={29} />
						<span class="val">{formatValue(p.b, 'temp')}</span>
					</div>
				</div>
			{:else}
				<div class="pair cards">
					<span class="pill">{formatValue(p.a, p.context)}</span>
					{#if p.ask === 'sign'}
						<span class={['sign-box', { picked: answer !== null }]}>{signBox}</span>
					{:else}
						<span class="vs">y</span>
					{/if}
					<span class="pill">{formatValue(p.b, p.context)}</span>
				</div>
				{#if guided || reveal}
					{#if p.context === 'sea'}
						<SeaLevel values={[p.a, p.b]} min={cmpBounds.min} max={cmpBounds.max} step={cmpBounds.step} showLabels />
					{:else}
						<SignedLine min={cmpBounds.min} max={cmpBounds.max} step={cmpBounds.step} marks={[p.a, p.b]} showDirection />
					{/if}
				{/if}
			{/if}
		</div>
		<div class="controls choose">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice options={opts} bind:answer {locked} tick />
		</div>
	{:else if p.type === 'order'}
		<div class="order-wrap">
			{#if showAsk}<p class="ask">{askOf(p)}</p>{/if}
			{#if guided}
				<SignedLine min={orderBounds.min} max={orderBounds.max} step={orderBounds.step} showDirection />
			{/if}
			<NegativeOrderTaps {note} items={p.items} dir={p.dir} context={p.context} {reveal} {locked} bind:answer />
		</div>
	{:else}
		<div class="picture">
			{#if showAsk}<p class="ask">{askOf(p)}</p>{/if}
			<div class="change-banner">
				<span class="pill">{formatValue(p.from, p.context)}</span>
				<span class="delta">{p.delta > 0 ? '↑' : '↓'} {formatValue(p.delta, p.context)}</span>
			</div>
			{#if guided || reveal}
				{#if p.context === 'temp'}
					<Thermometer value={p.from} min={chgBounds.min} max={chgBounds.max} step={chgBounds.step} jump={reveal ? p.delta : null} showValue {reveal} />
				{:else if p.context === 'sea'}
					<SeaLevel
						values={[p.from]}
						min={chgBounds.min}
						max={chgBounds.max}
						step={chgBounds.step}
						jump={reveal ? { from: p.from, delta: p.delta } : null}
						showLabels
						{reveal}
					/>
				{:else if p.context === 'floor'}
					<BuildingElevator floor={p.from} min={chgBounds.min} max={chgBounds.max} jump={reveal ? p.delta : null} showFloor {reveal} />
				{:else}
					<SignedLine
						min={chgBounds.min}
						max={chgBounds.max}
						step={chgBounds.step}
						jump={{ from: p.from, delta: p.delta }}
						showJumpTarget={reveal}
						showDirection
					/>
				{/if}
			{:else if p.context === 'line'}
				<SignedLine min={chgBounds.min} max={chgBounds.max} step={chgBounds.step} marks={[p.from]} />
			{/if}
			{#if reveal}
				<p class="answer-reveal">
					{formatValue(p.from, p.context)}
					{p.delta > 0 ? '+' : '−'}
					{formatValue(Math.abs(p.delta), p.context, false)} = {formatValue(p.from + p.delta, p.context)}
				</p>
			{/if}
		</div>
		<div class="controls">
			<SignedEntry {note} text="=" {unit} maxLength={2} bind:answer {locked} />
		</div>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.2cqb, 1.1rem) clamp(0.75rem, 2.8cqi, 1.8rem);
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.35rem, 1.8cqb, 0.85rem);
		flex: 1 1 13rem;
		min-width: 0;
		max-width: 34rem;
	}
	.order-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.45rem, 2.2cqb, 1rem);
		width: 100%;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		flex: 0 1 auto;
		min-width: 0;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.95rem, 3.2cqi, 1.25rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.pair {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.4rem, 2cqi, 1.2rem);
		width: 100%;
	}
	.pair.cards {
		flex-wrap: wrap;
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		min-width: 0;
	}
	.val {
		font-family: var(--digits);
		font-size: clamp(1rem, 3.5cqi, 1.45rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.pill {
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 2.2rem);
		font-weight: 700;
		padding: 0.25rem 0.7rem;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
		background: #fffdf4;
		box-shadow: 2px 2px 0 var(--ink);
		white-space: nowrap;
	}
	.change-banner {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.6rem;
	}
	.delta {
		font-family: var(--digits);
		font-size: clamp(1.2rem, 4.4cqi, 1.85rem);
		font-weight: 700;
		padding: 0.2rem 0.65rem;
		border: 2.5px dashed var(--ink);
		border-radius: 12px;
		background: var(--warn-soft);
		white-space: nowrap;
	}
	.sign-box {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.35em;
		min-height: 1.35em;
		font-family: var(--digits);
		font-size: clamp(1.6rem, 6cqi, 2.5rem);
		font-weight: 700;
		border: 3px dashed var(--warn);
		border-radius: 0.3em;
		color: var(--warn);
	}
	.sign-box.picked {
		border-style: solid;
		border-color: var(--ink);
		color: var(--ink);
		background: #fff;
	}
	.vs {
		font-family: var(--hand);
		font-size: 1.35rem;
		color: var(--pencil);
	}
	.note {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--pencil);
	}
	.answer-reveal {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1rem, 3.4cqi, 1.3rem);
		font-weight: 700;
		color: var(--good);
		white-space: nowrap;
	}
	.choose :global(.choices) {
		gap: 0.5rem;
	}
	.choose :global(.choice) {
		min-height: 48px;
		min-width: 3.4em;
		font-size: clamp(1.1rem, 3.8cqi, 1.65rem);
		padding: 0.2rem 0.75rem;
		white-space: nowrap;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.3rem 0.85rem;
		}
		.picture {
			gap: 0.2rem;
		}
		.choose :global(.choice) {
			min-height: 44px;
			font-size: 1.05rem;
		}
	}
</style>
