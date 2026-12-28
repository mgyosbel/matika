<script lang="ts">
	import { sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';
	import { numberWord, placeCount } from '$lib/math/place-value';
	import { placesFull, placesText } from './activity';

	/**
	 * A number as thousand cubes (big purple cubes drawn in 3D), hundreds flats (green squares), tens rods (red)
	 * and unit cubes (blue), drawn in a scalable SVG.
	 * `mode`: `show` just draws it; `group` starts with every cube loose and groups ten at a time;
	 * `break` breaks one ten into 10 units; `bundle` starts with the top place undone (every hundred as loose
	 * rods, or with thousands every thousand as loose flats) and groups ten at a time. Calls ondone once grouped or broken.
	 * With hundreds or thousands (or `bundle`) the labels name every place, zeros included.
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
	// svelte-ignore state_referenced_locally
	const four = thousands > 0;
	// svelte-ignore state_referenced_locally
	const bundling = mode === 'bundle';
	// svelte-ignore state_referenced_locally
	const wide = four || hundreds > 0 || bundling;
	// svelte-ignore state_referenced_locally
	let m = $state(bundling ? 0 : thousands);
	// svelte-ignore state_referenced_locally
	let h = $state(bundling ? (four ? thousands * 10 + hundreds : 0) : hundreds);
	// svelte-ignore state_referenced_locally
	let t = $state(mode === 'group' ? 0 : bundling && !four ? hundreds * 10 + tens : tens);
	// svelte-ignore state_referenced_locally
	let u = $state(mode === 'group' ? tens * 10 + units : units);
	let done = $state(false);

	const looseCols = $derived(u > 10 ? 10 : 5);
	// Flats go in two rows so the picture stays tall enough to count; rods stay in one row so they never look like a flat.
	const cubeRows = $derived(m > 1 ? 2 : 1);
	const cubesW = $derived(Math.ceil(m / cubeRows) * (F + D + GAP) + (m ? GAP : 0));
	const flatRows = $derived(h > 1 ? 2 : 1);
	const flatsW = $derived(cubesW + Math.ceil(h / flatRows) * (F + GAP) + (h ? GAP : 0));
	const rodRows = 1;
	const rodsW = $derived(Math.ceil(t / rodRows) * (U + GAP));
	const looseRows = $derived(Math.ceil(u / looseCols));
	const width = $derived(Math.max(flatsW + rodsW + (u ? looseCols * U + (t ? 2 * GAP : 0) : 0), U * 5));
	const height = $derived(
		Math.max(
			m ? cubeRows * (F + D + GAP) - GAP : 0,
			h || t ? Math.max(h ? flatRows : 0, t ? rodRows : 0) * (F + GAP) - GAP : 0,
			looseRows * U,
			U
		) + 4
	);

	/** A thousand: a big cube with a gridded front, a top and a side, so its shape sets it apart from a flat. */
	const bigCube = (i: number) => {
		const [x, y] = [Math.floor(i / cubeRows) * (F + D + GAP) + 2, (i % cubeRows) * (F + D + GAP) + 2];
		const [S, o] = [F - 2, { stroke: 'var(--thousands)', fillStyle: 'solid' }];
		return [
			...sketchPolygon([[x, y + D], [x + D, y], [x + D + S, y], [x + S, y + D]], { ...o, seed: i * 13 + 501, fill: '#efe3f8' }),
			...sketchPolygon([[x + S, y + D], [x + S + D, y], [x + S + D, y + S], [x + S, y + D + S]], { ...o, seed: i * 13 + 502, fill: '#c7a9e0' }),
			...sketchRect(x, y + D, S, S, { ...o, seed: i * 13 + 503, fill: '#dccaef' }),
			...Array.from({ length: 9 }, (_, k) => [
				...sketchRect(x, y + D + (k + 1) * U, S, 0.1, { seed: i * 13 + k + 504, stroke: 'var(--thousands)', strokeWidth: 1 }),
				...sketchRect(x + (k + 1) * U, y + D, 0.1, S, { seed: i * 13 + k + 604, stroke: 'var(--thousands)', strokeWidth: 1 })
			]).flat()
		];
	};

	const flat = (i: number) => {
		const [x, y] = [cubesW + Math.floor(i / flatRows) * (F + GAP) + 2, (i % flatRows) * (F + GAP) + 2];
		return [
			...sketchRect(x, y, F - 2, F - 2, { seed: i * 11 + 301, stroke: 'var(--hundreds)', fill: '#c4e8cf', fillStyle: 'solid' }),
			...Array.from({ length: 9 }, (_, k) => [
				...sketchRect(x, y + (k + 1) * U, F - 2, 0.1, { seed: i * 11 + k + 302, stroke: 'var(--hundreds)', strokeWidth: 1 }),
				...sketchRect(x + (k + 1) * U, y, 0.1, F - 2, { seed: i * 11 + k + 402, stroke: 'var(--hundreds)', strokeWidth: 1 })
			]).flat()
		];
	};
	const rod = (i: number) => {
		const [x, y] = [flatsW + Math.floor(i / rodRows) * (U + GAP) + 2, (i % rodRows) * (F + GAP) + 2];
		return [
			...sketchRect(x, y, U - 2, U * 10 - 2, { seed: i * 7 + 1, stroke: 'var(--tens)', fill: '#f6c9c5', fillStyle: 'solid' }),
			...Array.from({ length: 9 }, (_, k) =>
				sketchRect(x, y + (k + 1) * U, U - 2, 0.1, { seed: i * 7 + k + 2, stroke: 'var(--tens)', strokeWidth: 1 })
			).flat()
		];
	};
	const cube = (i: number) => {
		const x0 = flatsW + rodsW + (t ? 2 * GAP : 0);
		const [x, y] = [x0 + (i % looseCols) * U, Math.floor(i / looseCols) * U];
		return sketchRect(x + 2, y + 2, U - 4, U - 4, { seed: i * 3 + 101, stroke: 'var(--units)', fill: '#c3d6f7', fillStyle: 'solid' });
	};

	const value = $derived(m * 1000 + h * 100 + t * 10 + u);
	const label = $derived(wide ? placesFull(value, four ? 4 : 3) : placesText([u, t]));

	function finish() {
		done = true;
		speak(`${label}. ¡Es el ${numberWord(value)}!`);
		ondone();
	}

	function bundle() {
		if (four) {
			if (h < 10) return;
			m += 1;
			h -= 10;
			if (h < 10) finish();
			else speak(placeCount(m, 3));
			return;
		}
		if (t < 10) return;
		h += 1;
		t -= 10;
		if (t < 10) finish();
		else speak(placeCount(h, 2));
	}

	function group() {
		if (u < 10) return;
		t += 1;
		u -= 10;
		if (u < 10) finish();
		else speak(placeCount(t, 1));
	}

	function breakTen() {
		if (t < 1 || done) return;
		t -= 1;
		u += 10;
		finish();
	}
</script>

<div class={['place-blocks', { compact, wide, four }]}>
	<svg viewBox="0 0 {width} {height}" role="img" aria-label={label}>
		{#each Array.from({ length: m }, (_, i) => i) as i (i)}
			<Sketch paths={bigCube(i)} />
		{/each}
		{#each Array.from({ length: h }, (_, i) => i) as i (i)}
			<Sketch paths={flat(i)} />
		{/each}
		{#each Array.from({ length: t }, (_, i) => i) as i (i)}
			<Sketch paths={rod(i)} />
		{/each}
		{#each Array.from({ length: u }, (_, i) => i) as i (i)}
			<Sketch paths={cube(i)} />
		{/each}
	</svg>
	{#if labels && four}
		<p class="count">
			<b class="thousands">{placeCount(m, 3)}</b>, <b class="hundreds">{placeCount(h, 2)}</b>, <b class="tens">{placeCount(t, 1)}</b> y
			<b class="units">{placeCount(u, 0)}</b>
		</p>
	{:else if labels && wide}
		<p class="count">
			<b class="hundreds">{placeCount(h, 2)}</b>, <b class="tens">{placeCount(t, 1)}</b> y <b class="units">{placeCount(u, 0)}</b>
		</p>
	{:else if labels}
		<p class="count"><b class="tens">{placeCount(t, 1)}</b> y <b class="units">{placeCount(u, 0)}</b></p>
	{/if}
	{#if mode === 'group' && u >= 10}
		<button class="btn primary" onclick={group}>Hacer una decena</button>
	{:else if mode === 'bundle' && four && h >= 10}
		<button class="btn primary" onclick={bundle}>Hacer un millar</button>
	{:else if mode === 'bundle' && !four && t >= 10}
		<button class="btn primary" onclick={bundle}>Hacer una centena</button>
	{:else if mode === 'break' && !done}
		<button class="btn primary" onclick={breakTen}>Romper una decena</button>
	{/if}
</div>

<style>
	.place-blocks {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: min(100%, 26rem);
	}
	svg {
		width: 100%;
		max-height: 14rem;
	}
	.compact svg {
		max-height: 10rem;
	}
	.wide {
		width: min(100%, 34rem);
	}
	.wide.compact {
		width: min(100%, 20rem);
	}
	.wide.compact svg {
		max-height: 8rem;
	}
	.four {
		width: min(100%, 44rem);
	}
	.four.compact {
		width: min(100%, 28rem);
	}
	.four svg {
		max-height: 16rem;
	}
	.four.compact svg {
		max-height: 10rem;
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
