<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, cap, deThe, ITEM_NAME, itemName, turnText, OPTION_LETTERS, REL_CODE, REL_LABEL, relPhrase, type PosProblem } from '$lib/math/position';
	import Icon from '$lib/widgets/Icon.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import Grid from './Grid.svelte';
	import Hand from './Hand.svelte';
	import Scene from './Scene.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: PosProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** For the Check-in page. */
		compact?: boolean;
	} = $props();

	const seed = $derived(JSON.stringify(p).length);
	const ask = $derived.by(() => {
		switch (p.type) {
			case 'where':
				return p.ref >= 0
					? `¿${cap(itemName(p.scene, p.item))} está a la izquierda o a la derecha ${deThe(itemName(p.scene, p.ref))}?`
					: `¿Dónde está ${itemName(p.scene, p.item)}?`;
			case 'which':
				return `¿Qué está ${relPhrase(p.rel, itemName(p.scene, p.ref))}?`;
			case 'hand':
				return `¿En qué mano tiene ${ITEM_NAME[p.item]}?`;
			case 'route':
				return '¿En qué casilla acaba el robot?';
		}
	});
	const HANDS = [
		{ label: 'En su mano izquierda', value: REL_CODE.izquierda },
		{ label: 'En su mano derecha', value: REL_CODE.derecha }
	];
	const MOVE_SIGN = { avanza: '↑', derecha: '↱', izquierda: '↰' };
</script>

<div class={['practice', p.type, { compact }]}>
	<div class="picture">
		{#if p.type === 'where' || p.type === 'which'}
			<Scene scene={p.scene} labels={support === 'guided' && p.scene.anchor.kind === 'estanteria'} {seed} size="var(--pic)" />
		{:else if p.type === 'hand'}
			<Hand item={p.item} side={p.side} size="var(--pic)" />
		{:else}
			<Grid route={p.route} options={p.options} size="var(--pic)" />
		{/if}
	</div>
	<div class="choose">
		<p class="ask">{ask}</p>
		{#if p.type === 'route'}
			{#if p.route.facing !== 'arriba'}<p class="cue">Fíjate: el robot no mira hacia arriba.</p>{/if}
			<ol class="moves" aria-label="Órdenes">
				{#each p.route.moves as m, i (i)}
					<li>
						<span class="sign" aria-hidden="true">{m.kind === 'avanza' ? MOVE_SIGN.avanza : MOVE_SIGN[m.side]}</span>
						{m.kind === 'avanza' ? `Avanza ${m.n}` : turnText(m.side)}
					</li>
				{/each}
			</ol>
			<MultipleChoice options={p.options.map((_, i) => ({ label: OPTION_LETTERS[i], value: i }))} bind:answer {locked} />
		{:else if p.type === 'where'}
			<MultipleChoice options={p.options.map((o) => ({ label: REL_LABEL[o], value: REL_CODE[o] }))} bind:answer {locked} />
		{:else if p.type === 'hand'}
			<MultipleChoice options={HANDS} bind:answer {locked} />
		{:else}
			<div class="things" role="radiogroup" aria-label={ask}>
				{#each p.options as i (i)}
					<button
						class={['btn thing', { picked: answer === i, right: reveal && answerOf(p) === i }]}
						role="radio"
						aria-checked={answer === i}
						disabled={locked}
						onclick={() => (answer = i)}
					>
						<Icon id={p.scene.items[i].icon} size="2.2rem" seed={seed + i} />
						<span>{cap(itemName(p.scene, i))}</span>
						{#if answer === i}<span class="tick" aria-hidden="true">✓</span>{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.practice {
		--pic: min(100%, 34rem, 120cqb);
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(11rem, 1fr);
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
	}
	.practice.route {
		--pic: min(100%, 22rem, 88cqb);
	}
	.practice.hand {
		--pic: min(100%, 24rem, 120cqb);
	}
	@container (max-width: 560px) {
		.practice {
			grid-template-columns: 1fr;
			justify-items: center;
			--pic: min(100%, 68cqb);
		}
		.practice.route {
			--pic: min(100%, 48cqb);
		}
		.practice.hand {
			--pic: min(100%, 80cqb);
		}
	}
	.picture {
		display: flex;
		justify-content: center;
		width: 100%;
	}
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1.1rem, 4cqi, 1.4rem);
		text-align: center;
	}
	.choose :global(.choices) {
		gap: 0.6rem;
		width: 100%;
	}
	.choose :global(.choice) {
		flex: 1 1 6em;
		font-family: inherit;
		font-size: clamp(1.2rem, 4.5cqi, 1.5rem);
		padding-block: 0.35rem;
		min-height: 44px;
		min-width: 3em;
	}
	.route .choose :global(.choices) {
		flex-wrap: nowrap;
	}
	.route .choose :global(.choice) {
		flex: 1 1 0;
		min-width: 0;
	}
	.moves {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
	}
	.moves li {
		border: 2px solid var(--ink);
		border-radius: 0.6rem;
		padding: 0.15rem 0.5rem;
		font-size: clamp(1rem, 3.5cqi, 1.2rem);
		background: #fff;
	}
	.sign {
		font-weight: bold;
	}
	.cue {
		margin: 0;
		font-weight: bold;
		text-align: center;
	}
	.tick {
		font-weight: bold;
	}
	.things {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
	}
	.thing {
		flex: 1 1 7em;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		min-height: 44px;
		padding: 0.3rem 0.6rem;
		font-size: clamp(1.1rem, 4cqi, 1.3rem);
	}
	.picked {
		background: #ffe27a;
		border-width: 4px;
	}
	.right {
		outline: 4px solid var(--good);
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.ask {
			font-size: 1rem;
		}
		.choose :global(.choice) {
			font-size: 1.15rem;
			padding-block: 0.2rem;
		}
		.route .choose {
			gap: 0.3rem;
		}
		.cue,
		.moves li {
			font-size: 0.95rem;
		}
	}
</style>
