<script lang="ts">
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	let {
		minuend,
		subtrahend,
		ondone
	}: { minuend: number; subtrahend: number; ondone: () => void } = $props();

	const U = 22;
	type Ten = { id: number; removed: boolean };
	type One = { id: number; removed: boolean; fresh: boolean };

	let nextId = 0;
	let tens: Ten[] = $state(
		Array.from({ length: Math.floor(minuend / 10) }, () => ({ id: nextId++, removed: false }))
	);
	let ones: One[] = $state(
		Array.from({ length: minuend % 10 }, () => ({ id: nextId++, removed: false, fresh: false }))
	);

	const needOnes = subtrahend % 10;
	const needTens = Math.floor(subtrahend / 10);
	let removedOnes = $derived(ones.filter((o) => o.removed).length);
	let removedTens = $derived(tens.filter((t) => t.removed).length);
	let phase = $derived(removedOnes < needOnes ? 'ones' : removedTens < needTens ? 'tens' : 'done');
	let freeOnes = $derived(ones.filter((o) => !o.removed).length);
	let shortOfOnes = $derived(phase === 'ones' && freeOnes < needOnes - removedOnes);
	let shake = $state(false);

	const tenShape = (id: number) =>
		Array.from({ length: 10 }, (_, i) =>
			sketchRect(2, 2 + i * U, U - 4, U - 4, { seed: id * 31 + i + 1, stroke: 'var(--tens)', fill: '#f6c9c5', fillStyle: 'solid' })
		).flat();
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

	function tapTen(t: Ten) {
		if (t.removed) return;
		if (phase === 'ones') {
			if (!shortOfOnes) return nudge();
			tens = tens.filter((x) => x !== t);
			ones = [...ones, ...Array.from({ length: 10 }, () => ({ id: nextId++, removed: false, fresh: true }))];
		} else if (phase === 'tens') {
			t.removed = true;
			if (removedTens === needTens) ondone();
		}
	}

	function tapOne(o: One) {
		if (o.removed || phase !== 'ones') return nudge();
		o.removed = true;
		if (removedOnes === needOnes && needTens === 0) ondone();
	}

	function nudge() {
		shake = true;
		setTimeout(() => (shake = false), 400);
	}
</script>

<div class="blocks">
	<p class="status" class:shake>
		{#if shortOfOnes}
			¡No hay bastantes unidades! Toca una <b class="t">decena</b> para romperla en 10.
		{:else if phase === 'ones'}
			Quita <b class="u">{needOnes - removedOnes}</b> unidades: tócalas.
		{:else if phase === 'tens'}
			Ahora quita <b class="t">{needTens - removedTens}</b> decenas.
		{:else}
			¡Quedan <b>{minuend - subtrahend}</b>!
		{/if}
	</p>

	<div class="area">
		<div class="tens">
			{#each tens as t (t.id)}
				<button class="piece" class:gone={t.removed} onclick={() => tapTen(t)} aria-label="decena">
					<svg width={U} height={U * 10}>
						<Sketch paths={tenShape(t.id)} />
						{#if t.removed}<Sketch paths={cross(t.id, U, U * 10)} />{/if}
					</svg>
				</button>
			{/each}
		</div>
		<div class="ones">
			{#each ones as o (o.id)}
				<button class="piece" class:gone={o.removed} class:fresh={o.fresh} onclick={() => tapOne(o)} aria-label="unidad">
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
	}
	.status {
		min-height: 2.4em;
		margin: 0;
		text-align: center;
	}
	.u {
		color: var(--units);
	}
	.t {
		color: var(--tens);
	}
	.area {
		display: flex;
		gap: 2.5rem;
		align-items: flex-end;
	}
	.tens {
		display: flex;
		gap: 10px;
	}
	.ones {
		display: grid;
		grid-template-columns: repeat(5, 22px);
		gap: 6px;
		max-width: 160px;
	}
	.piece {
		background: none;
		border: none;
		padding: 0;
		line-height: 0;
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
