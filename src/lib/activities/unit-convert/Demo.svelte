<script lang="ts">
	import { formatNumber } from '$lib/math/format';
	import { directionOf, factorBetween, qty, qtySpoken, unitPlural } from '$lib/math/unit-convert';
	import { speak } from '$lib/theme/narration';
	import type { UnitConvertDemo } from './activity';
	import UnitLadder from './UnitLadder.svelte';

	let { widget, ondone }: { widget: UnitConvertDemo; ondone: () => void } = $props();

	let step = $state(0);

	const op = $derived(directionOf(widget.from, widget.to));
	const factor = $derived(factorBetween(widget.from, widget.to));
	const total = $derived(widget.type === 'mixed' ? 2 : 1);
	const done = $derived(step >= total);

	const readout = $derived.by(() => {
		if (widget.type === 'ladder') {
			const res = op === 'mul' ? widget.value * factor : widget.value / factor;
			if (step === 0) return `${qty(widget.value, widget.from)} → ?\u00a0${widget.to}`;
			const sign = op === 'mul' ? '×' : ':';
			return `${formatNumber(widget.value)} ${sign} ${formatNumber(factor)} = ${qty(res, widget.to)}`;
		}
		const part = widget.major * factor;
		if (step === 0) return `${qty(widget.major, widget.from)} y ${qty(widget.remainder, widget.to)}`;
		if (step === 1) return `${qty(widget.major, widget.from)} = ${qty(part, widget.to)}`;
		return `${formatNumber(part)} + ${formatNumber(widget.remainder)} = ${qty(part + widget.remainder, widget.to)}`;
	});

	const readoutSpoken = $derived.by(() => {
		if (widget.type === 'ladder') {
			const res = op === 'mul' ? widget.value * factor : widget.value / factor;
			if (step === 0) return `${qtySpoken(widget.value, widget.from)} a cuántos ${unitPlural(widget.to)}`;
			const opWord = op === 'mul' ? 'por' : 'entre';
			return `${widget.value} ${opWord} ${factor} igual a ${qtySpoken(res, widget.to)}`;
		}
		const part = widget.major * factor;
		if (step === 0) return `${qtySpoken(widget.major, widget.from)} y ${qtySpoken(widget.remainder, widget.to)}`;
		if (step === 1) return `${qtySpoken(widget.major, widget.from)} igual a ${qtySpoken(part, widget.to)}`;
		return `${part} más ${widget.remainder} igual a ${qtySpoken(part + widget.remainder, widget.to)}`;
	});

	const buttonLabel = $derived.by(() => {
		if (widget.type === 'mixed') return step === 0 ? `Pasar a ${unitPlural(widget.to)}` : `Sumar ${qty(widget.remainder, widget.to)}`;
		return op === 'mul' ? `Bajar (${'×'}${factor})` : `Subir (:${factor})`;
	});

	const buttonSpoken = $derived.by(() => {
		if (widget.type === 'mixed') return step === 0 ? `Pasar a ${unitPlural(widget.to)}` : `Sumar ${qtySpoken(widget.remainder, widget.to)}`;
		return op === 'mul' ? `Bajar, multiplicar por ${factor}` : `Subir, dividir entre ${factor}`;
	});

	function advance() {
		if (done) return;
		step += 1;
		if (widget.type === 'ladder') {
			const res = op === 'mul' ? widget.value * factor : widget.value / factor;
			speak(`${qtySpoken(widget.value, widget.from)} son ${qtySpoken(res, widget.to)}`);
		} else if (step === 1) {
			speak(`${qtySpoken(widget.major, widget.from)} son ${qtySpoken(widget.major * factor, widget.to)}`);
		} else {
			speak(`En total, ${qtySpoken(widget.major * factor + widget.remainder, widget.to)}`);
		}
		if (step >= total) ondone();
	}
</script>

<div class="col">
	<div class="card">
		<UnitLadder from={widget.from} to={widget.to} />
	</div>
	<p class="readout" aria-label={readoutSpoken}>{readout}</p>
	<button class="btn primary" disabled={done} aria-label={buttonSpoken} onclick={advance}>{buttonLabel}</button>
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	.card {
		background: #fff;
		padding: 0.45rem 0.6rem;
		border-radius: 1rem;
		border: 2px solid var(--ink, #222);
		box-sizing: border-box;
		max-width: min(100%, 24rem);
		display: flex;
		justify-content: center;
	}
	.readout {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.2rem, 5cqi, 1.8rem);
		font-weight: 700;
		text-align: center;
	}
	.btn {
		font-size: clamp(1.05rem, 3.8cqi, 1.35rem);
		padding: 0.55rem 1.5rem;
		min-height: 44px;
	}
	@media (max-height: 500px) {
		.col {
			gap: 0.35rem;
		}
		.card {
			padding: 0.25rem 0.4rem;
		}
		.readout {
			font-size: 1.15rem;
		}
		.btn {
			font-size: 1rem;
			padding: 0.35rem 1.1rem;
		}
	}
</style>
