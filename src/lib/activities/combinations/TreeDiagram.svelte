<script lang="ts">
	import { enumeratePairs, itemsOf, SCENARIOS, type ScenarioId } from '$lib/math/combinations';
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js horizontal tree diagram (diagrama de árbol).
	 * Scales smoothly via SVG viewBox to fit all four viewports with zero scrolling.
	 */
	let {
		scenario,
		a,
		b,
		showCounts = false,
		reveal = false
	}: {
		scenario: ScenarioId;
		a: number;
		b: number;
		showCounts?: boolean;
		reveal?: boolean;
	} = $props();

	const first = $derived(itemsOf(scenario, 'first', a));
	const second = $derived(itemsOf(scenario, 'second', b));
	const s = $derived(SCENARIOS[scenario]);
	const total = $derived(enumeratePairs(first, second).length);

	const W = $derived(showCounts && !reveal ? 452 : reveal ? 404 : 362);
	const leafStep = $derived(total >= 12 ? 26 : total >= 9 ? 31 : 38);
	const groupGap = $derived(total >= 12 ? 8 : 12);
	const H = $derived(Math.max(170, total * leafStep + (a - 1) * groupGap + 24));

	const rootX = 36;
	const rootY = $derived(H / 2);
	const midX = 148;
	const leafX = 296;

	const layout = $derived.by(() => {
		let curY = (H - (total * leafStep + (a - 1) * groupGap)) / 2 + leafStep / 2;
		let leafNum = 0;
		const branches = first.map((f, fi) => {
			const leaves = second.map((sec, si) => {
				const y = curY;
				curY += leafStep;
				leafNum += 1;
				return { item: sec, si, y, num: leafNum };
			});
			const midY = (leaves[0].y + leaves[leaves.length - 1].y) / 2;
			curY += groupGap;
			return { item: f, fi, midY, leaves };
		});
		return branches;
	});

	const lines = $derived.by(() => {
		const out = [];
		for (const br of layout) {
			out.push(
				...sketchLine(rootX + 26, rootY, midX - 42, br.midY, {
					seed: 10 + br.fi,
					stroke: 'var(--ink)',
					strokeWidth: 2.2
				})
			);
			for (const lf of br.leaves) {
				out.push(
					...sketchLine(midX + 42, br.midY, leafX - 38, lf.y, {
						seed: 50 + lf.num,
						stroke: 'var(--ink)',
						strokeWidth: 1.8
					})
				);
			}
		}
		return out;
	});

	const rootBox = $derived(
		sketchRect(rootX - 28, rootY - 18, 56, 36, {
			seed: 1,
			stroke: 'var(--ink)',
			strokeWidth: 2.2,
			fill: '#f5efe0',
			fillStyle: 'solid'
		})
	);

	const midBoxes = $derived(
		layout.map((br) => ({
			...br,
			paths: sketchRect(midX - 42, br.midY - 14, 84, 28, {
				seed: 20 + br.fi,
				stroke: 'var(--ink)',
				strokeWidth: 2,
				fill: br.item.color,
				fillStyle: 'hachure',
				hachureGap: 5,
				fillWeight: 1.5
			})
		}))
	);
</script>

<svg
	class="tree"
	viewBox="0 0 {W} {H}"
	role="img"
	aria-label="Diagrama de árbol con {a} ramas de {s.firstMany} y {b} opciones de {s.secondMany} en cada rama."
>
	<Sketch paths={lines} />
	<Sketch paths={rootBox} />
	<text x={rootX} y={rootY} text-anchor="middle" dominant-baseline="central" class="root-label">Inicio</text>

	{#each midBoxes as br (br.item.id)}
		<Sketch paths={br.paths} />
		<rect x={midX - 33} y={br.midY - 9} width="66" height="18" rx="4" fill="rgba(255,253,246,0.92)" />
		<text x={midX} y={br.midY} text-anchor="middle" dominant-baseline="central" class="mid-label">
			{br.item.letter} · {br.item.short}
		</text>
		{#each br.leaves as lf (lf.item.id)}
			<rect
				x={leafX - 38}
				y={lf.y - 11}
				width="92"
				height="22"
				rx="5"
				fill="#fffdf6"
				stroke="var(--ink)"
				stroke-width="1.6"
			/>
			<text x={leafX + 8} y={lf.y} text-anchor="middle" dominant-baseline="central" class="leaf-label">
				{lf.item.letter} · {lf.item.short}
			</text>
			{#if showCounts || reveal}
				<circle cx={leafX + 74} cy={lf.y} r="10" fill={reveal ? '#ffe27a' : '#eaf2fb'} stroke="var(--ink)" stroke-width="1.5" />
				<text x={leafX + 74} y={lf.y} text-anchor="middle" dominant-baseline="central" class="num-label">
					{reveal ? lf.num : lf.si + 1}
				</text>
			{/if}
		{/each}
		{#if showCounts && !reveal}
			<text x={leafX + 94} y={br.midY} text-anchor="start" dominant-baseline="central" class="branch-sum">
				= {b}
			</text>
		{/if}
	{/each}
</svg>

<style>
	.tree {
		width: 100%;
		max-width: 34rem;
		max-height: 60cqb;
		height: auto;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.tree {
			max-height: 42cqb;
		}
	}
	.root-label {
		font-size: 13px;
		font-weight: 800;
		fill: var(--ink);
	}
	.mid-label {
		font-size: 11.5px;
		font-weight: 800;
		fill: var(--ink);
	}
	.leaf-label {
		font-size: 11px;
		font-weight: 700;
		fill: var(--ink);
	}
	.num-label {
		font-family: var(--digits);
		font-size: 11px;
		font-weight: 800;
		fill: var(--ink);
	}
	.branch-sum {
		font-family: var(--digits);
		font-size: 14px;
		font-weight: 800;
		fill: var(--ink);
	}
</style>
