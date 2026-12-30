<script lang="ts">
	import rough from 'roughjs';
	import type { MultiplyDemo } from './activity';

	let {
		model,
		maxWidth = 'min(20rem, 90cqi)'
	}: {
		model: MultiplyDemo;
		maxWidth?: string;
	} = $props();

	let svgEl: SVGSVGElement | undefined = $state();

	const width = 320;
	const height = $derived(model.type === 'whole' ? Math.max(88, model.whole * 36 + 16) : 180);

	$effect(() => {
		const svg = svgEl;
		if (!svg) return;
		while (svg.firstChild) svg.removeChild(svg.firstChild);
		const rc = rough.svg(svg);

		if (model.type === 'whole') {
			const barW = 280;
			const barH = 26;
			const x0 = 20;
			const gap = 10;
			const cellW = barW / model.den;

			for (let row = 0; row < model.whole; row++) {
				const y0 = 10 + row * (barH + gap);
				for (let i = 0; i < model.den; i++) {
					const filled = i < model.num;
					svg.appendChild(
						rc.rectangle(x0 + i * cellW, y0, cellW, barH, {
							stroke: 'var(--ink)',
							strokeWidth: 1.6,
							roughness: 0.7,
							seed: 100 + row * 17 + i,
							fill: filled ? 'var(--accent)' : 'var(--paper)',
							fillStyle: filled ? 'hachure' : 'solid',
							hachureGap: 5,
							fillWeight: 1.4
						})
					);
				}
			}
		} else {
			const gridW = 220;
			const gridH = 150;
			const x0 = (width - gridW) / 2;
			const y0 = 15;
			const cellW = gridW / model.b;
			const cellH = gridH / model.d;

			for (let col = 0; col < model.b; col++) {
				for (let row = 0; row < model.d; row++) {
					const inCol = col < model.a;
					const inRow = row < model.c;
					let fill = 'var(--paper)';
					let fillStyle: 'solid' | 'hachure' | 'cross-hatch' = 'solid';
					let hachureAngle = -41;
					let fillWeight = 1.2;

					if (inCol && inRow) {
						fill = 'var(--accent)';
						fillStyle = 'cross-hatch';
						fillWeight = 1.8;
					} else if (inCol) {
						fill = 'var(--accent-soft, var(--accent))';
						fillStyle = 'hachure';
						hachureAngle = 45;
					} else if (inRow) {
						fill = 'var(--ink-soft, var(--ink))';
						fillStyle = 'hachure';
						hachureAngle = -45;
					}

					svg.appendChild(
						rc.rectangle(x0 + col * cellW, y0 + row * cellH, cellW, cellH, {
							stroke: 'var(--ink)',
							strokeWidth: 1.6,
							roughness: 0.65,
							seed: 200 + col * 13 + row,
							fill,
							fillStyle,
							hachureAngle,
							hachureGap: 6,
							fillWeight
						})
					);
				}
			}
		}
	});

	const ariaLabel = $derived(
		model.type === 'whole'
			? `${model.whole} barras divididas en ${model.den} partes iguales, con ${model.num} partes pintadas en cada barra`
			: `Cuadrícula de ${model.b} columnas por ${model.d} filas, con ${model.a} columnas y ${model.c} filas marcadas`
	);
</script>

<svg bind:this={svgEl} class="multiply-visual" viewBox={`0 0 ${width} ${height}`} style:max-width={maxWidth} role="img" aria-label={ariaLabel}></svg>

<style>
	.multiply-visual {
		display: block;
		width: 100%;
		height: auto;
		max-height: clamp(8rem, 36cqb, 14rem);
	}
</style>
