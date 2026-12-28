<script lang="ts">
	import { cellsOf, mirrorMask, moveCells, symmetryAxes } from '$lib/math/symmetry';
	import { axesWords, figureName, type SymmetryDemo } from './activity';
	import { answerOf } from '$lib/math/symmetry';
	import Paper from './Paper.svelte';
	import Picture from './Picture.svelte';

	let { widget }: { widget: SymmetryDemo; ondone: () => void } = $props();

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const sized = 'min(clamp(9rem, 38cqi, 18rem), 60cqb)';
	const paperSize = 'min(clamp(12rem, 50cqi, 24rem), 60cqb * 1.5)';
</script>

{#if widget.type === 'fold'}
	{@const yes = answerOf({ type: 'fold', figure: widget.figure, axis: widget.axis }) === 0}
	<figure>
		<Picture figure={widget.figure} axes={[widget.axis]} folded seed={4} size={sized} />
		<figcaption>
			{cap(figureName(widget.figure))}: {yes ? 'las dos mitades coinciden. Es un eje de simetría.' : 'las mitades no coinciden. No es un eje de simetría.'}
		</figcaption>
	</figure>
{:else if widget.type === 'axes'}
	{@const axes = symmetryAxes(widget.shape)}
	<figure>
		<Picture figure={{ kind: 'shape', id: widget.shape }} {axes} seed={4} size={sized} />
		<figcaption>{axes.length === 0 ? 'No tiene' : 'Tiene'} {axesWords(axes.length)}</figcaption>
	</figure>
{:else if widget.type === 'mirror'}
	<figure>
		<Paper solid={cellsOf(widget.half)} added={cellsOf(mirrorMask(widget.half))} axis size={paperSize} />
		<figcaption>Lleno: la mitad que había. Rayado: su reflejo al otro lado de la raya.</figcaption>
	</figure>
{:else}
	{@const to = moveCells(widget.cells, widget.dx, -widget.dy)}
	<figure>
		<Paper ghost={widget.cells} added={to} arrow={{ from: widget.cells[0], to: to[0] }} size={paperSize} />
		<figcaption>De puntos: donde estaba. Rayado: donde queda.</figcaption>
	</figure>
{/if}

<style>
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	figcaption {
		font-size: clamp(1.1rem, 4cqi, 1.4rem);
		text-align: center;
		max-width: 26rem;
	}
</style>
