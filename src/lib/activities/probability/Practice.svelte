<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, countsSummary, encodeFraction, type ProbabilityProblem } from '$lib/math/probability';
	import { questionOf } from './activity';
	import SourceView from './SourceView.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		showAsk = true
	}: {
		problem: ProbabilityProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
	} = $props();

	const right = $derived(answerOf(p));
	const isCompare = $derived(p.type === 'compare' || (p.type === 'word' && p.ask === 'compare'));
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);

	const compareOptions = $derived.by(() => {
		if (p.type === 'compare' || (p.type === 'word' && p.ask === 'compare')) {
			return [
				{ label: p.first.charAt(0).toUpperCase() + p.first.slice(1), value: 0 },
				{ label: p.second.charAt(0).toUpperCase() + p.second.slice(1), value: 1 },
				{ label: 'Igual de probable', value: 2 }
			];
		}
		return [];
	});

	const fractionOptions = $derived.by(() => {
		if (p.type === 'fraction' || (p.type === 'word' && p.ask === 'fraction')) {
			return p.options.map((f) => ({ num: f.num, den: f.den, value: encodeFraction(f.num, f.den) }));
		}
		return [];
	});

	function pick(val: number) {
		if (locked) return;
		answer = val;
	}
</script>

<div class="practice">
	<div class="picture">
		<SourceView source={p.source} />
		{#if support === 'guided' && p.source.kind !== 'die'}
			<p class="counts">{countsSummary(p.source.counts)}.</p>
		{/if}
		{#if showAsk}<p class="ask">{questionOf(p)}</p>{/if}
	</div>

	<div class="controls">
		{#if note}<p class="note">{note}</p>{/if}
		{#if isCompare}
			<div class="options-col">
				{#each compareOptions as opt (opt.value)}
					{@const picked = answer === opt.value}
					{@const isRight = reveal && opt.value === right}
					{@const isWrong = reveal && picked && opt.value !== right}
					<button
						type="button"
						class={['opt', picked && !reveal && 'picked', isRight && 'right', isWrong && 'wrong']}
						aria-pressed={picked}
						disabled={locked}
						onclick={() => pick(opt.value)}
					>
						<span class="label">{opt.label}</span>
						{#if isRight}<span class="mark" aria-hidden="true">✓︎</span>{/if}
						{#if isWrong}<span class="mark" aria-hidden="true">✗︎</span>{/if}
					</button>
				{/each}
			</div>
		{:else}
			<div class="options-grid">
				{#each fractionOptions as opt (opt.value)}
					{@const picked = answer === opt.value}
					{@const isRight = reveal && opt.value === right}
					{@const isWrong = reveal && picked && opt.value !== right}
					<button
						type="button"
						class={['opt frac-opt', picked && !reveal && 'picked', isRight && 'right', isWrong && 'wrong']}
						aria-pressed={picked}
						aria-label={`${opt.num} de ${opt.den}`}
						disabled={locked}
						onclick={() => pick(opt.value)}
					>
						<span class="frac" aria-hidden="true">
							<span class="num">{opt.num}</span>
							<span class="bar"></span>
							<span class="den">{opt.den}</span>
						</span>
						{#if isRight}<span class="mark" aria-hidden="true">✓︎</span>{/if}
						{#if isWrong}<span class="mark" aria-hidden="true">✗︎</span>{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.5rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		flex: 1 1 13rem;
		min-width: 0;
		max-width: 26rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 3.8cqi, 1.35rem);
		font-weight: 700;
		line-height: 1.25;
		text-align: center;
	}
	.counts,
	.note {
		margin: 0;
		color: var(--pencil);
		font-size: 0.95rem;
		text-align: center;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	.options-col {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.options-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(5rem, 1fr));
		gap: 0.55rem;
	}
	.opt {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		min-height: 48px;
		min-width: 5.5rem;
		padding: 0.4rem 0.9rem;
		font-family: inherit;
		font-size: clamp(1rem, 3.5cqi, 1.25rem);
		font-weight: 600;
		color: var(--ink);
		background: var(--paper, #fffdf8);
		border: 2px solid var(--ink);
		border-radius: 12px;
		cursor: pointer;
	}
	.opt.picked {
		background: #eef3f7;
		box-shadow: inset 0 0 0 2px var(--ink);
	}
	.opt.right {
		border-style: solid;
		border-width: 3px;
		background: #e9f5ec;
	}
	.opt.wrong {
		border-style: dashed;
		border-width: 2px;
		background: #faeaea;
	}
	.opt:disabled {
		cursor: default;
	}
	.frac-opt {
		min-height: 60px;
		min-width: 4.8rem;
		padding: 0.35rem 0.7rem;
	}
	.frac {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		line-height: 1.05;
		font-size: 1.2rem;
	}
	.bar {
		display: block;
		width: 1.6em;
		height: 2px;
		background: currentColor;
		margin: 2px 0;
	}
	.mark {
		font-size: 1.1rem;
		font-weight: 700;
	}
</style>
