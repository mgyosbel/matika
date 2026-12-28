<script lang="ts">
	import { cellAt, cellName, legText, type Cell } from '$lib/math/grid';
	import { cap } from '$lib/math/position';
	import { speak } from '$lib/theme/narration';
	import { sayCell, type GridDemo } from './activity';
	import Board from './Board.svelte';

	let { widget, ondone }: { widget: GridDemo; ondone: () => void } = $props();

	let heard: string[] = $state([]);
	let said = $state('');
	let done = $state(0);

	function hear(c: Cell) {
		said = sayCell(c);
		speak(said);
		if (!heard.includes(cellName(c))) heard = [...heard, cellName(c)];
		if (heard.length === 3) ondone();
	}

	/** The squares jumped to so far, each numbered within its move. */
	const trail = $derived.by(() => {
		if (widget.type !== 'walk') return [];
		const out: { at: Cell; label: string }[] = [];
		let at = widget.start;
		for (const l of widget.legs.slice(0, done)) {
			for (let k = 1; k <= l.n; k++) out.push({ at: cellAt(at, { dir: l.dir, n: k }), label: String(k) });
			at = cellAt(at, l);
		}
		return out;
	});

	function next() {
		if (widget.type !== 'walk') return;
		const l = widget.legs[done];
		done++;
		const at = trail[trail.length - 1].at;
		said = `${cap(legText(l))}: llega a la casilla ${cellName(at)}.`;
		speak(said);
		if (done === widget.legs.length) ondone();
	}
</script>

<div class="demo">
	{#if widget.type === 'name'}
		<Board marks={widget.marks} ontap={hear} />
		<p class="said" aria-live="polite">{said || 'Toca una casilla.'}</p>
	{:else}
		<Board marks={[{ icon: widget.item, at: widget.start }, ...widget.marks]} {trail} />
		<div class="side">
			<p class="said" aria-live="polite">{said || `Sale de la casilla ${cellName(widget.start)}. La salida no cuenta.`}</p>
			<button class="btn go" disabled={done === widget.legs.length} onclick={next}>Siguiente pista</button>
		</div>
	{/if}
</div>

<style>
	.demo {
		--cell: clamp(44px, min(15cqi, calc((100cqb - 6rem) / 5.5)), 64px);
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.said {
		margin: 0;
		font-size: clamp(1.05rem, 4cqi, 1.3rem);
		text-align: center;
		min-height: 1.4em;
	}
	.go {
		min-height: 44px;
		font-size: 1.2rem;
		padding: 0.3rem 1rem;
	}
	@media (max-height: 500px) {
		.demo {
			flex-direction: row;
			justify-content: center;
			--cell: clamp(44px, calc((100cqb - 2rem) / 5.5), 56px);
		}
	}
</style>
