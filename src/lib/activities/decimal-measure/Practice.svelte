<script lang="ts">
	import rough from 'roughjs';
	import type { Support } from '$lib/engine/types';
	import type { DecimalMeasureProblem } from '$lib/math/decimal-measure';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';

	let {
		problem,
		answer = $bindable(null),
		work = $bindable(null),
		reveal,
		locked
	}: {
		problem: DecimalMeasureProblem;
		support: Support;
		answer?: number | null;
		work?: null;
		reveal: boolean;
		locked: boolean;
	} = $props();
	void work;

	let svgEl: SVGSVGElement | undefined = $state();

	const options = $derived(
		problem.options.map((o, value) => ({
			value,
			label: o.label
		}))
	);

	const showAsk = true;

	$effect(() => {
		if (!svgEl || !problem.equation) return;
		while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
		const rc = rough.svg(svgEl);
		svgEl.appendChild(
			rc.rectangle(4, 4, 352, 68, {
				roughness: 1.2,
				strokeWidth: 2,
				stroke: '#2c3e50',
				fill: '#f7fafc',
				fillStyle: 'solid'
			})
		);
	});
</script>

<div class="practice">
	<div class="visual">
		{#if showAsk}
			<p class="ask">{problem.prompt}</p>
		{/if}
		{#if problem.equation}
			<div class="eq-card">
				<svg bind:this={svgEl} viewBox="0 0 360 76" class="eq-frame" aria-hidden="true"></svg>
				<span class="eq-text" aria-label={problem.equationSpoken ?? problem.equation}>{problem.equation}</span>
			</div>
		{/if}
	</div>

	<div class="controls">
		<MultipleChoice {options} bind:answer {locked} tick={reveal && answer === problem.correct} />
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		width: 100%;
	}
	.visual {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		max-width: 100%;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 3.2cqi, 1.25rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.eq-card {
		position: relative;
		width: min(100%, 340px, 55cqi);
		max-height: 24cqb;
		aspect-ratio: 360 / 76;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.eq-frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.eq-text {
		position: relative;
		font-size: clamp(1.1rem, 4cqi, 1.5rem);
		font-weight: 800;
		color: var(--ink);
		padding: 0 0.75rem;
		text-align: center;
	}
	.controls {
		width: min(100%, 420px);
	}
	@media (orientation: landscape) and (min-height: 501px) {
		.practice {
			flex-direction: row;
			align-items: center;
		}
		.visual {
			flex: 1 1 0;
		}
		.controls {
			flex: 1 1 0;
			max-width: 360px;
		}
	}
	@media (max-height: 500px) {
		.practice {
			flex-direction: row;
			align-items: center;
			gap: 0.5rem;
		}
		.visual {
			flex: 1 1 0;
		}
		.controls {
			flex: 1 1 0;
		}
		.eq-card {
			max-width: 240px;
		}
	}
</style>
