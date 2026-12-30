<script lang="ts">
	import rough from 'roughjs';
	import { formatSpDecimal, formatValueWithUnit, unitRateOf } from '$lib/math/proportionality';

	type TableProps = {
		kind: 'table';
		labelA: string;
		labelB: string;
		rowA: number[];
		rowB: number[];
		missingIndex?: number;
		factorLabel?: string;
		hideMissing?: boolean;
	};

	type BarsProps = {
		kind: 'bars';
		labelA: string;
		labelB: string;
		givenQty: number;
		givenTotal: number;
		targetQty: number;
		unit: string;
		showUnitRate?: boolean;
		hideAnswer?: boolean;
	};

	let props: TableProps | BarsProps = $props();

	let svgEl: SVGSVGElement | undefined = $state();

	const width = $derived(props.kind === 'table' ? 320 : 300);
	const height = $derived(props.kind === 'table' ? (props.factorLabel ? 132 : 104) : props.showUnitRate ? 134 : 102);

	$effect(() => {
		const el = svgEl;
		if (!el) return;
		while (el.firstChild) el.removeChild(el.firstChild);
		const rc = rough.svg(el);

		if (props.kind === 'table') {
			const cols = props.rowA.length;
			const labelW = 92;
			const cellW = (304 - labelW) / Math.max(cols, 1);
			const topY = props.factorLabel ? 30 : 12;
			const rowH = 38;
			const x0 = 8;

			// Header label cells
			el.appendChild(
				rc.rectangle(x0, topY, labelW, rowH, {
					fill: '#e3f2fd',
					fillStyle: 'solid',
					stroke: '#1d2d44',
					strokeWidth: 2,
					roughness: 0.7
				})
			);
			el.appendChild(
				rc.rectangle(x0, topY + rowH, labelW, rowH, {
					fill: '#e3f2fd',
					fillStyle: 'solid',
					stroke: '#1d2d44',
					strokeWidth: 2,
					roughness: 0.7
				})
			);

			const tA = document.createElementNS('http://www.w3.org/2000/svg', 'text');
			tA.setAttribute('x', String(x0 + labelW / 2));
			tA.setAttribute('y', String(topY + rowH / 2 + 5));
			tA.setAttribute('text-anchor', 'middle');
			tA.setAttribute('fill', '#1d2d44');
			tA.setAttribute('font-size', '14');
			tA.setAttribute('font-weight', '800');
			tA.textContent = props.labelA;
			el.appendChild(tA);

			const tB = document.createElementNS('http://www.w3.org/2000/svg', 'text');
			tB.setAttribute('x', String(x0 + labelW / 2));
			tB.setAttribute('y', String(topY + rowH + rowH / 2 + 5));
			tB.setAttribute('text-anchor', 'middle');
			tB.setAttribute('fill', '#1d2d44');
			tB.setAttribute('font-size', '14');
			tB.setAttribute('font-weight', '800');
			tB.textContent = props.labelB;
			el.appendChild(tB);

			for (let i = 0; i < cols; i++) {
				const cx = x0 + labelW + i * cellW;
				const isMissing = props.missingIndex === i;

				el.appendChild(
					rc.rectangle(cx, topY, cellW, rowH, {
						fill: '#fffdf7',
						fillStyle: 'solid',
						stroke: '#1d2d44',
						strokeWidth: 2,
						roughness: 0.7
					})
				);
				el.appendChild(
					rc.rectangle(cx, topY + rowH, cellW, rowH, {
						fill: isMissing ? '#ffe27a' : '#fffdf7',
						fillStyle: 'solid',
						stroke: '#1d2d44',
						strokeWidth: 2,
						roughness: 0.7
					})
				);

				const vA = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				vA.setAttribute('x', String(cx + cellW / 2));
				vA.setAttribute('y', String(topY + rowH / 2 + 6));
				vA.setAttribute('text-anchor', 'middle');
				vA.setAttribute('fill', '#1d2d44');
				vA.setAttribute('font-size', '16');
				vA.setAttribute('font-weight', '800');
				vA.textContent = formatSpDecimal(props.rowA[i]);
				el.appendChild(vA);

				const vB = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				vB.setAttribute('x', String(cx + cellW / 2));
				vB.setAttribute('y', String(topY + rowH + rowH / 2 + 6));
				vB.setAttribute('text-anchor', 'middle');
				vB.setAttribute('fill', '#1d2d44');
				vB.setAttribute('font-size', '16');
				vB.setAttribute('font-weight', '800');
				vB.textContent = isMissing && props.hideMissing ? '?' : formatSpDecimal(props.rowB[i]);
				el.appendChild(vB);
			}

			if (props.factorLabel && cols >= 2) {
				const fx = x0 + labelW + cellW / 2;
				const tx = x0 + labelW + cellW * 1.5;
				el.appendChild(rc.line(fx, 18, tx, 18, { stroke: '#1d2d44', strokeWidth: 2, roughness: 0.6 }));
				const fl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				fl.setAttribute('x', String((fx + tx) / 2));
				fl.setAttribute('y', '13');
				fl.setAttribute('text-anchor', 'middle');
				fl.setAttribute('fill', '#1d2d44');
				fl.setAttribute('font-size', '13');
				fl.setAttribute('font-weight', '800');
				fl.textContent = props.factorLabel;
				el.appendChild(fl);
			}
		} else {
			// Proportional bars diagram
			const maxQty = Math.max(props.givenQty, props.targetQty, 1);
			const maxBarW = 190;
			const startX = 96;
			const barH = 26;
			const rows: { label: string; qty: number; valText: string; fill: string }[] = [
				{
					label: `${formatSpDecimal(props.givenQty)} ${props.labelA}`,
					qty: props.givenQty,
					valText: formatValueWithUnit(props.givenTotal, props.unit),
					fill: '#b8e0d2'
				}
			];

			if (props.showUnitRate) {
				rows.push({
					label: `1 ${props.labelA}`,
					qty: 1,
					valText: formatValueWithUnit(unitRateOf(props.givenQty, props.givenTotal), props.unit),
					fill: '#d8e8ff'
				});
			}

			const targetTotal = Math.round(((props.givenTotal * props.targetQty) / props.givenQty + Number.EPSILON) * 100) / 100;
			rows.push({
				label: `${formatSpDecimal(props.targetQty)} ${props.labelA}`,
				qty: props.targetQty,
				valText: props.hideAnswer ? '?' : formatValueWithUnit(targetTotal, props.unit),
				fill: '#ffe27a'
			});

			rows.forEach((r, idx) => {
				const y = 12 + idx * 38;
				const bw = Math.max(24, (r.qty / maxQty) * maxBarW);

				const lbl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				lbl.setAttribute('x', String(startX - 8));
				lbl.setAttribute('y', String(y + 18));
				lbl.setAttribute('text-anchor', 'end');
				lbl.setAttribute('fill', '#1d2d44');
				lbl.setAttribute('font-size', '12');
				lbl.setAttribute('font-weight', '800');
				lbl.textContent = r.label.length > 13 ? r.label.slice(0, 12) + '…' : r.label;
				el.appendChild(lbl);

				el.appendChild(
					rc.rectangle(startX, y, bw, barH, {
						fill: r.fill,
						fillStyle: 'solid',
						stroke: '#1d2d44',
						strokeWidth: 2,
						roughness: 0.7
					})
				);

				const vt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				vt.setAttribute('x', String(startX + bw / 2));
				vt.setAttribute('y', String(y + 18));
				vt.setAttribute('text-anchor', 'middle');
				vt.setAttribute('fill', '#1d2d44');
				vt.setAttribute('font-size', '13');
				vt.setAttribute('font-weight', '800');
				vt.textContent = r.valText;
				el.appendChild(vt);
			});
		}
	});
</script>

<svg
	bind:this={svgEl}
	viewBox={`0 0 ${width} ${height}`}
	class="prop-visual"
	role="img"
	aria-label={props.kind === 'table' ? `Tabla proporcional de ${props.labelA} y ${props.labelB}` : `Diagrama proporcional de ${props.labelA}`}
></svg>

<style>
	.prop-visual {
		display: block;
		width: min(100%, 340px);
		max-height: 44cqb;
		height: auto;
	}
	@media (max-height: 500px) {
		.prop-visual {
			width: min(100%, 260px);
			max-height: 42vh;
		}
	}
</style>
