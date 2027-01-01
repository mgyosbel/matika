<script lang="ts">
	import { hasBlank, sideText, sideValue, type Side } from '$lib/math/equality';
	import { sketchCircle, sketchLine, sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn balanza with one side of an equality on each pan, as counters: the first number solid blue,
	 * the second orange and hatched, so they differ by more than colour; a subtraction shows what it is worth.
	 * The blank is a dashed box with «?», filled with counters once `hole` is given. The pan worth more goes
	 * down; with an unfilled blank the equality is taken as given, so the beam stays level.
	 */
	let { left, right, hole = null }: { left: Side; right: Side; hole?: number | null } = $props();

	const unknown = $derived(hole === null && (hasBlank(left) || hasBlank(right)));
	const diff = $derived(unknown ? 0 : sideValue(left, hole ?? 0) - sideValue(right, hole ?? 0));
	const angle = $derived(diff === 0 ? 0 : diff > 0 ? -0.14 : 0.14);

	const WIDTH = 440;
	const PIVOT = { x: WIDTH / 2, y: 150 };
	const ARM = 150;
	const ends = $derived([-1, 1].map((dir) => ({ x: PIVOT.x + dir * ARM * Math.cos(angle), y: PIVOT.y + dir * ARM * Math.sin(angle) })));

	const COUNTER_SIZE = 15;

	const dot = (x: number, y: number, second: boolean, seed: number) =>
		sketchCircle(x, y, COUNTER_SIZE - 2, {
			seed,
			stroke: 'var(--ink)',
			fill: second ? '#f7a86b' : '#7fb3f0',
			fillStyle: second ? 'hachure' : 'solid',
			hachureGap: 4,
			fillWeight: 2
		});

	/** A side's counters piled on its pan, centred on x = 0 with the pan at y = 0. */
	function pile(side: Side, seed: number) {
		// A subtraction is piled as what it is worth (13 − 6 as 7); with a blank, its worth is unknown: only the box.
		const isSub = side.op === '-';
		const hasBox = hasBlank(side);
		const count = isSub ? (hasBox ? 0 : sideValue(side)) : (side.a ?? 0) + (side.op ? (side.b ?? 0) : 0);
		const firsts = isSub ? count : (side.a ?? 0);
		const width = Math.min(count, 5) * COUNTER_SIZE + (hasBox ? 52 : 0);
		const x0 = -width / 2;
		const paths = [];
		for (let i = 0; i < count; i++) {
			paths.push(...dot(x0 + (i % 5) * COUNTER_SIZE + COUNTER_SIZE / 2, -COUNTER_SIZE / 2 - Math.floor(i / 5) * COUNTER_SIZE, i >= firsts, seed + i));
		}
		const box = hasBox ? { x: x0 + Math.min(count, 5) * COUNTER_SIZE + (count ? 8 : 0), y: -44 } : null;
		if (box) paths.push(...sketchRect(box.x, box.y, 44, 42, { seed: seed + 50, stroke: 'var(--ink)', strokeWidth: 2.5, strokeLineDash: [6, 5] }));
		return { paths, box };
	}

	const filled = (side: Side): Side => (hole === null ? side : { ...side, a: side.a ?? hole, ...(side.op ? { b: side.b ?? hole } : {}) });
	const piles = $derived([pile(filled(left), 1), pile(filled(right), 101)]);

	const stand = sketchPolygon(
		[
			[PIVOT.x, PIVOT.y],
			[PIVOT.x - 34, 270],
			[PIVOT.x + 34, 270]
		],
		{ seed: 7, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#d9dde4', fillStyle: 'solid' }
	);
	const beam = $derived(sketchLine(ends[0].x, ends[0].y, ends[1].x, ends[1].y, { seed: 9, stroke: 'var(--ink)', strokeWidth: 6 }));
	const pan = (k: number) => [
		...sketchLine(0, 0, 0, -16, { seed: 20 + k, stroke: 'var(--ink)', strokeWidth: 3 }),
		...sketchPolygon(
			[
				[-80, -16],
				[80, -16],
				[52, -4],
				[-52, -4]
			],
			{ seed: 30 + k, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#fff', fillStyle: 'solid' }
		)
	];
	const label = (s: Side) => sideText(s, hole === null ? '?' : String(hole));
	const aria = $derived(
		`Balanza: a un lado ${label(left)}, al otro ${label(right)}. ${diff === 0 ? 'Está recta.' : 'Baja el lado que vale más.'}`
	);
</script>

<svg class="balance" viewBox="0 30 {WIDTH} 300" role="img" aria-label={aria}>
	<Sketch paths={stand} />
	<Sketch paths={beam} />
	{#each [left, right] as side, idx (idx)}
		<g transform="translate({ends[idx].x} {ends[idx].y})" style="transition: transform 0.6s">
			<Sketch paths={pan(idx)} />
			<g transform="translate(0 -16)">
				<Sketch paths={piles[idx].paths} />
				{#if piles[idx].box}
					<text x={piles[idx].box.x + 22} y={piles[idx].box.y + 31} text-anchor="middle" class="hole">?</text>
				{/if}
			</g>
			<text x="0" y="40" text-anchor="middle" class="label">{label(side)}</text>
		</g>
	{/each}
</svg>

<style>
	.balance {
		display: block;
		width: min(100%, 40rem);
		height: auto;
		max-height: 68cqb;
		overflow: visible;
	}
	.label {
		font-family: var(--digits);
		font-size: 26px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.hole {
		font-family: var(--digits);
		font-size: 28px;
		font-weight: 700;
		fill: var(--warn);
	}
</style>
