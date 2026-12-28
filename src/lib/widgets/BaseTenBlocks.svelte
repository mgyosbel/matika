<script lang="ts">
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	let {
		minuend,
		subtrahend,
		ondone
	}: { minuend: number; subtrahend: number; ondone: () => void } = $props();

	const U = 22;
	const H = 10; // a hundred is a 10 × 10 flat of small squares
	const NAMES = ['unidades', 'decenas', 'centenas'];
	const ONE = ['unidad', 'decena', 'centena'];
	type Piece = { id: number; removed: boolean; fresh: boolean };

	let nextId = 0;
	const make = (n: number, fresh = false): Piece[] =>
		Array.from({ length: n }, () => ({ id: nextId++, removed: false, fresh }));
	// pieces[place], 0 = units, 1 = tens, 2 = hundreds
	let pieces: Piece[][] = $state([minuend % 10, Math.floor(minuend / 10) % 10, Math.floor(minuend / 100)].map((n) => make(n)));

	const need = [subtrahend % 10, Math.floor(subtrahend / 10) % 10, Math.floor(subtrahend / 100)];
	let removed = $derived(pieces.map((ps) => ps.filter((x) => x.removed).length));
	let free = $derived(pieces.map((ps) => ps.filter((x) => !x.removed).length));
	let phase = $derived([0, 1, 2].find((p) => removed[p] < need[p]) ?? 3);
	let short = $derived(phase < 3 && free[phase] < need[phase] - removed[phase]);
	/** The place to break next: the nearest one to the left of `phase` that still has pieces. */
	let breakable = $derived(short ? [1, 2].find((q) => q > phase && free[q] > 0) : undefined);
	let shake = $state(false);

	const tenShape = (id: number, fresh: boolean) =>
		Array.from({ length: 10 }, (_, i) =>
			sketchRect(2, 2 + i * U, U - 4, U - 4, {
				seed: id * 31 + i + 1,
				stroke: 'var(--tens)',
				fill: fresh ? '#fadcd9' : '#f6c9c5',
				fillStyle: 'solid'
			})
		).flat();
	const hundredShape = (id: number) => {
		const s = H * 10;
		return [
			...sketchRect(2, 2, s, s, { seed: id * 17 + 1, stroke: 'var(--hundreds)', fill: '#c9ebd5', fillStyle: 'solid' }),
			...Array.from({ length: 9 }, (_, i) => [
				...sketchLine(2, 2 + (i + 1) * H, 2 + s, 2 + (i + 1) * H, { seed: id * 17 + i + 2, stroke: 'var(--hundreds)', strokeWidth: 1 }),
				...sketchLine(2 + (i + 1) * H, 2, 2 + (i + 1) * H, 2 + s, { seed: id * 17 + i + 12, stroke: 'var(--hundreds)', strokeWidth: 1 })
			]).flat()
		];
	};
	const oneShape = (id: number, fresh: boolean) =>
		sketchRect(2, 2, U - 4, U - 4, {
			seed: id + 1,
			stroke: 'var(--units)',
			fill: fresh ? '#d9e6fb' : '#c3d6f7',
			fillStyle: 'solid'
		});
	const cross = (id: number, w: number, h: number) => [
		...sketchLine(0, 0, w, h, { seed: id + 7, stroke: 'var(--ink)', strokeWidth: 2.5 }),
		...sketchLine(w, 0, 0, h, { seed: id + 9, stroke: 'var(--ink)', strokeWidth: 2.5 })
	];

	function tap(place: number, piece: Piece) {
		if (piece.removed) return;
		if (place === breakable) {
			pieces[place] = pieces[place].filter((x) => x !== piece);
			pieces[place - 1] = [...pieces[place - 1], ...make(10, true)];
			return;
		}
		if (place !== phase || short) return nudge();
		piece.removed = true;
		if (phase === 3) ondone();
	}

	function nudge() {
		shake = true;
		setTimeout(() => (shake = false), 400);
	}
</script>

