<script lang="ts">
	import { SET_ITEMS, splitFractionShape, type FractionRepr, type SetItem } from '$lib/math/fractions';
	import { sketchPath, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';

	/**
	 * Interactive tap-to-shade Widget for `build` problems on circles (den ≤ 5),
	 * rectangles, bars and countable sets (den 2–10).
	 * All tap targets stay ≥ 44×44 px across all four viewport sizes.
	 */
	let {
		repr,
		den,
		item = 'manzana',
		locked = false,
		count = $bindable(null)
	}: {
		repr: FractionRepr;
		den: number;
		item?: SetItem;
		locked?: boolean;
		count?: number | null;
	} = $props();

	// svelte-ignore state_referenced_locally
	let picked = $state<boolean[]>(Array.from({ length: den }, () => false));

	$effect(() => {
		if (picked.length !== den) picked = Array.from({ length: den }, () => false);
	});

	$effect(() => {
		const n = picked.filter(Boolean).length;
		count = n === 0 ? null : n;
	});

	function toggle(i: number) {
		if (locked) return;
		picked[i] = !picked[i];
	}

	const selectedCount = $derived(picked.filter(Boolean).length);

	const cols = $derived.by(() => {
		if (repr === 'set') return den <= 5 ? den : Math.ceil(den / 2);
		if (repr === 'bar') return den <= 7 ? den : Math.ceil(den / 2);
		// rectangle
		if (den === 4) return 2;
		if (den === 6) return 3;
		if (den === 8) return 4;
		if (den === 9) return 3;
		if (den === 10) return 5;
		return den;
	});

	const circleSplit = $derived(splitFractionShape('circle', den, true, 0));
	const circleOutline = $derived(sketchPath(circleSplit.outline, { seed: 5, stroke: 'var(--ink)', strokeWidth: 3.2, roughness: 0.7 }));

	const noun = $derived(SET_ITEMS[item]);
	const iconPaths = $derived<SketchPath[]>(
		ICONS[noun.icon].flatMap((p, i) =>
			sketchPath(p.d, {
				seed: 9 + i,
				stroke: 'var(--ink)',
				strokeWidth: 4,
				fill: p.fill,
				fillStyle: p.solid ? 'solid' : 'hachure',
				hachureGap: 8,
				fillWeight: 2
			})
		)
	);
</script>

<div class="builder">
	{#if repr === 'circle'}
		<svg class="circle-svg" viewBox="14 14 172 172" role="group" aria-label="Toca las partes para pintar">
			<defs>
				<pattern id="frac-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-41)">
					<rect width="8" height="8" fill="#cfe3ff" />
					<line x1="0" y1="0" x2="0" y2="8" stroke="#4a86e8" stroke-width="3.2" />
				</pattern>
			</defs>
			{#each circleSplit.pieces as piece, i (i)}
				{@const on = picked[i]}
				<path
					d={piece.d}
					class={['slice', { on }]}
					role="button"
					tabindex={locked ? -1 : 0}
					aria-pressed={on}
					aria-label="Parte {i + 1}, {on ? 'pintada' : 'sin pintar'}"
					onclick={() => toggle(i)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							toggle(i);
						}
					}}
				/>
			{/each}
			<g pointer-events="none">
				<Sketch paths={circleOutline} />
			</g>
		</svg>
	{:else if repr === 'set'}
		<div class="set-grid" style:--cols={cols} role="group" aria-label="Toca los objetos para marcar">
			{#each Array.from({ length: den }) as _, i (i)}
				{@const on = picked[i]}
				<button
					type="button"
					class={['set-btn', { on }]}
					disabled={locked}
					aria-pressed={on}
					aria-label="{noun.one} {i + 1}, {on ? (noun.fem ? 'marcada' : 'marcado') : 'sin marcar'}"
					onclick={() => toggle(i)}
				>
					<svg viewBox="0 0 100 100" aria-hidden="true">
						<Sketch paths={iconPaths} />
					</svg>
					{#if on}<span class="dot" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
				</button>
			{/each}
		</div>
	{:else}
		<div class={['part-grid', repr, { dense: den >= 6 }]} style:--cols={cols} role="group" aria-label="Toca las partes para pintar">
			{#each Array.from({ length: den }) as _, i (i)}
				{@const on = picked[i]}
				<button
					type="button"
					class={['cell-btn', { on }]}
					disabled={locked}
					aria-pressed={on}
					aria-label="Parte {i + 1}, {on ? 'pintada' : 'sin pintar'}"
					onclick={() => toggle(i)}
				>
					<span class="cell-label" aria-hidden="true">{on ? '✓︎' : i + 1}</span>
				</button>
			{/each}
		</div>
	{/if}
	<p class="tally" aria-live="polite">
		{selectedCount === 1 ? '1 parte marcada' : `${selectedCount} partes marcadas`} de {den}
	</p>
</div>

<style>
	.builder {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.8cqb, 0.7rem);
		width: 100%;
	}
	.circle-svg {
		width: min(clamp(11.5rem, 52cqi, 16rem), 56cqb);
		max-width: 100%;
		height: auto;
		display: block;
	}
	.slice {
		fill: #fffdf7;
		stroke: var(--ink);
		stroke-width: 2.8;
		cursor: pointer;
		transition: fill 120ms ease;
	}
	.slice.on {
		fill: url(#frac-hatch);
		stroke-width: 4;
	}
	.slice:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.part-grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(44px, 1fr));
		gap: 3px;
		padding: 3px;
		border: 3px solid var(--ink);
		border-radius: 10px;
		background: var(--ink);
		max-width: min(100%, 30rem);
		width: 100%;
	}
	.part-grid.rectangle {
		max-width: min(100%, 24rem);
	}
	.cell-btn {
		appearance: none;
		border: none;
		border-radius: 6px;
		background: #fffdf7;
		color: var(--pencil);
		min-width: 44px;
		min-height: clamp(48px, 14cqb, 72px);
		cursor: pointer;
		font-family: var(--digits);
		font-size: clamp(0.95rem, 3cqi, 1.2rem);
		font-weight: 700;
		display: grid;
		place-items: center;
		padding: 0;
	}
	.cell-btn.on {
		background: repeating-linear-gradient(-41deg, #b9d4ff, #b9d4ff 5px, #4a86e8 5px, #4a86e8 8.5px);
		color: var(--ink);
		box-shadow: inset 0 0 0 3px var(--ink);
	}
	.cell-label {
		background: rgba(255, 253, 247, 0.9);
		border-radius: 50%;
		min-width: 1.5rem;
		min-height: 1.5rem;
		display: grid;
		place-items: center;
		line-height: 1;
	}
	.set-grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(48px, 4.4rem));
		justify-content: center;
		gap: clamp(0.3rem, 1.6cqi, 0.6rem);
		max-width: 100%;
	}
	.set-btn {
		position: relative;
		appearance: none;
		border: 2.5px solid var(--pencil);
		border-radius: 10px;
		background: #fffdf7;
		min-width: 48px;
		min-height: 48px;
		aspect-ratio: 1;
		padding: 0.35rem;
		cursor: pointer;
		display: grid;
		place-items: center;
	}
	.set-btn svg {
		width: 100%;
		height: 100%;
	}
	.set-btn.on {
		border: 3.5px solid var(--ink);
		background: repeating-linear-gradient(-41deg, #cfe3ff, #cfe3ff 6px, #7baaf7 6px, #7baaf7 9px);
	}
	.dot {
		position: absolute;
		top: -0.35rem;
		right: -0.35rem;
		width: 1.25rem;
		height: 1.25rem;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 2px solid var(--ink);
		background: #fff;
		color: var(--ink);
		font-size: 0.8rem;
		font-weight: 700;
		line-height: 1;
	}
	.tally {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(0.9rem, 3cqi, 1.15rem);
		color: var(--pencil);
		font-weight: 700;
	}
	@media (max-height: 500px) {
		.builder {
			gap: 0.25rem;
		}
		.cell-btn {
			min-height: 48px;
		}
		.set-grid {
			grid-template-columns: repeat(var(--cols), minmax(48px, 3.8rem));
		}
		.circle-svg {
			width: min(11.5rem, 58cqb);
		}
		.tally {
			font-size: 0.88rem;
		}
	}
</style>
