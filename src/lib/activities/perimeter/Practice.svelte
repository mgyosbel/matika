<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isCorrectPerimeter, shapeOf, shapeSeed, sides, unitOf, type PerimeterProblem } from '$lib/math/perimeter';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { askOf, MARK, optionLabels, sideLabel, walkSum, type PerimeterWork } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		work = $bindable([]),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: PerimeterProblem;
		support: Support;
		answer?: number | null;
		work?: PerimeterWork;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const ask = $derived(askOf(p));
	const options = $derived(optionLabels(p));
	const pts = $derived(shapeOf(p));
	const unit = $derived(unitOf(p));
	const ls = $derived(sides(pts));
	const walking = $derived(p.type === 'walk' && support === 'guided');
	const ticked = $derived(work ?? []);
	const labels = $derived(p.type === 'missing' ? p.hide : p.type === 'equal' ? 'first' : p.type === 'grid' || p.type === 'ruler' ? 'none' : 'all');
	const seed = $derived(shapeSeed(pts));

	function tick(i: number) {
		if (locked) return;
		work = ticked.includes(i) ? ticked.filter((j) => j !== i) : [...ticked, i];
	}
</script>

<div class={['practice', { compact, walking }]} style:--mark={MARK}>
	<div class="side">
		<Picture
			{pts}
			{unit}
			{labels}
			grid={p.type === 'grid'}
			edges={p.type === 'grid' && reveal}
			ruler={p.type === 'ruler'}
			ticked={walking ? ticked : []}
			{seed}
			size="var(--wide)"
			tall="var(--tall)"
		/>
		{#if walking}
			<div class="sides" role="group" aria-label="Lados">
				{#each ls as l, i (i)}
					<button class={['btn side-btn', { on: ticked.includes(i) }]} aria-pressed={ticked.includes(i)} disabled={locked} onclick={() => tick(i)}>
						{sideLabel(pts, i, unit)}{#if ticked.includes(i)}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
					</button>
				{/each}
			</div>
			<p class="sum" aria-live="polite">{walkSum(p, ticked)}&nbsp;</p>
		{/if}
		{#if compact}<p class="ask">{ask}</p>{/if}
	</div>
	{#if options.length}
		<div class="options" role="radiogroup" aria-label={ask}>
			{#if note}<p class="note">{note}</p>{/if}
			{#each options as o (o.value)}
				<button
					class={['btn pick', { picked: answer === o.value, right: reveal && isCorrectPerimeter(p, o.value) }]}
					role="radio"
					aria-checked={answer === o.value}
					disabled={locked}
					onclick={() => (answer = o.value)}
				>
					{o.label}{#if answer === o.value || (reveal && isCorrectPerimeter(p, o.value))}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
				</button>
			{/each}
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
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
	/* How tall the picture may be: it shares the stage with the side buttons on a Guided walk. */
	.practice {
		--wide: clamp(10rem, 44cqi, 22rem);
		--tall: 64cqb;
	}
	.practice.walking {
		--tall: 46cqb;
	}
	.practice.compact {
		gap: 0.75rem;
		--wide: clamp(8rem, 36cqi, 15rem);
		--tall: 40cqb;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			--wide: 80cqi;
			--tall: 44cqb;
		}
		.practice.walking {
			--tall: 26cqb;
		}
		.sides {
			gap: 0.3rem;
		}
		.side-btn {
			padding-inline: 0.35rem;
		}
		.practice.compact {
			--tall: 26cqb;
		}
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 22rem;
		min-width: 0;
	}
	.compact .side {
		flex-basis: 15rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1.05rem, 3.5cqi, 1.3rem);
		text-align: center;
	}
	.sides {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
	}
	.side-btn {
		min-height: 44px;
		min-width: 44px;
		font-family: inherit;
		font-size: 1.05rem;
		padding: 0.2rem 0.6rem;
	}
	.on {
		border-color: var(--mark);
		border-width: 3px;
		font-weight: 700;
	}
	.sum {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 700;
		min-height: 1.4em;
	}
	.options {
		flex: none;
		display: grid;
		grid-template-columns: repeat(2, max-content);
		gap: 0.6rem;
	}
	.note {
		grid-column: 1 / -1;
		margin: 0;
		text-align: center;
	}
	.pick {
		min-height: 44px;
		min-width: 44px;
		font-family: inherit;
		font-size: 1.25rem;
		padding: 0.4rem 1rem;
		white-space: nowrap;
	}
	/* Picked shows by more than colour: a thick border, bold words and a tick. */
	.picked {
		background: #ffe27a;
		border-width: 4px;
		font-weight: 700;
	}
	.tick {
		margin-left: 0.4rem;
		font-weight: 700;
	}
	.right {
		outline: 4px solid var(--good);
	}
	@media (max-height: 500px) {
		.ask {
			display: none;
		}
		.sum {
			font-size: 1rem;
		}
	}
</style>
