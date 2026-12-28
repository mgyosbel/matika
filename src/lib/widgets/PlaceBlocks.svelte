<script lang="ts">
	import { sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';
	import { BLOCKS, numberWord, placeCount, placesDown, placesFull, placesText } from '$lib/math/place-value';

	/**
	 * A number as thousand cubes (big purple cubes drawn in 3D), hundreds flats (green squares), tens rods (red)
	 * and unit cubes (blue). Each cube and flat is its own SVG at one shared scale (`--u` per drawing unit), so
	 * they wrap onto rows on a narrow screen instead of shrinking.
	 * `mode`: `show` just draws it; `group` starts with every cube loose and groups ten into a rod at a time;
	 * `break` breaks one ten into 10 units; `bundle` starts with the top place undone (every hundred as 10 rods,
	 * every thousand as 10 flats) and groups ten at a time. Calls ondone once grouped or broken.
	 * With three places or more the labels name every place, zeros included.
	 */
	let {
		thousands = 0,
		hundreds = 0,
		tens,
		units,
		mode = 'show',
		labels = true,
		compact = false,
		ondone = () => {}
	}: {
		thousands?: number;
		hundreds?: number;
		tens: number;
		units: number;
		mode?: 'show' | 'group' | 'break' | 'bundle';
		labels?: boolean;
		compact?: boolean;
		ondone?: () => void;
	} = $props();

	const U = 20;
	const GAP = 6;
	const F = U * 10;
	const D = 60;
	const CLASS = ['units', 'tens', 'hundreds', 'thousands'];

	// svelte-ignore state_referenced_locally
	const given = [units, tens, hundreds, thousands];
	/** How many places the picture is about: 2 (tens and units), 3 or 4. */
	// svelte-ignore state_referenced_locally
	const k = Math.max(2, given.findLastIndex((x) => x > 0) + 1, mode === 'bundle' ? 3 : 0);
	/** The place that ten pieces of the place below are grouped into, or 0 when nothing is grouped. */
	// svelte-ignore state_referenced_locally
	const into = mode === 'group' ? 1 : mode === 'bundle' ? k - 1 : 0;
	const start = [...given];
	if (into) {
		start[into - 1] += start[into] * 10;
		start[into] = 0;
	}
	let c = $state(start);
	let done = $state(false);

	const value = $derived(c.reduce((s, x, q) => s + x * 10 ** q, 0));
	const label = $derived(k > 2 ? placesFull(value, k) : placesText([c[0], c[1]]));
	const looseCols = $derived(c[0] > 10 ? 10 : 5);

	const bigCube = (i: number) => {
		const [x, y, S, o] = [2, 2, F - 2, { stroke: 'var(--thousands)', fillStyle: 'solid' }];
		return [
			...sketchPolygon([[x, y + D], [x + D, y], [x + D + S, y], [x + S, y + D]], { ...o, seed: i * 13 + 501, fill: '#efe3f8' }),
			...sketchPolygon([[x + S, y + D], [x + S + D, y], [x + S + D, y + S], [x + S, y + D + S]], { ...o, seed: i * 13 + 502, fill: '#c7a9e0' }),
			...sketchRect(x, y + D, S, S, { ...o, seed: i * 13 + 503, fill: '#dccaef' }),
			...Array.from({ length: 9 }, (_, j) => [
				...sketchRect(x, y + D + (j + 1) * U, S, 0.1, { seed: i * 13 + j + 504, stroke: 'var(--thousands)', strokeWidth: 1 }),
				...sketchRect(x + (j + 1) * U, y + D, 0.1, S, { seed: i * 13 + j + 604, stroke: 'var(--thousands)', strokeWidth: 1 })
			]).flat()
		];
	};
	const flat = (i: number) => [
		...sketchRect(2, 2, F - 2, F - 2, { seed: i * 11 + 301, stroke: 'var(--hundreds)', fill: '#c4e8cf', fillStyle: 'solid' }),
		...Array.from({ length: 9 }, (_, j) => [
			...sketchRect(2, 2 + (j + 1) * U, F - 2, 0.1, { seed: i * 11 + j + 302, stroke: 'var(--hundreds)', strokeWidth: 1 }),
			...sketchRect(2 + (j + 1) * U, 2, 0.1, F - 2, { seed: i * 11 + j + 402, stroke: 'var(--hundreds)', strokeWidth: 1 })
		]).flat()
	];
	const rod = (i: number) => {
		const x = i * (U + GAP) + 2;
		return [
			...sketchRect(x, 2, U - 2, F - 2, { seed: i * 7 + 1, stroke: 'var(--tens)', fill: '#f6c9c5', fillStyle: 'solid' }),
			...Array.from({ length: 9 }, (_, j) => sketchRect(x, 2 + (j + 1) * U, U - 2, 0.1, { seed: i * 7 + j + 2, stroke: 'var(--tens)', strokeWidth: 1 })).flat()
		];
	};
	const cube = (i: number) =>
		sketchRect((i % looseCols) * U + 2, Math.floor(i / looseCols) * U + 2, U - 4, U - 4, {
			seed: i * 3 + 101,
			stroke: 'var(--units)',
			fill: '#c3d6f7',
			fillStyle: 'solid'
		});

	/** Cubes go two to a row and flats in two rows, so a picture keeps its shape until the screen is too narrow. */
	const perRow = (q: number) => (q === 3 ? 2 : Math.ceil(c[2] / 2));

	function finish() {
		done = true;
		speak(`${label}. ¡Es el ${numberWord(value)}!`);
		ondone();
	}

	function make() {
		if (c[into - 1] < 10) return;
		c[into] += 1;
		c[into - 1] -= 10;
		if (c[into - 1] < 10) finish();
		else speak(placeCount(c[into], into));
	}

	function breakTen() {
		if (c[1] < 1 || done) return;
		c[1] -= 1;
		c[0] += 10;
		finish();
	}
</script>

{#snippet svg(w: number, h: number, paths: ReturnType<typeof flat>)}
	<svg viewBox="0 0 {w} {h}" style:width="calc({w} * var(--u))" style:height="calc({h} * var(--u))" aria-hidden="true">
		<Sketch {paths} />
	</svg>
{/snippet}

<div class={['place-blocks', { compact, wide: k > 2 }]}>
	<div class="pieces" role="img" aria-label={label}>
		{#if c[3]}
			<div class="group" style:max-width="calc({perRow(3) * (F + D + 4)} * var(--u) + {perRow(3)} * 0.5rem)">
				{#each Array.from({ length: c[3] }, (_, i) => i) as i (i)}{@render svg(F + D + 4, F + D + 4, bigCube(i))}{/each}
			</div>
		{/if}
		{#if c[2]}
			<div class="group" style:max-width="calc({perRow(2) * (F + 4)} * var(--u) + {perRow(2)} * 0.5rem)">
				{#each Array.from({ length: c[2] }, (_, i) => i) as i (i)}{@render svg(F + 4, F + 4, flat(i))}{/each}
			</div>
		{/if}
		{#if c[1]}
			{@render svg(c[1] * (U + GAP), F + 4, Array.from({ length: c[1] }, (_, i) => rod(i)).flat())}
		{/if}
		{#if c[0]}
			{@render svg(looseCols * U + 4, Math.ceil(c[0] / looseCols) * U + 4, Array.from({ length: c[0] }, (_, i) => cube(i)).flat())}
		{/if}
	</div>
	{#if labels}
		<p class="count">
			{#each placesDown(k) as q (q)}<b class={CLASS[q]}>{placeCount(c[q], q)}</b>{q > 1 ? ', ' : q === 1 ? ' y ' : ''}{/each}
		</p>
	{/if}
	{#if into && c[into - 1] >= 10}
		<button class="btn primary" onclick={make}>Hacer {BLOCKS[into].made}</button>
	{:else if mode === 'break' && !done}
		<button class="btn primary" onclick={breakTen}>Romper una decena</button>
	{/if}
</div>

<style>
	.place-blocks {
		--u: min(1.1px, 0.3cqi);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		max-width: 100%;
	}
	.compact {
		--u: min(0.75px, 0.2cqi);
	}
	.wide {
		--u: min(0.6px, 0.16cqi);
	}
	.wide.compact {
		--u: min(0.4px, 0.12cqi);
	}
	/* Phones held upright: tall but narrow, so the height caps the pieces too. */
	@media (orientation: portrait) {
		.place-blocks {
			--u: min(1.1px, 0.3cqi, 0.075vh);
		}
		.compact {
			--u: min(0.75px, 0.2cqi, 0.07vh);
		}
		.wide {
			--u: min(0.6px, 0.16cqi, 0.03vh);
		}
		.wide.compact {
			--u: min(0.4px, 0.12cqi, 0.025vh);
		}
	}
	/* Short landscape phones: the height caps the pieces too. */
	@media (max-height: 500px) {
		.place-blocks {
			--u: min(1.1px, 0.3cqi, 0.18vh);
		}
		.compact {
			--u: min(0.75px, 0.2cqi, 0.12vh);
		}
		.wide {
			--u: min(0.6px, 0.16cqi, 0.07vh);
		}
		.wide.compact {
			--u: min(0.4px, 0.12cqi, 0.055vh);
		}
	}
	.pieces,
	.group {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: center;
		gap: 0.5rem;
		max-width: 100%;
	}
	svg {
		flex: none;
	}
	.count {
		margin: 0;
		font-size: 1.3rem;
		text-align: center;
	}
	.thousands {
		color: var(--thousands);
	}
	.hundreds {
		color: var(--hundreds);
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	.btn {
		min-height: 44px;
		font-size: 1.3rem;
		padding: 0.5rem 1.5rem;
	}
</style>
