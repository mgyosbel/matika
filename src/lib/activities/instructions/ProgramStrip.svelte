<script lang="ts">
	import { DIR_LABEL, veces, type Dir, type Instr } from '$lib/math/instructions';
	import ArrowIcon from './ArrowIcon.svelte';

	/**
	 * Renders a program (steps and «Repetir N veces» loop blocks) or an interactive strip of steps
	 * for debugging (find-bug). In pickable mode, every chip is a ≥ 44 px button with no answer leaks.
	 */
	let {
		program,
		activeIndex = -1,
		activeLoopRound = -1,
		pickable = false,
		answer = $bindable(null),
		locked = false,
		revealBug = null,
		revealFix = null,
		compact = false
	}: {
		program: Instr[];
		activeIndex?: number;
		activeLoopRound?: number;
		pickable?: boolean;
		answer?: number | null;
		locked?: boolean;
		revealBug?: number | null;
		revealFix?: Dir | null;
		compact?: boolean;
	} = $props();

	function pickStep(i: number) {
		if (!pickable || locked) return;
		answer = i;
	}

	const isPicked = (i: number) => pickable && answer === i;
	const isRight = (i: number) => pickable && revealBug !== null && revealBug === i;
	const isWrongPicked = (i: number) => pickable && revealBug !== null && isPicked(i) && revealBug !== i;
	const isActive = (i: number) => !pickable && activeIndex === i;
</script>

<div class={['strip', { compact, pickable }]} role={pickable ? 'radiogroup' : undefined} aria-label={pickable ? 'Pasos del programa' : 'Instrucciones'}>
	{#each program as instr, i (i)}
		{#if instr.kind === 'step'}
			{#if pickable}
				<button
					type="button"
					class={[
						'btn',
						'chip',
						{
							picked: isPicked(i) && revealBug === null,
							right: isRight(i),
							wrong: isWrongPicked(i)
						}
					]}
					role="radio"
					aria-checked={isPicked(i)}
					aria-label={`Paso ${i + 1}: ${DIR_LABEL[isRight(i) && revealFix ? revealFix : instr.dir]}`}
					disabled={locked}
					onclick={() => pickStep(i)}
				>
					<span class="num">{i + 1}</span>
					<ArrowIcon dir={isRight(i) && revealFix ? revealFix : instr.dir} size="1.25rem" />
					{#if isRight(i)}
						<span class="badge ok" aria-hidden="true">&#x2713;&#xFE0E;</span>
					{:else if isPicked(i) && revealBug === null}
						<span class="badge sel" aria-hidden="true">&#x2713;&#xFE0E;</span>
					{:else if isWrongPicked(i)}
						<span class="badge no" aria-hidden="true">&#x2717;&#xFE0E;</span>
					{/if}
				</button>
			{:else}
				<span class={['chip', { active: isActive(i) }]} aria-label={`Paso ${i + 1}: ${DIR_LABEL[instr.dir]}`}>
					<ArrowIcon dir={instr.dir} size={compact ? '1.1rem' : '1.3rem'} />
				</span>
			{/if}
		{:else}
			<div class={['loop-box', { active: activeIndex === i }]} role="group" aria-label={`Repetir ${veces(instr.times)}`}>
				<span class="loop-head">
					Repetir <b>{veces(instr.times)}</b>
					{#if activeIndex === i && activeLoopRound > 0}
						<span class="round">({activeLoopRound}/{instr.times})</span>
					{/if}
				</span>
				<div class="loop-body">
					{#each instr.body as dir, j (j)}
						<span class="chip inner" aria-label={DIR_LABEL[dir]}>
							<ArrowIcon {dir} size={compact ? '1.05rem' : '1.25rem'} />
						</span>
					{/each}
				</div>
			</div>
		{/if}
	{/each}
</div>

<style>
	.strip {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		max-width: 100%;
	}
	.strip.compact {
		gap: 0.25rem;
	}
	.chip {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.15rem;
		min-width: 2.3rem;
		min-height: 2.3rem;
		padding: 0.2rem 0.4rem;
		border: 2px solid var(--ink);
		border-radius: 0.65rem;
		background: #fff;
		color: var(--ink);
		font-weight: 700;
		flex: none;
	}
	.strip.compact .chip {
		min-width: 1.7rem;
		min-height: 1.7rem;
		padding: 0.1rem 0.2rem;
		border-radius: 0.45rem;
	}
	.chip.inner {
		min-width: 2rem;
		min-height: 2rem;
		background: #fffdf5;
	}
	.strip.compact .chip.inner {
		min-width: 1.6rem;
		min-height: 1.6rem;
	}
	button.chip {
		min-width: 48px;
		min-height: 48px;
		padding: 0.25rem 0.5rem;
		flex-direction: column;
		gap: 0;
		cursor: pointer;
	}
	.num {
		font-family: var(--digits);
		font-size: 0.72rem;
		line-height: 1;
		opacity: 0.78;
	}
	.chip.active,
	.loop-box.active {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 1px;
	}
	.chip.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.chip.right {
		background: #d9f3e0;
		outline: 3px solid var(--good);
		outline-offset: 2px;
	}
	.chip.wrong {
		background: #fbe1e1;
		border-style: dashed;
		outline: 3px dashed var(--ink);
		outline-offset: 2px;
	}
	.loop-box {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		padding: 0.3rem 0.55rem;
		border: 2.5px dashed var(--ink);
		border-radius: 0.8rem;
		background: #f3f7ff;
	}
	.strip.compact .loop-box {
		flex-direction: row;
		gap: 0.35rem;
		padding: 0.2rem 0.45rem;
		border-width: 2px;
	}
	.loop-head {
		font-size: clamp(0.88rem, 3.2cqi, 1.05rem);
		white-space: nowrap;
		line-height: 1.15;
	}
	.round {
		font-family: var(--digits);
		font-size: 0.85em;
		margin-left: 0.2rem;
	}
	.loop-body {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}
	.badge {
		position: absolute;
		top: -0.5rem;
		right: -0.5rem;
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-size: 0.8rem;
		line-height: 1;
	}
	.badge.sel {
		border-color: var(--ink);
		color: var(--ink);
	}
	.badge.ok {
		border-color: var(--good);
		color: var(--good);
	}
	.badge.no {
		border-style: dashed;
		color: var(--ink);
	}
	@media (max-height: 500px) {
		.strip {
			gap: 0.25rem;
		}
		button.chip {
			min-width: 44px;
			min-height: 44px;
			padding: 0.15rem 0.25rem;
		}
		.loop-box {
			padding: 0.2rem 0.4rem;
		}
		.loop-head {
			font-size: 0.88rem;
		}
	}
</style>
