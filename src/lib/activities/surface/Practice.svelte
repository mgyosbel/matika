<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { isCorrectSurface, type SurfaceProblem } from '$lib/math/surface';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { equation, equationSpoken, options, question } from './activity';
	import SurfaceVisual from './SurfaceVisual.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		showAsk = true
	}: {
		problem: SurfaceProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const showLadder = $derived(support === 'guided');
	const choices = $derived(options(p));

	const choiceClass = (value: number) => {
		const picked = answer === value;
		const right = reveal && isCorrectSurface(p, value);
		const wrong = reveal && picked && !right;
		return ['btn choice', { picked, right, wrong }];
	};
	const badgeKind = (value: number): 'right' | 'wrong' | 'picked' | null => {
		const picked = answer === value;
		const right = reveal && isCorrectSurface(p, value);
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
				<SurfaceVisual from={p.from} to={p.to} showFactors={p.type !== 'factor'} />
			</div>
		{/if}
		{#if showAsk}
			<p class="ask">{question(p)}</p>
		{/if}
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
		<NumberEntry {note} text="" maxLength={7} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
		width: 100%;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		min-width: 0;
		flex: 1 1 260px;
	}
	.ladder-card {
		width: 100%;
		max-width: 340px;
	}
	.ask {
		font-size: clamp(1rem, 2.4cqi, 1.3rem);
		font-weight: 600;
		text-align: center;
		margin: 0;
		color: var(--ink);
	}
	.eq {
		font-size: clamp(1.25rem, 3.2cqi, 1.9rem);
		font-weight: 700;
		margin: 0;
		color: var(--ink);
		text-align: center;
	}
	.options {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 320px;
	}
	.note {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 600;
		color: var(--ink);
	}
	.choices {
		display: grid;
		grid-template-columns: repeat(2, minmax(120px, 1fr));
		gap: 0.65rem;
		width: 100%;
	}
	.choice {
		min-height: 52px;
		font-size: clamp(1.05rem, 2.4cqi, 1.25rem);
		font-weight: 700;
		color: var(--ink);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		border: 2px solid var(--ink);
	}
	.choice.picked {
		outline: 3px solid var(--ink);
		outline-offset: 1px;
	}
	.choice.right {
		border-style: solid;
	}
	.choice.wrong {
		border-style: dashed;
	}
	.badge {
		font-size: 1.1em;
		font-weight: 800;
	}
</style>
