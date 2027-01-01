<script lang="ts">
	import { SHAPE_INFO, SHAPE_NAME, type ShapeDraw, type ShapeKind } from '$lib/math/shapes';
	import { FACE_COLOR, faceOf, rolls, SOLID_INFO, SOLID_NAME, SOLID_OBJECTS, type SolidDraw } from '$lib/math/solids';
	import { speak } from '$lib/theme/narration';
	import Icon from '$lib/widgets/Icon.svelte';
	import Shape from '$lib/widgets/Shape.svelte';
	import Solid from '$lib/widgets/Solid.svelte';
	import type { SolidDemo } from './activity';

	let { widget, ondone }: { widget: SolidDemo; ondone: () => void } = $props();

	const FILLS = ['#9fd4a8', '#7fb3f0', '#f5c542', '#f08a8a', '#c9a8f0', '#f7c59f'];
	const flat = (kind: ShapeKind): ShapeDraw => ({ kind, w: 0.85, h: SHAPE_INFO[kind].long ? 0.5 : 0.85, rot: 0 });
	const sized = 'clamp(8rem, 32cqi, 12rem)';
	let heard: number[] = $state([]);

	function hear(i: number, text: string, total: number) {
		speak(text);
		if (!heard.includes(i)) heard = [...heard, i];
		if (heard.length === total) ondone();
	}

	const rollSay = (d: SolidDraw) =>
		rolls(d.kind) ? `¡Rueda! ${cap(SOLID_NAME[d.kind])}: tiene una superficie curva.` : `No rueda: se desliza. Todas sus caras son planas.`;
	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const solidObj = (id: keyof typeof SOLID_OBJECTS): SolidDraw => {
		const o: { solid: SolidDraw['kind']; base?: 'triangulo' } = SOLID_OBJECTS[id];
		return {
			kind: o.solid,
			size: 0.85,
			ratio: o.solid === 'cubo' || o.solid === 'esfera' ? 1 : o.solid === 'cono' ? 1.5 : 0.6,
			mirror: false,
			base: o.base,
			lying: !!o.base,
			down: o.solid === 'cono'
		};
	};
</script>

{#if widget.type === 'meet'}
	<div class="meet">
		{#each widget.solids as d, i (i)}
			{@const name = SOLID_NAME[d.kind]}
			<button class="btn card" onclick={() => hear(i, name, widget.solids.length)}>
				<Solid solid={d} seed={i + 3} fill={FILLS[i % FILLS.length]} size="100%" />
				<span class={{ hidden: !heard.includes(i) }}>{name}</span>
			</button>
		{/each}
	</div>
{:else if widget.type === 'show'}
	<div class="meet">
		{#each widget.solids as d, i (i)}
			<figure class="card">
				<Solid solid={d} seed={i + 3} fill={FILLS[i % FILLS.length]} size="100%" />
				<figcaption>{cap(SOLID_NAME[d.kind])}</figcaption>
			</figure>
		{/each}
	</div>
{:else if widget.type === 'roll'}
	<div class="meet">
		{#each widget.solids as d, i (i)}
			<button class="btn card" onclick={() => hear(i, rollSay(d), widget.solids.length)}>
				<div class={{ rolling: heard.includes(i) && rolls(d.kind), sliding: heard.includes(i) && !rolls(d.kind) }}>
					<Solid solid={d} seed={i + 3} fill={FILLS[i % FILLS.length]} size="100%" />
				</div>
				<span>{heard.includes(i) ? (rolls(d.kind) ? 'Rueda' : 'No rueda') : 'Empújalo'}</span>
			</button>
		{/each}
	</div>
{:else if widget.type === 'twin'}
	{@const k = widget.solid.kind}
	<div class="pair">
		<figure>
			<Shape shape={flat(SOLID_INFO[k].flat)} seed={4} size={sized} />
			<figcaption>Figura plana: <b>{SHAPE_NAME[SOLID_INFO[k].flat]}</b></figcaption>
		</figure>
		<figure>
			<Solid solid={widget.solid} seed={5} size={sized} />
			<figcaption>Cuerpo: <b>{SOLID_NAME[k]}</b></figcaption>
		</figure>
	</div>
{:else if widget.type === 'face'}
	{@const f = faceOf(widget.solid)}
	<div class="pair">
		<figure>
			<Solid solid={widget.solid} seed={5} size={sized} face />
			<figcaption>{cap(SOLID_NAME[widget.solid.kind])}</figcaption>
		</figure>
		<span class="arrow" aria-hidden="true">→</span>
		<figure>
			<Shape shape={flat(f)} seed={4} fill={FACE_COLOR} solid size={sized} />
			<figcaption>La cara es un <b>{SHAPE_NAME[f]}</b></figcaption>
		</figure>
	</div>
{:else}
	{@const o = SOLID_OBJECTS[widget.object]}
	<div class="pair">
		<figure>
			<Icon id={widget.object} size={sized} />
			<figcaption>{cap(o.name)}</figcaption>
		</figure>
		<span class="arrow" aria-hidden="true">→</span>
		<figure>
			<Solid solid={solidObj(widget.object)} seed={5} size={sized} />
			<figcaption>Forma de <b>{SOLID_NAME[o.solid]}</b></figcaption>
		</figure>
	</div>
{/if}

<style>
	.meet {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(7rem, 30%), 1fr));
		gap: 0.75rem;
		width: min(100%, 48rem);
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		padding: 0.6rem;
		font-size: 1.3rem;
		overflow: hidden;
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
		font-size: 1.4rem;
		text-align: center;
	}
	.arrow {
		font-size: 2.5rem;
	}
	.rolling {
		animation: roll 1.2s ease-in-out;
	}
	.sliding {
		animation: slide 1.2s ease-in-out;
	}
	@keyframes roll {
		50% {
			transform: translateX(25%) rotate(180deg);
		}
	}
	@keyframes slide {
		50% {
			transform: translateX(10%);
		}
	}
</style>
