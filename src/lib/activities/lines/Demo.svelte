<script lang="ts">
	import { LINE_OBJECTS, randomPair, type Relation } from '$lib/math/lines';
	import { rng } from '$lib/math/random';
	import { speak } from '$lib/theme/narration';
	import Icon from '$lib/widgets/Icon.svelte';
	import { relWord, type LinesDemo } from './activity';
	import Picture from './Picture.svelte';

	let { widget, ondone }: { widget: LinesDemo; ondone: () => void } = $props();

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const sized = 'min(clamp(9rem, 38cqi, 18rem), 60cqb)';
	const NAME = { recta: 'Línea recta', curva: 'Línea curva', poligonal: 'Línea poligonal' };
	const named = (rel: Relation, masc = false) => (rel === 'secantes' ? `Secantes: no son ${relWord(rel, masc)}` : cap(relWord(rel, masc)));
	let heard: number[] = $state([]);

	function hear(i: number, text: string, total: number) {
		speak(text);
		if (!heard.includes(i)) heard = [...heard, i];
		if (heard.length === total) ondone();
	}
</script>

{#if widget.type === 'kinds'}
	<div class="meet">
		{#each widget.lines as line, i (i)}
			<button class="btn card" onclick={() => hear(i, NAME[line.kind], widget.lines.length)}>
				<Picture {line} seed={i + 3} size="100%" />
				<span class={{ hidden: !heard.includes(i) }}>{NAME[line.kind]}</span>
			</button>
		{/each}
	</div>
{:else if widget.type === 'closure'}
	<div class="pair">
		{#each widget.lines as line, i (i)}
			<figure>
				<Picture {line} seed={i + 3} size={sized} />
				<figcaption>{line.closed ? 'Cerrada' : 'Abierta'}</figcaption>
			</figure>
		{/each}
	</div>
{:else if widget.type === 'pair'}
	<figure>
		<Picture pair={widget.pair} clue seed={4} size={sized} />
		<figcaption>{named(widget.pair.rel)}</figcaption>
	</figure>
{:else if widget.type === 'shape'}
	<figure>
		<Picture shape={widget.shape} clue seed={4} size={sized} />
		<figcaption>
			{#if widget.shape.kind === 'rombo'}Las flechas iguales marcan los lados paralelos{:else}Flechas iguales: lados paralelos. Cuadradito: esquina cuadrada{/if}
		</figcaption>
	</figure>
{:else}
	{@const o = LINE_OBJECTS[widget.object]}
	<div class="pair">
		<figure>
			<Icon id={widget.object} size={sized} />
			<figcaption>{cap(o.name)}</figcaption>
		</figure>
		<span class="arrow" aria-hidden="true">→</span>
		<figure>
			<Picture pair={randomPair(rng(widget.object.length), o.rel)} clue seed={5} size={sized} />
			<figcaption>{cap(o.parts)}: <b>{o.rel === 'secantes' ? `secantes, no son ${relWord(o.rel, o.masc)}` : relWord(o.rel, o.masc)}</b></figcaption>
		</figure>
	</div>
{/if}

<style>
	.meet {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.75rem;
		width: min(100%, 40rem, 80cqb * 3);
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		padding: 0.5rem;
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		min-height: 44px;
	}
	.hidden {
		visibility: hidden;
	}
	.pair {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 2rem;
	}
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
		max-width: 22rem;
	}
	.arrow {
		font-size: 2.5rem;
	}
</style>
