<script lang="ts">
	import rough from 'roughjs';
	import { commonDenominatorParts } from '$lib/math/fraction-add-unlike';

	let {
		op,
		a,
		denA,
		b,
		denB,
		showCommon = true,
		maxWidth = 'min(22rem, 92cqi)'
	}: {
		op: 'add' | 'sub';
		a: number;
		denA: number;
		b: number;
		denB: number;
		showCommon?: boolean;
		maxWidth?: string;
	} = $props();

	let svgEl: SVGSVGElement | undefined = $state();

	const parts = $derived(
		commonDenominatorParts({
			op,
			a,
			denA,
			b,
			denB,
			kind: 'related',
			simplifyResult: true,
			story: null
		})
	);

	const viewW = 300;
	const barX = 16;
	const barW = 268;
	const barH = 26;
	const viewH = $derived(showCommon ? 128 : 82);

	$effect(() => {
		const el = svgEl;
		if (!el) return;
		while (el.firstChild) el.removeChild(el.firstChild);
		const rc = rough.svg(el);

		const drawBar = (y: number, den: number, fillCount: number, fillColor: string, seedBase: number, crossOut?: { start: number; count: number }) => {
			const cellW = barW / den;
			for (let i = 0; i < den; i++) {
				const x = barX + i * cellW;
				const isFilled = i < fillCount;
				const isCrossed = crossOut && i >= crossOut.start && i < crossOut.start + crossOut.count;
				const rect = rc.rectangle(x, y, cellW, barH, {
					stroke: '#1a1a1a',
					strokeWidth: 1.8,
					roughness: 0.7,
					bowing: 0.5,
					seed: seedBase + i * 7,
					fill: isFilled ? fillColor : '#fffdf7',
					fillStyle: isFilled ? 'solid' : 'solid'
				});
				el.appendChild(rect);
				if (isCrossed) {
					el.appendChild(
						rc.line(x + 3, y + 3, x + cellW - 3, y + barH - 3, {
							stroke: '#a61c1c',
							strokeWidth: 2,
							roughness: 0.6,
							seed: seedBase + 100 + i
						})
					);
					el.appendChild(
						rc.line(x + cellW - 3, y + 3, x + 3, y + barH - 3, {
							stroke: '#a61c1c',
							strokeWidth: 2,
							roughness: 0.6,
							seed: seedBase + 200 + i
						})
					);
				}
			}
		};

		// First fraction bar
		drawBar(10, denA, a, '#a8d8f0', 1000);
		// Second fraction bar
		drawBar(48, denB, b, '#f7c59f', 2000);

		// Common denominator bar
		if (showCommon) {
			const cd = parts.commonDen;
			const cellW = barW / cd;
			const y = 90;
			for (let i = 0; i < cd; i++) {
				const x = barX + i * cellW;
				let fill = '#fffdf7';
				let crossed = false;
				if (op === 'add') {
					if (i < parts.numA) fill = '#a8d8f0';
					else if (i < parts.numA + parts.numB) fill = '#f7c59f';
				} else {
					if (i < parts.numA) fill = '#a8d8f0';
					if (i >= parts.numA - parts.numB && i < parts.numA) crossed = true;
				}
				el.appendChild(
					rc.rectangle(x, y, cellW, barH, {
						stroke: '#1a1a1a',
						strokeWidth: 1.6,
						roughness: 0.7,
						bowing: 0.5,
						seed: 3000 + i * 7,
						fill,
						fillStyle: 'solid'
					})
				);
				if (crossed) {
					el.appendChild(
						rc.line(x + 2, y + 2, x + cellW - 2, y + barH - 2, {
							stroke: '#a61c1c',
							strokeWidth: 1.8,
							roughness: 0.6,
							seed: 4000 + i
						})
					);
					el.appendChild(
						rc.line(x + cellW - 2, y + 2, x + 2, y + barH - 2, {
							stroke: '#a61c1c',
							strokeWidth: 1.8,
							roughness: 0.6,
							seed: 5000 + i
						})
					);
				}
			}
		}
	});
</script>

<svg bind:this={svgEl} class="visual" viewBox="0 0 {viewW} {viewH}" style:max-width={maxWidth} role="img" aria-label="Barras de fracciones equivalentes"></svg>

<style>
	.visual {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
