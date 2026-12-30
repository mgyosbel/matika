<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isCorrectConvert, type UnitConvertProblem } from '$lib/math/unit-convert';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { equation, equationSpoken, options, question } from './activity';
	import UnitLadder from './UnitLadder.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: UnitConvertProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const showLadder = $derived(support === 'guided');
	const choices = $derived(options(p));
	const choiceClass = (value: number) => {
		const picked = answer === value;
		const right = reveal && isCorrectConvert(p, value);
		const wrong = reveal && picked && !right;
		return ['btn choice', { picked, right, wrong }];
	};
	const badgeKind = (value: number): 'right' | 'wrong' | 'picked' | null => {
		const picked = answer === value;
		const right = reveal && isCorrectConvert(p, value);
		if (right) return 'right';
		if (reveal && picked) return 'wrong';
		if (picked) return 'picked';
		return null;
	};
</script>

<div class={['practice', { choiceMode: !!choices, guided: showLadder, paper: !!note }]}>
	<div class="side">
		{#if showLadder}
			<div class="ladder-card">
				<UnitLadder from={p.from} to={p.to} showFactors={p.type !== 'factor'} />
			</div>
		{/if}
		<p class="ask">{question(p)}</p>
		{#if p.type !== 'factor'}
			<p class="eq" aria-label={equationSpoken(p, reveal)}>{equation(p, reveal)}</p>
		{/if}
	</div>

	{#if choices}
		<div class="options" role="radiogroup" aria-label={question(p)}>
			{#if note}<p class="note">{note}</p>{/if}
			<div class="choices">
				{#each choices as o (o.value)}
					<button
						type="button"
						class={choiceClass(o.value)}
						role="radio"
						aria-checked={answer === o.value}
						aria-label={o.spoken}
						disabled={locked}
						onclick={() => (answer = o.value)}
					>
						<span aria-hidden="true">{o.label}</span>
						{#if badgeKind(o.value) === 'right'}
							<span class="badge" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if badgeKind(o.value) === 'wrong'}
							<span class="badge wrong-badge" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{:else if badgeKind(o.value) === 'picked'}
							<span class="badge" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={6} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.25rem;
		width: 100%;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 19rem;
		min-width: 0;
		max-width: 100%;
	}
	.ladder-card {
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 0.9rem;
		padding: 0.3rem 0.5rem;
		box-sizing: border-box;
		width: min(100%, 19rem);
		display: flex;
		justify-content: center;
	}
	.ask {
		margin: 0;
		font-size: clamp(1.1rem, 3.2cqi, 1.35rem);
		text-align: center;
		line-height: 1.3;
	}
	.eq {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 2rem);
		font-weight: 700;
		text-align: center;
		white-space: normal;
	}
	.options {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 1 1 14rem;
		min-width: 0;
		max-width: 100%;
	}
	.choices {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
		width: min(100%, 16rem);
		max-width: 100%;
		box-sizing: border-box;
		padding: 0.2rem 0.25rem 0.25rem 0;
	}
	.choice {
		position: relative;
		font-family: var(--digits);
		font-size: clamp(1.1rem, 3.8cqi, 1.5rem);
		font-weight: 700;
		width: 100%;
		min-height: 52px;
		min-width: 0;
		padding: 0.45rem 0.5rem;
		box-sizing: border-box;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink, #222);
		outline-offset: 2px;
	}
	.right {
		background: #d7f5dc;
		outline: 3px solid var(--ink, #222);
		outline-offset: 2px;
	}
	.wrong {
		background: #ffe0e0;
		outline: 3px dashed var(--ink, #222);
		outline-offset: 2px;
	}
	.badge {
		position: absolute;
		top: -0.6rem;
		right: -0.6rem;
		display: grid;
		place-items: center;
		width: 1.4rem;
		height: 1.4rem;
		border: 2px solid var(--ink, #222);
		border-radius: 50%;
		background: #fff;
		font-family: var(--body, inherit);
		font-size: 0.9rem;
		line-height: 1;
	}
	.wrong-badge {
		border-style: dashed;
	}
	.note {
		margin: 0;
		color: var(--pencil);
		font-size: 1.05rem;
		text-align: center;
	}
	/* Upright phones: keep guided ladder compact so the Keypad fits below with no scrolling. */
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.guided .ladder-card {
			width: min(100%, 15rem, (100cqb - 18rem) * 1.8);
			padding: 0.2rem 0.35rem;
		}
		.ask {
			font-size: 1.05rem;
		}
		.eq {
			font-size: 1.25rem;
		}
	}
	/* Short landscape phones: compact ladder and tight spacing so everything sits on one screen. */
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem 0.75rem;
		}
		.side {
			flex: 1 1 11rem;
			gap: 0.25rem;
		}
		.guided .ladder-card {
			width: min(100%, 14rem, 110cqb);
			padding: 0.15rem 0.3rem;
		}
		.ask {
			font-size: 0.98rem;
			line-height: 1.2;
		}
		.eq {
			font-size: 1.15rem;
		}
		.choices {
			gap: 0.45rem;
			width: min(100%, 13rem);
		}
		.choice {
			font-size: 1.05rem;
			min-height: 44px;
			padding: 0.25rem 0.4rem;
		}
	}
</style>
