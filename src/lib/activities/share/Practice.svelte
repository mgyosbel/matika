<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { AGRUPAMIENTO, REPARTO, SHARE_ITEMS, type ShareProblem } from '$lib/math/share';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { donePicture, entryText, guideCaption, questionOf, startPicture, verdictOf, type SharePicture } from './activity';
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

	const act = $derived((p.type === 'share' || p.type === 'group') && p.ask === 'act' ? p : null);
	const pile = $derived(act ? act.total - counts.reduce((a, b) => a + b, 0) : 0);
	const picture = $derived.by((): SharePicture | null => {
		if (!act) return null;
		if (reveal) return donePicture(act);
		return { mode: act.type, item: act.item, counts, pile };
	});
	const room = $derived(act ? (act.type === 'share' ? act.total / act.divisor : act.divisor) : 0);

	function give(child: number) {
		if (locked || pile <= 0) return;
		counts[child] += 1;
	}
	function bag() {
		if (locked || !act || pile < act.divisor) return;
		counts.push(act.divisor);
	}
	function restart() {
		counts = [...(startPicture(p)?.counts ?? [])];
	}
	const container = $derived(p.type === 'bare' ? null : SHARE_ITEMS[p.item].container);
</script>

<div class="practice">
	<div class="picture">
		{#if picture && act}
			<Scene {picture} {room} ongive={act.type === 'share' && !reveal ? give : undefined} {locked} />
			{#if !reveal && !locked}
				<div class="tools">
					{#if act.type === 'group' && container}
						<button class="btn" disabled={pile < act.divisor} onclick={bag}>Llena {container.fem ? 'una' : 'un'} {container.one}</button>
					{/if}
					{#if pile < act.total}<button class="btn" onclick={restart}>Otra vez</button>{/if}
				</div>
			{/if}
		{/if}
		{#if caption}<p class="caption">{caption}</p>{/if}
		<p class="question">{questionOf(p).replace(/ ([:×=]) /g, '\u00a0$1\u00a0')}</p>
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
