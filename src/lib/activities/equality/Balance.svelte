<script lang="ts">
	import { sideText, sideValue, type Side } from '$lib/math/equality';
	import { sketchCircle, sketchLine, sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn balanza with one side of an equality on each pan, as counters: the first number solid blue,
	 * the second orange and hatched, so they differ by more than colour; a subtraction shows what it is worth.
	 * The blank is a dashed box with «?», filled with counters once `hole` is given. The pan worth more goes
	 * down; with an unfilled blank the equality is taken as given, so the beam stays level.
	 */
	let { left, right, hole = null }: { left: Side; right: Side; hole?: number | null } = $props();

	const blank = (s: Side) => s.a === null || (s.op !== undefined && s.b === null);
	const unknown = $derived(hole === null && (blank(left) || blank(right)));
	const diff = $derived(unknown ? 0 : sideValue(left, hole ?? 0) - sideValue(right, hole ?? 0));
	const angle = $derived(diff === 0 ? 0 : diff > 0 ? -0.14 : 0.14);

	const W = 440;
	const PIVOT = { x: W / 2, y: 150 };
	const ARM = 150;
	const ends = $derived([-1, 1].map((k) => ({ x: PIVOT.x + k * ARM * Math.cos(angle), y: PIVOT.y + k * ARM * Math.sin(angle) })));

	const D = 15;

	const dot = (x: number, y: number, second: boolean, seed: number) =>
		sketchCircle(x, y, D - 2, {
			seed,
			stroke: 'var(--ink)',
			fill: second ? '#f7a86b' : '#7fb3f0',
			fillStyle: second ? 'hachure' : 'solid',
			hachureGap: 4,
			fillWeight: 2
		});

	/** A side's counters piled on its pan, centred on x = 0 with the pan at y = 0. */
	function pile(s: Side, seed: number) {
		// A subtraction is piled as what it is worth (13 − 6 as 7); with a blank, its worth is unknown: only the box.
		const sub = s.op === '-';
		const hasBox = blank(s);
		const count = sub ? (hasBox ? 0 : sideValue(s)) : (s.a ?? 0) + (s.op ? (s.b ?? 0) : 0);
		const firsts = sub ? count : (s.a ?? 0);
		const width = Math.min(count, 5) * D + (hasBox ? 52 : 0);
		const x0 = -width / 2;
		const paths = [];
		for (let i = 0; i < count; i++) paths.push(...dot(x0 + (i % 5) * D + D / 2, -D / 2 - Math.floor(i / 5) * D, i >= firsts, seed + i));
		const box = hasBox ? { x: x0 + Math.min(count, 5) * D + (count ? 8 : 0), y: -44 } : null;
		if (box) paths.push(...sketchRect(box.x, box.y, 44, 42, { seed: seed + 50, stroke: 'var(--ink)', strokeWidth: 2.5, strokeLineDash: [6, 5] }));
		return { paths, box };
	}

	const filled = (s: Side): Side => (hole === null ? s : { ...s, a: s.a ?? hole, ...(s.op ? { b: s.b ?? hole } : {}) });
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

<svg class="balance" viewBox="0 30 {W} 300" role="img" aria-label={aria}>
	<Sketch paths={stand} />
	<Sketch paths={beam} />
	{#each [left, right] as s, k (k)}
		<g transform="translate({ends[k].x} {ends[k].y})" style="transition: transform 0.6s">
			<Sketch paths={pan(k)} />
			<g transform="translate(0 -16)">
				<Sketch paths={piles[k].paths} />
				{#if piles[k].box}
					<text x={piles[k].box.x + 22} y={piles[k].box.y + 31} text-anchor="middle" class="hole">?</text>
				{/if}
			</g>
			<text x="0" y="40" text-anchor="middle" class="label">{label(s)}</text>
		</g>
	{/each}
</svg>

<style>
	.balance {
		display: block;
		width: min(100%, 30rem);
		height: auto;
		max-height: 55cqb;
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
