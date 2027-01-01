<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { cellName, legText, LETTERS, NUMBERS, parseCell, targetOf, type GridProblem, type Mark } from '$lib/math/grid';
	import { askOf } from './activity';
	import Board from './Board.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: GridProblem;
		support: Support;
		answer?: string | null;
		reveal?: boolean;
		locked?: boolean;
		/** For the Check-in page, which shows the question here. */
		compact?: boolean;
	} = $props();

	const start = parseCell(answer ?? '');
	let letter: string | null = $state(start ? LETTERS[start[0]] : null);
	let number: number | null = $state(start ? start[1] + 1 : null);
	function choose(l: string | null, n: number | null) {
		letter = l;
		number = n;
		answer = l && n ? `${l}${n}` : null;
	}

	const marks = $derived<Mark[]>(p.type === 'read' ? [{ icon: p.item, at: p.at }] : p.type === 'move' ? [{ icon: p.item, at: p.start }, ...p.marks] : []);
	const revealIcon = $derived(p.type === 'place' ? p.item : p.type === 'move' && p.marks.length ? 'x' : null);
	const ARROW = { derecha: '→', izquierda: '←', arriba: '↑', abajo: '↓' };
</script>

<div class={['practice', p.type, support, { compact }]}>
	<div class="picture">
		<Board {marks} tap={p.type !== 'read'} bind:answer {locked} reveal={reveal ? targetOf(p) : null} {revealIcon} />
	</div>
	<div class="choose">
		{#if compact}<p class="ask">{askOf(p)}</p>{/if}
		{#if p.type === 'read'}
			<div class="pick" role="radiogroup" aria-label="Letra de la columna">
				<span class="what">Columna</span>
				{#each LETTERS as l (l)}
					<button
						class={['btn key', { on: letter === l }]}
						role="radio"
						aria-checked={letter === l}
						aria-label="Columna {l}"
						disabled={locked}
						onclick={() => choose(l, number)}
					>
						{l}{#if letter === l}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
					</button>
				{/each}
			</div>
			<div class="pick" role="radiogroup" aria-label="Número de la fila">
				<span class="what">Fila</span>
				{#each NUMBERS as n (n)}
					<button
						class={['btn key', { on: number === n }]}
						role="radio"
						aria-checked={number === n}
						aria-label="Fila {n}"
						disabled={locked}
						onclick={() => choose(letter, n)}
					>
						{n}{#if number === n}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
					</button>
				{/each}
			</div>
			<p class="said" aria-live="polite">Casilla: <b>{letter ?? '_'}{number ?? '_'}</b></p>
		{:else if p.type === 'move'}
			<ol class="legs" aria-label="Pistas">
				{#each p.legs as l, i (i)}
					<li><span aria-hidden="true">{ARROW[l.dir]}</span> {legText(l)}</li>
				{/each}
			</ol>
			{#if answer}<p class="said" aria-live="polite">Has tocado la <b>{answer}</b></p>{/if}
		{:else}
			<p class="said" aria-live="polite">
				Casilla <b>{cellName(p.at)}</b>{#if answer}: has tocado la <b>{answer}</b>{/if}
			</p>
		{/if}
	</div>
</div>

<style>
	.practice {
		--cell: clamp(44px, min(9cqi, 16cqb), 64px);
		width: 100%;
		display: grid;
		grid-template-columns: auto minmax(11rem, 1fr);
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
	}
	@container (max-width: 560px) {
		.practice {
			grid-template-columns: 1fr;
			justify-items: center;
			--cell: clamp(44px, min(15cqi, calc((100cqb - 4rem) / 5.5)), 60px);
		}
		.practice.read {
			--cell: clamp(44px, min(15cqi, calc((100cqb - 12rem) / 5.5)), 60px);
		}
		.practice.move {
			--cell: clamp(44px, min(15cqi, calc((100cqb - 7rem) / 5.5)), 60px);
		}
	}
	.picture {
		display: flex;
		justify-content: center;
	}
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.ask,
	.said {
		margin: 0;
		font-size: clamp(1.05rem, 3.8cqi, 1.3rem);
		text-align: center;
	}
	.pick {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
	}
	.what {
		width: 100%;
		text-align: center;
		font-weight: bold;
	}
	.key {
		position: relative;
		min-width: 44px;
		min-height: 44px;
		padding: 0 0.4rem;
		font-size: 1.3rem;
	}
	.on {
		background: color-mix(in srgb, var(--warn) 45%, var(--paper));
		border-width: 4px;
	}
	.tick {
		font-size: 0.8em;
		margin-left: 0.1em;
	}
	.legs {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.legs li {
		border: 2px solid var(--ink);
		border-radius: 0.6rem;
		padding: 0.15rem 0.6rem;
		background: var(--paper);
		font-size: clamp(1rem, 3.5cqi, 1.2rem);
	}
	@container (max-width: 560px) {
		.legs {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
		}
		.what {
			width: auto;
		}
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.key {
			font-size: 1.1rem;
		}
		.legs li,
		.said {
			font-size: 0.95rem;
		}
	}
</style>
