<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { SHAPE_NAME, shapeCode, type ShapeKind } from '$lib/math/shapes';
	import { answerOf, optionCode, SOLID_NAME, SOLID_OBJECTS, SOLIDS, SURFACES, type NameOption, type SolidKind, type SolidProblem } from '$lib/math/solids';
	import Icon from '$lib/widgets/Icon.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import Solid from '$lib/widgets/Solid.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: SolidProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const FILLS = ['#9fd4a8', '#7fb3f0', '#f5c542', '#f08a8a'];
	const size = $derived(compact ? 'min(clamp(7rem, 32cqi, 11rem), 30dvh)' : 'min(clamp(8rem, 36cqi, 14rem), 40dvh)');
	const label = (o: NameOption) => ((SOLIDS as readonly string[]).includes(o) ? SOLID_NAME[o as SolidKind] : SHAPE_NAME[o as ShapeKind]);
	const names = (os: NameOption[]) => os.map((o) => ({ label: label(o), value: optionCode(o) }));
	const shapes = (ks: ShapeKind[]) => ks.map((k) => ({ label: SHAPE_NAME[k], value: shapeCode(k) }));
	const ROLLS = [
		{ label: 'Sí, rueda', value: 1 },
		{ label: 'No rueda', value: 0 }
	];
	const SURF = { planas: 'Todas planas', mixtas: 'Planas y curva', curva: 'Solo curva' };
	const surfaces = SURFACES.map((s, i) => ({ label: SURF[s], value: i }));
	const ASK = {
		name: '¿Qué cuerpo es?',
		object: '¿Qué forma tiene?',
		rolls: '¿Rueda o no rueda?',
		surfaces: '¿Cómo son sus caras y superficies?',
		face: '¿Qué figura es la cara amarilla?'
	};
	const seed = $derived(JSON.stringify(p).length);
</script>

<div class={['practice', { compact }]}>
	{#if p.type === 'odd'}
		<p class="ask">¿Cuál es distinto?</p>
		<div class="odd" role="radiogroup" aria-label="¿Cuál es distinto?">
			{#each p.solids as d, i (i)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && answerOf(p) === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Solid solid={d} seed={seed + i} fill={FILLS[i]} size="100%" />
				</button>
			{/each}
		</div>
	{:else}
		<div class="picture">
			{#if p.type === 'object'}
				<Icon id={p.object} size={compact ? 'min(clamp(6rem, 28cqi, 9rem), 26dvh)' : 'min(clamp(7rem, 32cqi, 11rem), 30dvh)'} seed={seed} />
				<p class="ask">{SOLID_OBJECTS[p.object].name}</p>
			{:else}
				<Solid solid={p.solid} {seed} {size} face={p.type === 'face'} />
			{/if}
		</div>
		<div class="choose">
			<p class="ask">{ASK[p.type]}</p>
			{#if p.type === 'name' || p.type === 'object'}
				<MultipleChoice options={names(p.options)} bind:answer {locked} />
			{:else if p.type === 'face'}
				<MultipleChoice options={shapes(p.options)} bind:answer {locked} />
			{:else if p.type === 'rolls'}
				<MultipleChoice options={ROLLS} bind:answer {locked} />
			{:else}
				<MultipleChoice options={surfaces} bind:answer {locked} />
			{/if}
		</div>
	{/if}
</div>

<style>
	.practice {
		width: 100%;
		display: grid;
		grid-template-columns: auto minmax(0, 30rem);
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
	}
	.practice:has(.odd) {
		grid-template-columns: 1fr;
		justify-items: center;
	}
	@container (max-width: 560px) {
		.practice {
			grid-template-columns: 1fr;
			justify-items: center;
		}
	}
	.practice.compact {
		column-gap: 1rem;
	}
	.picture,
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.choose {
		gap: 0.6rem;
	}
	.choose :global(.choices) {
		gap: 0.6rem;
		width: 100%;
	}
	.choose :global(.choice) {
		flex: 1 1 6em;
	}
	.ask {
		margin: 0;
		font-size: clamp(1.1rem, 4cqi, 1.4rem);
		text-align: center;
	}
	.choose :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.2rem, 4.5cqi, 1.6rem);
		padding-block: 0.35rem;
		min-height: 44px;
	}
	.odd {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
		width: min(100%, 44rem, 125dvh);
	}
	@container (max-width: 560px) {
		.odd {
			grid-template-columns: repeat(2, 1fr);
			width: min(100%, 22rem, 75dvh);
		}
	}
	.pick {
		padding: 0.75rem;
		min-height: 44px;
		aspect-ratio: 1;
		display: grid;
		place-items: center;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		outline: 4px solid var(--good);
	}
	/* Short landscape phones: the prompt already asks, so the picture and the options sit side by side. */
	@media (max-height: 500px) {
		.choose .ask,
		.practice > .ask {
			display: none;
		}
		.practice {
			gap: 0.75rem 1.5rem;
		}
		.picture {
			gap: 0.25rem;
		}
		.picture .ask {
			font-size: 1rem;
		}
		.choose :global(.choice) {
			font-size: 1.2rem;
			padding-block: 0.2rem;
		}
	}
</style>