<div class="blocks">
	<p class="status" class:shake>
		{#if short && breakable !== undefined}
			¡No hay bastantes {NAMES[breakable - 1]}! Toca una <b class={`p${breakable}`}>{ONE[breakable]}</b> para romperla en 10.
		{:else if phase < 3}
			{phase > 0 ? 'Ahora quita' : 'Quita'}
			<b class={`p${phase}`}>{need[phase] - removed[phase]}</b>
			{NAMES[phase]}{phase === 0 ? ': tócalas' : ''}.
		{:else}
			¡Quedan <b>{minuend - subtrahend}</b>!
		{/if}
	</p>

	<div class="area">
		{#if pieces[2].length}
			<div class="hundreds">
				{#each pieces[2] as h (h.id)}
					<button class="piece" class:gone={h.removed} onclick={() => tap(2, h)} aria-label="centena">
						<svg class="flat" viewBox="0 0 {H * 10 + 4} {H * 10 + 4}" width={H * 10 + 4} height={H * 10 + 4}>
							<Sketch paths={hundredShape(h.id)} />
							{#if h.removed}<Sketch paths={cross(h.id, H * 10 + 4, H * 10 + 4)} />{/if}
						</svg>
					</button>
				{/each}
			</div>
		{/if}
		<div class="tens">
			{#each pieces[1] as t (t.id)}
				<button class="piece" class:gone={t.removed} class:fresh={t.fresh} onclick={() => tap(1, t)} aria-label="decena">
					<svg class="rod" viewBox="0 0 {U} {U * 10}" width={U} height={U * 10}>
						<Sketch paths={tenShape(t.id, t.fresh)} />
						{#if t.removed}<Sketch paths={cross(t.id, U, U * 10)} />{/if}
					</svg>
				</button>
			{/each}
		</div>
		<div class="ones">
			{#each pieces[0] as o (o.id)}
				<button class="piece" class:gone={o.removed} class:fresh={o.fresh} onclick={() => tap(0, o)} aria-label="unidad">
					<svg width={U} height={U}>
						<Sketch paths={oneShape(o.id, o.fresh)} />
						{#if o.removed}<Sketch paths={cross(o.id, U, U)} />{/if}
					</svg>
				</button>
			{/each}
		</div>
	</div>
</div>

<style>
	.blocks {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		max-width: 100%;
	}
	.status {
		max-width: 100%;
		min-height: 2.4em;
		margin: 0;
		text-align: center;
	}
	.p0 {
		color: var(--units);
	}
	.p1 {
		color: var(--tens);
	}
	.p2 {
		color: var(--hundreds);
	}
	.hundreds {
		display: grid;
		grid-template-columns: repeat(3, auto);
		gap: 8px;
	}
	.area {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1.5rem 2.5rem;
		align-items: flex-end;
		max-width: 100%;
	}
	/* Rods and cubes are 22px wide; their buttons pad out to 44px tap targets. */
	.tens {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		row-gap: 8px;
	}
	.ones {
		display: grid;
		grid-template-columns: repeat(5, 44px);
	}
	.piece {
		background: none;
		border: none;
		padding: 0;
		line-height: 0;
	}
	.tens .piece,
	.ones .piece {
		min-width: 44px;
		min-height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	/* Phones: smaller flats and rods (their buttons stay 44 px wide), less space between. */
	@media (orientation: portrait) and (max-width: 600px), (max-height: 500px) {
		.area {
			column-gap: 1rem;
		}
		.flat {
			width: 76px;
			height: 76px;
		}
		.rod {
			width: 17px;
			height: 170px;
		}
	}
	.gone {
		opacity: 0.45;
	}
	.fresh {
		animation: pop 0.35s ease-out backwards;
	}
	.shake {
		animation: shake 0.4s;
	}
	@keyframes pop {
		from {
			transform: translateX(-60px) scale(0.4);
			opacity: 0;
		}
	}
	@keyframes shake {
		25% {
			transform: translateX(-6px);
		}
		75% {
			transform: translateX(6px);
		}
	}
</style>
