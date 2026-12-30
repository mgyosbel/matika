<script lang="ts">
	import { sketchLine, sketchPath, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { directionOf, factorBetween, familyOf, LADDER_UNITS, UNIT_META, unitPlural, type MetricUnit } from '$lib/math/unit-convert';

	/**
	 * Hand-drawn Rough.js metric staircase (escalera de unidades).
	 * Highlights `from` (solid border + «De») and `to` (dashed border + «A»), never by colour alone.
	 * Pass `showFactors={false}` on factor-choice questions so it never leaks the answer.
	 */
	let {
		from,
		to,
		showFactors = true,
		seed = 7
	}: {
		from: MetricUnit;
		to: MetricUnit;
		showFactors?: boolean;
		seed?: number;
	} = $props();

	const family = $derived(familyOf(from));
	const units = $derived(LADDER_UNITS[family]);
	const fromIdx = $derived(units.indexOf(from));
	const toIdx = $derived(units.indexOf(to));
	const op = $derived(directionOf(from, to));
	const directFactor = $derived(factorBetween(from, to));
	const multiJump = $derived(Math.abs(fromIdx - toIdx) > 1);

	const geom = $derived.by(() => {
		if (units.length === 4) {
			return { w: 364, h: 222, sw: 76, sh: 44, x0: 14, y0: 44, dx: 86, dy: 28 };
		}
		return { w: 264, h: 178, sw: 86, sh: 46, x0: 24, y0: 48, dx: 130, dy: 36 };
	});

	const boxes = $derived(
		units.map((u, i) => ({
			unit: u,
			idx: i,
			x: geom.x0 + i * geom.dx,
			y: geom.y0 + i * geom.dy,
			cx: geom.x0 + i * geom.dx + geom.sw / 2,
			cy: geom.y0 + i * geom.dy + geom.sh / 2
		}))
	);

	const stairPaths = $derived(
		boxes.flatMap((b, i) => {
			const isFrom = b.unit === from;
			const isTo = b.unit === to;
			const fill = isFrom ? '#ffe27a' : isTo ? '#d6f0ff' : '#ffffff';
			return sketchRect(b.x, b.y, geom.sw, geom.sh, {
				seed: seed + i * 5,
				stroke: '#222222',
				strokeWidth: isFrom || isTo ? 2.8 : 2,
				fill,
				fillStyle: 'solid',
				roughness: 0.9
			});
		})
	);

	const FAMILY_NAME = { length: 'longitud', mass: 'masa', capacity: 'capacidad' } as const;
	const ariaLabel = $derived(`Escalera de unidades de ${FAMILY_NAME[family]}: de ${unitPlural(from)} a ${unitPlural(to)}`);

	const stepArcs = $derived.by(() => {
		if (!showFactors) return [];
		return units.slice(0, -1).map((u, i) => {
			const next = units[i + 1];
			const a = boxes[i];
			const b = boxes[i + 1];
			const f = factorBetween(u, next);
			const activeDown = !multiJump && op === 'mul' && fromIdx === i && toIdx === i + 1;
			const activeUp = !multiJump && op === 'div' && fromIdx === i + 1 && toIdx === i;

			const topY1 = a.y - 4;
			const topY2 = b.y - 4;
			const topD = `M ${a.cx} ${topY1} Q ${(a.cx + b.cx) / 2} ${Math.min(topY1, topY2) - 24} ${b.cx} ${topY2}`;

			const botY1 = b.y + geom.sh + 4;
			const botY2 = a.y + geom.sh + 4;
			const botD = `M ${b.cx} ${botY1} Q ${(a.cx + b.cx) / 2} ${Math.max(botY1, botY2) + 24} ${a.cx} ${botY2}`;

			return {
				key: `${u}-${next}`,
				f,
				activeDown,
				activeUp,
				topD,
				topTx: (a.cx + b.cx) / 2 + 4,
				topTy: Math.min(topY1, topY2) - 18,
				topPaths: sketchPath(topD, {
					seed: seed + 40 + i * 3,
					stroke: activeDown ? '#1b1b1b' : '#777777',
					strokeWidth: activeDown ? 2.6 : 1.4,
					roughness: 0.7
				}),
				botD,
				botTx: (a.cx + b.cx) / 2 - 4,
				botTy: Math.max(botY1, botY2) + 28,
				botPaths: sketchPath(botD, {
					seed: seed + 60 + i * 3,
					stroke: activeUp ? '#1b1b1b' : '#777777',
					strokeWidth: activeUp ? 2.6 : 1.4,
					roughness: 0.7
				}),
				downTip: { x: b.cx, y: topY2 },
				upTip: { x: a.cx, y: botY2 }
			};
		});
	});

	/** Spanning arc for two-step jumps like m -> mm or mm -> m. */
	const jumpArc = $derived.by(() => {
		if (!showFactors || !multiJump) return null;
		const a = boxes[Math.min(fromIdx, toIdx)];
		const b = boxes[Math.max(fromIdx, toIdx)];
		if (op === 'mul') {
			const y1 = a.y - 6;
			const y2 = b.y - 6;
			const cx = (a.cx + b.cx) / 2 + 10;
			const cy = Math.min(y1, y2) - 34;
			const d = `M ${a.cx} ${y1} Q ${cx} ${cy} ${b.cx} ${y2}`;
			return {
				paths: sketchPath(d, { seed: seed + 91, stroke: '#1b1b1b', strokeWidth: 3, roughness: 0.7 }),
				label: `×${directFactor}`,
				tx: cx,
				ty: cy + 2,
				tip: { x: b.cx, y: y2 },
				down: true
			};
		}
		const y1 = b.y + geom.sh + 6;
		const y2 = a.y + geom.sh + 6;
		const cx = (a.cx + b.cx) / 2 - 10;
		const cy = Math.max(y1, y2) + 34;
		const d = `M ${b.cx} ${y1} Q ${cx} ${cy} ${a.cx} ${y2}`;
		return {
			paths: sketchPath(d, { seed: seed + 91, stroke: '#1b1b1b', strokeWidth: 3, roughness: 0.7 }),
			label: `:${directFactor}`,
			tx: cx,
			ty: cy + 8,
			tip: { x: a.cx, y: y2 },
			down: false
		};
	});

	const dirLineTop = $derived(sketchLine(geom.x0 + 8, 18, geom.x0 + 96, 30, { seed: seed + 101, stroke: '#444444', strokeWidth: 1.8, roughness: 0.7 }));
	const dirLineBot = $derived(
		sketchLine(geom.w - geom.x0 - 8, geom.h - 24, geom.w - geom.x0 - 96, geom.h - 36, { seed: seed + 103, stroke: '#444444', strokeWidth: 1.8, roughness: 0.7 })
	);
</script>

<div class="ladder">
	<svg viewBox="0 0 {geom.w} {geom.h}" role="img" aria-label={ariaLabel}>
		<!-- Rough.js staircase boxes -->
		<Sketch paths={stairPaths} />

		{#each boxes as b (b.unit)}
			{#if b.unit === to}
				<rect x={b.x - 4} y={b.y - 4} width={geom.sw + 8} height={geom.sh + 8} rx="5" class="to-ring" />
			{/if}
			{#if b.unit === from || b.unit === to}
				<text x={b.cx} y={b.cy + 1} text-anchor="middle" class="unit" aria-hidden="true">{b.unit}</text>
				<text x={b.cx} y={b.y + geom.sh - 6} text-anchor="middle" class="tag" aria-hidden="true">{b.unit === from ? 'De' : 'A'}</text>
			{:else}
				<text x={b.cx} y={b.cy + 7} text-anchor="middle" class="unit" aria-hidden="true">{b.unit}</text>
			{/if}
			<title>{UNIT_META[b.unit].plural}</title>
		{/each}

		{#if showFactors}
			{#each stepArcs as a (a.key)}
				<Sketch paths={a.topPaths} />
				<polygon
					points="{a.downTip.x},{a.downTip.y} {a.downTip.x - 6},{a.downTip.y - 7} {a.downTip.x + 2},{a.downTip.y - 9}"
					class={{ tip: true, active: a.activeDown }}
				/>
				<text x={a.topTx} y={a.topTy} text-anchor="middle" class={{ flabel: true, active: a.activeDown }}>×{a.f}</text>

				<Sketch paths={a.botPaths} />
				<polygon points="{a.upTip.x},{a.upTip.y} {a.upTip.x + 6},{a.upTip.y + 7} {a.upTip.x - 2},{a.upTip.y + 9}" class={{ tip: true, active: a.activeUp }} />
				<text x={a.botTx} y={a.botTy} text-anchor="middle" class={{ flabel: true, active: a.activeUp }}>:{a.f}</text>
			{/each}

			{#if jumpArc}
				<Sketch paths={jumpArc.paths} />
				{#if jumpArc.down}
					<polygon
						points="{jumpArc.tip.x},{jumpArc.tip.y} {jumpArc.tip.x - 7},{jumpArc.tip.y - 7} {jumpArc.tip.x + 2},{jumpArc.tip.y - 10}"
						class="tip active"
					/>
				{:else}
					<polygon
						points="{jumpArc.tip.x},{jumpArc.tip.y} {jumpArc.tip.x + 7},{jumpArc.tip.y + 7} {jumpArc.tip.x - 2},{jumpArc.tip.y + 10}"
						class="tip active"
					/>
				{/if}
				<rect x={jumpArc.tx - 24} y={jumpArc.ty - 13} width="48" height="18" rx="6" class="pill" />
				<text x={jumpArc.tx} y={jumpArc.ty + 1} text-anchor="middle" class="flabel active big">{jumpArc.label}</text>
			{/if}
		{:else}
			<Sketch paths={dirLineTop} />
			<polygon points="{geom.x0 + 98},{30} {geom.x0 + 89},{25} {geom.x0 + 91},{34}" class="dir-tip" />
			<text x={geom.x0 + 106} y={32} class="dir-note">multiplicar</text>
			<Sketch paths={dirLineBot} />
			<polygon points="{geom.w - geom.x0 - 98},{geom.h - 36} {geom.w - geom.x0 - 89},{geom.h - 31} {geom.w - geom.x0 - 91},{geom.h - 40}" class="dir-tip" />
			<text x={geom.w - geom.x0 - 106} y={geom.h - 28} text-anchor="end" class="dir-note">dividir</text>
		{/if}
	</svg>
</div>

<style>
	.ladder {
		width: min(100%, 24rem, (100cqb - 1rem) * 1.85);
		max-width: 100%;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.to-ring {
		fill: none;
		stroke: var(--ink, #222);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	.unit {
		font-family: var(--digits);
		font-size: 20px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.tag {
		font-family: var(--body, inherit);
		font-size: 11px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.flabel {
		font-family: var(--digits);
		font-size: 12px;
		font-weight: 700;
		fill: #555;
	}
	.flabel.active {
		font-size: 14px;
		fill: var(--ink, #222);
	}
	.flabel.big {
		font-size: 13px;
	}
	.pill {
		fill: #ffe27a;
		stroke: var(--ink, #222);
		stroke-width: 1.5;
	}
	.tip {
		fill: #777;
	}
	.tip.active {
		fill: var(--ink, #222);
	}
	.dir-note {
		font-family: var(--body, inherit);
		font-size: 12px;
		font-weight: 700;
		fill: #444;
	}
	.dir-tip {
		fill: #444;
	}
	@media (max-height: 500px) {
		.ladder {
			width: min(100%, 18rem, 110cqb);
		}
	}
</style>
