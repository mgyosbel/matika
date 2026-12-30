<script lang="ts">
	import rough from 'roughjs';
	import { onMount } from 'svelte';
	import { SURFACE_META, SURFACE_UNITS, type SurfaceUnit } from '$lib/math/surface';

	let {
		from,
		to,
		showFactors = true
	}: {
		from: SurfaceUnit;
		to: SurfaceUnit;
		showFactors?: boolean;
	} = $props();

	let svgEl: SVGSVGElement | undefined = $state();

	const W = 320;
	const H = 190;
	const stepW = 68;
	const stepH = 34;
	const startX = 22;
	const startY = 26;

	const fromIdx = $derived(SURFACE_UNITS.indexOf(from));
	const toIdx = $derived(SURFACE_UNITS.indexOf(to));

	function draw() {
		if (!svgEl) return;
		while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
		const rc = rough.svg(svgEl);

		// Draw staircase steps from km² down to cm²
		SURFACE_UNITS.forEach((u, i) => {
			const x = startX + i * stepW;
			const y = startY + i * stepH;
			const isFrom = i === fromIdx;
			const isTo = i === toIdx;
			const fill = isFrom ? '#fef3c7' : isTo ? '#dbeafe' : '#f8fafc';
			const stroke = isFrom ? '#b45309' : isTo ? '#1d4ed8' : '#334155';

			svgEl!.appendChild(
				rc.rectangle(x, y, stepW - 6, 30, {
					roughness: 1.1,
					stroke,
					strokeWidth: isFrom || isTo ? 2.2 : 1.3,
					fill,
					fillStyle: isFrom || isTo ? 'solid' : 'hachure',
					hachureGap: 6
				})
			);

			const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
			label.setAttribute('x', String(x + (stepW - 6) / 2));
			label.setAttribute('y', String(y + 20));
			label.setAttribute('text-anchor', 'middle');
			label.setAttribute('font-size', '15');
			label.setAttribute('font-weight', isFrom || isTo ? '700' : '600');
			label.setAttribute('fill', '#1e293b');
			label.textContent = SURFACE_META[u].symbol;
			svgEl!.appendChild(label);

			if (showFactors && i < SURFACE_UNITS.length - 1) {
				const stepLabel = i === 1 ? '× 10\u202f000' : '× 100';
				const fx = x + stepW - 4;
				const fy = y + 18;
				svgEl!.appendChild(
					rc.line(x + stepW - 6, y + 26, x + stepW + 6, y + stepH + 6, {
						roughness: 0.9,
						stroke: '#64748b',
						strokeWidth: 1.2
					})
				);
				const ft = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				ft.setAttribute('x', String(fx + 22));
				ft.setAttribute('y', String(fy - 4));
				ft.setAttribute('text-anchor', 'middle');
				ft.setAttribute('font-size', '11');
				ft.setAttribute('fill', '#475569');
				ft.textContent = stepLabel;
				svgEl!.appendChild(ft);
			}
		});
	}

	onMount(draw);
	$effect(() => {
		void from;
		void to;
		void showFactors;
		draw();
	});
</script>

<svg
	bind:this={svgEl}
	viewBox="0 0 {W} {H}"
	class="ladder-svg"
	role="img"
	aria-label="Escalera de unidades de superficie: kilómetros cuadrados, hectáreas, metros cuadrados y centímetros cuadrados"
></svg>

<style>
	.ladder-svg {
		width: min(100%, 340px);
		height: auto;
		max-height: 40cqb;
		display: block;
		margin: 0 auto;
	}
</style>
