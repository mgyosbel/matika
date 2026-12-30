<script lang="ts">
	import rough from 'roughjs';

	let {
		kind = 'grid',
		percent,
		total
	}: {
		kind?: 'grid' | 'bar';
		percent: number;
		total?: number;
	} = $props();

	let svgEl = $state<SVGSVGElement | null>(null);

	$effect(() => {
		const el = svgEl;
		if (!el) return;
		while (el.firstChild) el.removeChild(el.firstChild);
		const rc = rough.svg(el);
		const seed = Math.abs(percent * 17 + (total ?? 0) * 7) + 3;

		if (kind === 'grid') {
			const clamped = Math.max(0, Math.min(100, Math.round(percent)));
			for (let i = 0; i < 100; i++) {
				const col = Math.floor(i / 10);
				const row = i % 10;
				const isShaded = i < clamped;
				el.appendChild(
					rc.rectangle(10 + col * 20, 10 + row * 20, 20, 20, {
						fill: isShaded ? '#5da9e9' : '#fffdf7',
						fillStyle: isShaded ? 'hachure' : 'solid',
						fillWeight: isShaded ? 1.9 : 1,
						hachureAngle: 45,
						hachureGap: 5,
						stroke: '#1b4965',
						strokeWidth: 1.0,
						roughness: 0.7,
						seed: seed + i
					})
				);
			}
			el.appendChild(
				rc.rectangle(10, 10, 200, 200, {
					stroke: '#1b4965',
					strokeWidth: 2.6,
					roughness: 0.9,
					seed: seed + 999
				})
			);
		} else {
			const w = 300;
			const fillW = Math.round((w * Math.max(0, Math.min(100, percent))) / 100);
			el.appendChild(
				rc.rectangle(10, 12, w, 46, {
					fill: '#fffdf7',
					fillStyle: 'solid',
					stroke: '#1b4965',
					strokeWidth: 2.4,
					roughness: 0.9,
					seed
				})
			);
			if (fillW > 0) {
				el.appendChild(
					rc.rectangle(10, 12, fillW, 46, {
						fill: '#5da9e9',
						fillStyle: 'hachure',
						fillWeight: 2.2,
						hachureAngle: 45,
						hachureGap: 6,
						stroke: '#1b4965',
						strokeWidth: 2.2,
						roughness: 0.9,
						seed: seed + 1
					})
				);
			}
		}
	});
</script>

{#if kind === 'grid'}
	<svg bind:this={svgEl} class="pct-svg grid-svg" viewBox="0 0 220 220" role="img" aria-label="Cuadrícula de 10 por 10, cien partes iguales"></svg>
{:else}
	<svg bind:this={svgEl} class="pct-svg bar-svg" viewBox="0 0 320 70" role="img" aria-label="Barra dividida según el porcentaje"></svg>
{/if}

<style>
	.pct-svg {
		display: block;
		height: auto;
	}
	.grid-svg {
		width: min(100%, 240px, 50cqb);
		max-height: 50cqb;
	}
	.bar-svg {
		width: min(100%, 400px, 66cqi);
		max-height: 22cqb;
	}
</style>
