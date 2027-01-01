<script lang="ts">
	import type { ObjectId } from '$lib/math/shapes';
	import { sketchCircle, sketchEllipse, sketchLine, sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/** An everyday object drawn by hand, built on its flat shape. */
	let { object, size = 'min(clamp(9rem, 45cqi, 15rem), 60cqb)' }: { object: ObjectId; size?: string } = $props();

	const ink = { stroke: 'var(--ink)', strokeWidth: 3 };
	const solid = (fill: string, seed: number) => ({ ...ink, seed, fill, fillStyle: 'solid' as const });
	const hex = Array.from({ length: 6 }, (_, i) => [90 * Math.cos((Math.PI / 3) * i), 90 * Math.sin((Math.PI / 3) * i)] as [number, number]);

	const paths = $derived.by(() => {
		switch (object) {
			case 'ceda':
				return [
					...sketchPolygon(
						[
							[-100, -80],
							[100, -80],
							[0, 95]
						],
						{ ...solid('#e8443a', 1) }
					),
					...sketchPolygon(
						[
							[-62, -58],
							[62, -58],
							[0, 50]
						],
						{ ...solid('white', 2), strokeWidth: 1 }
					)
				];
			case 'peligro':
				return [
					...sketchPolygon(
						[
							[0, -95],
							[100, 80],
							[-100, 80]
						],
						{ ...solid('#e8443a', 3) }
					),
					...sketchPolygon(
						[
							[0, -50],
							[62, 58],
							[-62, 58]
						],
						{ ...solid('white', 4), strokeWidth: 1 }
					),
					...sketchLine(0, -15, 0, 25, { ...ink, strokeWidth: 8, seed: 5 }),
					...sketchCircle(0, 42, 8, solid('var(--ink)', 6))
				];
			case 'prohibido':
				return [...sketchCircle(0, 0, 190, solid('#e8443a', 7)), ...sketchRect(-65, -16, 130, 32, solid('white', 8))];
			case 'pizza':
				return [
					...sketchCircle(0, 0, 190, solid('#f2b35a', 9)),
					...sketchCircle(0, 0, 160, { ...solid('#f6d26b', 10), strokeWidth: 1 }),
					...[
						[-40, -30],
						[35, -45],
						[10, 20],
						[-35, 45],
						[50, 30]
					].flatMap(([x, y], i) => sketchCircle(x, y, 26, solid('#c0392b', 11 + i)))
				];
			case 'huevo':
				return sketchEllipse(0, 0, 130, 190, solid('#fbf3df', 17));
			case 'ventana':
				return [
					...sketchRect(-60, -100, 120, 200, solid('#a8d8f0', 18)),
					...sketchLine(0, -100, 0, 100, { ...ink, seed: 19 }),
					...sketchLine(-60, 0, 60, 0, { ...ink, seed: 20 })
				];
			case 'servilleta':
				return [
					...sketchRect(-85, -85, 170, 170, { ...ink, seed: 21, fill: '#f08a8a', fillStyle: 'cross-hatch', hachureGap: 14 }),
					...sketchLine(-85, 85, 85, -85, { ...ink, strokeWidth: 1.5, seed: 22 })
				];
			case 'puerta':
				return [...sketchRect(-55, -100, 110, 200, solid('#b07a4a', 23)), ...sketchCircle(35, 5, 16, solid('#f5d04a', 24))];
			case 'pizarra':
				return [
					...sketchRect(-110, -65, 220, 130, solid('#2f6b4f', 25)),
					...sketchLine(-60, -10, -20, -10, { stroke: 'white', strokeWidth: 3, seed: 26 }),
					...sketchLine(-40, -30, -40, 10, { stroke: 'white', strokeWidth: 3, seed: 27 }),
					...sketchLine(10, 20, 70, 20, { stroke: 'white', strokeWidth: 3, seed: 28 })
				];
			case 'cometa':
				return [
					...sketchPolygon(
						[
							[0, -100],
							[65, -15],
							[0, 75],
							[-65, -15]
						],
						solid('#f5d04a', 29)
					),
					...sketchLine(0, -100, 0, 75, { ...ink, seed: 30 }),
					...sketchLine(-65, -15, 65, -15, { ...ink, seed: 31 }),
					...sketchLine(0, 75, 30, 120, { ...ink, strokeWidth: 2, seed: 32 })
				];
			case 'casita':
				return [
					...sketchPolygon(
						[
							[0, -100],
							[85, -25],
							[85, 95],
							[-85, 95],
							[-85, -25]
						],
						solid('#f7c59f', 33)
					),
					...sketchRect(-20, 35, 40, 60, solid('#b07a4a', 34))
				];
			case 'panal':
				return [
					...sketchPolygon(hex, solid('#f5c542', 35)),
					...sketchPolygon(
						hex.map(([x, y]) => [x * 0.55, y * 0.55]),
						{ ...ink, strokeWidth: 1.5, seed: 36 }
					)
				];
		}
	});
</script>

<svg viewBox="-125 -125 250 250" style:width={size} role="img" aria-label="dibujo">
	<Sketch {paths} />
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
</style>
