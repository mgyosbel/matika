<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { AGRUPAMIENTO, REPARTO, SHARE_ITEMS, type ShareProblem } from '$lib/math/share';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { actOf, donePicture, entryText, guideCaption, isReparto, questionLine, startPicture, unText, verdictOf, type SharePicture } from './activity';
	import Scene from './Scene.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: ShareProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const caption = $derived(support === 'guided' ? guideCaption(p) : '');
	const options = [
		{ label: 'Reparto', value: REPARTO },
		{ label: 'Agrupamiento', value: AGRUPAMIENTO }
	];

	/** What the Learner has dealt or bagged so far, started afresh for each problem. */
	let counts = $state<number[]>([]);
	let seen = '';
	$effect.pre(() => {
		const key = JSON.stringify(p);
		if (key === seen) return;
		seen = key;
		counts = [...(startPicture(p)?.counts ?? [])];
	});

	const act = $derived(actOf(p));
	const dealing = $derived(act !== null && isReparto(act));
	const pile = $derived(act ? act.total - counts.reduce((a, b) => a + b, 0) : 0);
	const picture = $derived.by((): SharePicture | null => {
		if (!act) return null;
		if (reveal) return donePicture(act);
		return { mode: dealing ? 'share' : 'group', item: act.item, counts, pile };
	});
	const room = $derived(act ? (dealing ? Math.floor(act.total / act.divisor) : act.divisor) : 0);
	/** Every child has the same and the pile can't go round again: what is left can't be shared fairly. */
	const stuck = $derived(dealing && counts.every((n) => n === counts[0]) && pile < counts.length);

	function give(child: number) {
		if (locked || pile <= 0 || stuck) return;
		counts[child] += 1;
	}
	function bag() {
		if (locked || !act || pile < act.divisor) return;
		counts.push(act.divisor);
	}
	function restart() {
		counts = [...(startPicture(p)?.counts ?? [])];
	}
	const container = $derived('item' in p ? SHARE_ITEMS[p.item].container : null);
</script>

<div class="practice">
	<div class="picture">
		{#if picture && act}
			<Scene {picture} {room} ongive={dealing && !reveal ? give : undefined} locked={locked || stuck} />
			{#if !reveal && !locked}
				<div class="tools">
					{#if !dealing && container}
						<button class="btn" disabled={pile < act.divisor} onclick={bag}>Llena {unText(container)}</button>
					{/if}
					{#if pile < act.total}<button class="btn" onclick={restart}>Otra vez</button>{/if}
				</div>
			{/if}
		{/if}
		{#if caption}<p class="caption">{caption}</p>{/if}
		<p class="question">{questionLine(p)}</p>
		{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
	</div>

	{#if p.type === 'meaning'}
		<div class="choice">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice {options} bind:answer {locked} tick />
		</div>
	{:else}
		<NumberEntry {note} text={entryText(p)} maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 2rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		/* The picture takes the spare width first, so the children to tap keep their size. */
		flex: 3 1 16rem;
		min-width: 0;
		max-width: 34rem;
	}
	/* On a tablet the picture to tap takes the larger share of the stage: a smaller sum keeps the
	   answer side as narrow as its Keypad (#141). */
	@container (min-width: 700px) {
		.picture {
			max-width: 42rem;
		}
		.practice :global(.sum) {
			font-size: 2rem;
		}
	}
	.tools {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.tools .btn {
		min-height: 44px;
		font-size: 1.1rem;
	}
	.question {
		margin: 0;
		font-size: clamp(1.15rem, 4.5cqi, 1.6rem);
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
	}
	.caption,
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: 1.15rem;
		text-align: center;
	}
	.choice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.choice :global(button) {
		min-width: 0;
		font-size: clamp(1.3rem, 5cqi, 2rem);
	}
</style>
