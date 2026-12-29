<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isCorrectEqualParts, type EqualPartsProblem } from '$lib/math/equal-parts';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { choiceLetter, entryText, guideCaption, optionLabels, questionOf, verdictOf } from './activity';
	import ObjectGroups from './ObjectGroups.svelte';
	import ShapePicture from './ShapePicture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: EqualPartsProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const question = $derived(questionOf(p));
	const caption = $derived(support === 'guided' ? guideCaption(p) : '');
	const seed = $derived(
		JSON.stringify(p)
			.split('')
			.reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0
	);
	const options = $derived(optionLabels(p));
</script>

<div class={['practice', p.type]}>
	{#if p.type === 'equal' || p.type === 'name'}
		<div class="picture">
			<ShapePicture
				spec={p}
				{seed}
				numberPieces={support === 'guided' || reveal}
				size="min(clamp(7.5rem, 36cqi, 15rem), 52cqb)"
				label="figura dividida en partes"
			/>
		</div>
		<div class="answer-side">
			{#if note}<p class="note">{note}</p>{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div class={['choices', { name: p.type === 'name' }]}>
				<MultipleChoice {options} bind:answer {locked} tick />
			</div>
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{:else if p.type === 'pick'}
		<div class="pick-wrap">
			{#if note}<p class="note">{note}</p>{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div class="pick-row" role="radiogroup" aria-label={question}>
				{#each p.choices as spec, i (i)}
					{@const picked = answer === i}
					{@const right = reveal && isCorrectEqualParts(p, i)}
					{@const wrong = reveal && picked && !right}
					<button
						class={['btn pick-btn', { picked, right, wrong }]}
						role="radio"
						aria-checked={picked}
						disabled={locked}
						aria-label="Figura {choiceLetter(i)}"
						onclick={() => (answer = i)}
					>
						<ShapePicture {spec} seed={seed + i * 17} size="min(clamp(4.8rem, 24cqi, 10.5rem), 42cqb)" label="Figura {choiceLetter(i)}" />
						<span class="letter">{choiceLetter(i)}</span>
						{#if right || (!reveal && picked)}
							<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if wrong}
							<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{:else}
		<div class="picture">
			{#if p.showObjects}
				<ObjectGroups item={p.item} total={p.total} part={p.part} grouped={support === 'guided' || reveal} />
			{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
		<NumberEntry {note} text={entryText(p)} maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 2cqb, 1.2rem) clamp(0.75rem, 3cqi, 2rem);
		width: 100%;
	}
	.practice.equal,
	.practice.name {
		flex-wrap: nowrap;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice.equal,
		.practice.name {
			flex-direction: column;
			gap: 0.6rem;
		}
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		flex: 1 1 12rem;
		min-width: 0;
		max-width: 28rem;
	}
	.quantity .picture {
		flex: 2 1 14rem;
		max-width: 34rem;
	}
	.answer-side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.8cqb, 0.7rem);
		flex: 1 1 13rem;
		min-width: 0;
		max-width: 24rem;
	}
	.choices :global(.choices) {
		gap: clamp(0.45rem, 1.8cqi, 0.85rem);
	}
	.choices :global(.choice) {
		font-family: var(--hand);
		font-size: clamp(1.05rem, 3.8cqi, 1.55rem);
		padding: 0.35rem 0.9rem;
		min-width: 44px;
		min-height: 44px;
	}
	.choices.name :global(.choice) {
		min-width: 4.5rem;
	}
	.pick-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 1.8cqb, 0.8rem);
		width: 100%;
	}
	.pick-row {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: stretch;
		gap: clamp(0.4rem, 2.2cqi, 1.2rem);
		width: 100%;
		padding-inline: 0.3rem;
	}
	.pick-btn {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		padding: clamp(0.3rem, 1.5cqi, 0.65rem);
		min-width: 44px;
		min-height: 44px;
		flex: 0 1 11rem;
	}
	.pick-btn.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.pick-btn.right {
		outline: 4px solid var(--good);
		outline-offset: 2px;
	}
	.pick-btn.wrong {
		outline: 3px dashed var(--ink);
		outline-offset: 2px;
	}
	.letter {
		font-family: var(--digits);
		font-size: clamp(0.95rem, 3cqi, 1.25rem);
		font-weight: 700;
		line-height: 1;
	}
	.tick {
		position: absolute;
		top: -0.55rem;
		right: -0.55rem;
		display: grid;
		place-items: center;
		width: 1.45rem;
		height: 1.45rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-size: 0.95rem;
		font-weight: 700;
		line-height: 1;
	}
	.wrong-mark {
		border-style: dashed;
	}
	.question {
		margin: 0;
		font-size: clamp(1rem, 4cqi, 1.45rem);
		font-weight: 700;
		line-height: 1.25;
		text-align: center;
	}
	.caption,
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: clamp(0.85rem, 3cqi, 1.1rem);
		text-align: center;
		line-height: 1.25;
	}
	.verdict {
		color: var(--ink);
		font-weight: 700;
	}
	@container (min-width: 700px) {
		.practice.quantity :global(.sum) {
			font-size: 2rem;
		}
	}
	@media (max-height: 500px) {
		.practice.quantity :global(.sum) {
			font-size: 1.35rem;
		}
		.question {
			font-size: 1rem;
		}
		.caption,
		.note,
		.verdict {
			font-size: 0.85rem;
		}
		.choices :global(.choice) {
			font-size: 1rem;
			padding: 0.25rem 0.65rem;
		}
	}
</style>
