<script lang="ts">
	import { DIR_LABEL, DIR_TOWARDS, expand, loopText, pasos, simulate, veces, type Instr } from '$lib/math/instructions';
	import type { InstructionsDemo } from './activity';
	import GridBoard from './GridBoard.svelte';
	import ProgramStrip from './ProgramStrip.svelte';

	let { widget, ondone }: { widget: InstructionsDemo; ondone: () => void } = $props();

	let stepDone = $state(0);
	let grouped = $state(false);
	let showFix = $state(false);

	// Reset local demo playback state whenever the widget changes (e.g. next Explore Step).
	$effect(() => {
		void widget;
		stepDone = 0;
		grouped = false;
		showFix = false;
	});

	const expanded = $derived.by(() => {
		if (widget.type === 'walk' || widget.type === 'debug') return widget.moves;
		if (widget.type === 'loop-walk') return expand(widget.program);
		return expand([widget.loop]);
	});

	const loopMeta = $derived.by(() => {
		if (widget.type !== 'loop-walk') return null;
		const segments: { instrIndex: number; round: number; endAt: number }[] = [];
		let cursor = 0;
		widget.program.forEach((instr, instrIndex) => {
			if (instr.kind === 'step') {
				cursor += 1;
				segments.push({ instrIndex, round: 0, endAt: cursor });
			} else {
				for (let r = 1; r <= instr.times; r++) {
					cursor += instr.body.length;
					segments.push({ instrIndex, round: r, endAt: cursor });
				}
			}
		});
		return segments;
	});

	const currentMoveCount = $derived.by(() => {
		if (widget.type === 'loop-walk' && loopMeta) {
			return stepDone === 0 ? 0 : loopMeta[Math.min(stepDone, loopMeta.length) - 1].endAt;
		}
		if (widget.type === 'compress') return grouped ? expanded.length : 0;
		if (widget.type === 'debug' && showFix) return widget.moves.length;
		return stepDone;
	});

	const activeMoves = $derived.by(() => {
		if (widget.type === 'debug' && showFix) {
			return widget.moves.map((d, i) => (i === widget.bugIndex ? widget.fixDir : d));
		}
		return expanded.slice(0, currentMoveCount);
	});

	const sim = $derived(simulate(widget.start, activeMoves, widget.obstacles));

	const crashAt = $derived.by(() => {
		if (widget.type !== 'debug' || showFix || sim.hitObstacleAt === null) return null;
		// Compute obstacle cell reached right after sim.end
		const lastDir = activeMoves[sim.hitObstacleAt];
		const d = lastDir === 'up' ? [0, -1] : lastDir === 'down' ? [0, 1] : lastDir === 'left' ? [-1, 0] : [1, 0];
		return { x: sim.end.x + d[0], y: sim.end.y + d[1] };
	});

	const displayProgram = $derived<Instr[]>(
		widget.type === 'loop-walk'
			? widget.program
			: widget.type === 'compress'
				? grouped
					? [widget.loop]
					: expanded.map((dir) => ({ kind: 'step', dir }))
				: widget.type === 'debug' && showFix
					? widget.moves.map((dir, i) => ({ kind: 'step', dir: i === widget.bugIndex ? widget.fixDir : dir }))
					: expanded.map((dir) => ({ kind: 'step', dir }))
	);

	const activeIndex = $derived.by(() => {
		if (widget.type === 'loop-walk' && loopMeta && stepDone > 0) {
			return loopMeta[Math.min(stepDone, loopMeta.length) - 1].instrIndex;
		}
		if (widget.type === 'walk' && stepDone > 0) return stepDone - 1;
		if (widget.type === 'debug' && !showFix && stepDone > 0) return stepDone - 1;
		return -1;
	});

	const activeRound = $derived.by(() => {
		if (widget.type === 'loop-walk' && loopMeta && stepDone > 0) {
			return loopMeta[Math.min(stepDone, loopMeta.length) - 1].round;
		}
		return -1;
	});

	const caption = $derived.by(() => {
		if (widget.type === 'walk') {
			if (stepDone === 0) return 'Sale de S (la salida no cuenta).';
			const dir = widget.moves[stepDone - 1];
			return `Paso ${stepDone}: 1 paso ${DIR_TOWARDS[dir]}.`;
		}
		if (widget.type === 'loop-walk') {
			if (stepDone === 0) return 'Pulsa para avanzar vuelta a vuelta.';
			const seg = loopMeta?.[stepDone - 1];
			if (!seg) return '';
			const instr = widget.program[seg.instrIndex];
			if (instr.kind === 'step') return `Paso suelto: ${DIR_LABEL[instr.dir]}.`;
			return `Vuelta ${seg.round} de ${instr.times}: ${instr.body.map((d) => DIR_LABEL[d]).join(', ')}.`;
		}
		if (widget.type === 'compress') {
			return grouped ? `En bucle queda: ${loopText(widget.loop)}.` : `Son ${pasos(expanded.length)} con el mismo grupo repetido ${veces(widget.loop.times)}.`;
		}
		// debug
		if (showFix) return `Arreglado: el paso ${widget.bugIndex + 1} ahora va ${DIR_TOWARDS[widget.fixDir]} y llega a M.`;
		if (stepDone === 0) return 'Pulsa «Siguiente paso» para buscar el fallo.';
		if (stepDone === widget.bugIndex + 1) {
			return widget.bugKind === 'obstacle' ? `Paso ${stepDone}: choca con ×.` : `Paso ${stepDone}: esta flecha desvía de M.`;
		}
		return `Paso ${stepDone}: 1 paso ${DIR_TOWARDS[widget.moves[stepDone - 1]]}.`;
	});

	const isFinished = $derived.by(() => {
		if (widget.type === 'walk') return stepDone >= widget.moves.length;
		if (widget.type === 'loop-walk') return loopMeta !== null && stepDone >= loopMeta.length;
		if (widget.type === 'compress') return grouped;
		return showFix;
	});

	function advance() {
		if (widget.type === 'walk') {
			if (stepDone < widget.moves.length) stepDone += 1;
			if (stepDone >= widget.moves.length) ondone();
			return;
		}
		if (widget.type === 'loop-walk' && loopMeta) {
			if (stepDone < loopMeta.length) stepDone += 1;
			if (stepDone >= loopMeta.length) ondone();
			return;
		}
		if (widget.type === 'compress') {
			grouped = true;
			ondone();
			return;
		}
		if (widget.type === 'debug') {
			if (stepDone < widget.bugIndex + 1) {
				stepDone += 1;
			} else {
				showFix = true;
				ondone();
			}
		}
	}

	const buttonLabel = $derived.by(() => {
		if (widget.type === 'walk') return stepDone >= widget.moves.length ? 'Recorrido listo' : 'Siguiente paso';
		if (widget.type === 'loop-walk') {
			if (loopMeta && stepDone >= loopMeta.length) return 'Bucle terminado';
			const nextInstr = loopMeta ? widget.program[loopMeta[stepDone].instrIndex] : null;
			return nextInstr?.kind === 'loop' ? 'Siguiente vuelta' : 'Siguiente paso';
		}
		if (widget.type === 'compress') return grouped ? 'Bucle listo' : 'Agrupar en bucle';
		if (showFix) return 'Fallo arreglado';
		return stepDone < widget.bugIndex + 1 ? 'Siguiente paso' : 'Ver el arreglo';
	});
</script>

<div class="demo">
	<GridBoard
		start={widget.start}
		goal={widget.type === 'walk' ? (widget.goal ?? null) : widget.type === 'debug' ? widget.goal : null}
		obstacles={widget.obstacles}
		trail={sim.path}
		{crashAt}
		revealTarget={widget.type === 'debug' && showFix ? widget.goal : null}
	/>
	<div class="side">
		<div class="panel">
			<ProgramStrip program={displayProgram} {activeIndex} activeLoopRound={activeRound} compact={widget.type === 'compress'} />
		</div>
		<p class="said" aria-live="polite">{caption}</p>
		<button type="button" class="btn go" disabled={isFinished} onclick={advance}>{buttonLabel}</button>
	</div>
</div>

<style>
	.demo {
		--cell: clamp(44px, min(14cqi, calc((100cqb - 8.5rem) / 5)), 60px);
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.7rem 1.2rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		min-width: 12rem;
		max-width: 22rem;
		flex: 1 1 12rem;
	}
	.panel {
		display: flex;
		justify-content: center;
		padding: 0.5rem 0.65rem;
		border: 2px solid var(--ink);
		border-radius: 0.85rem;
		background: #fffdf5;
		max-width: 100%;
	}
	.said {
		margin: 0;
		font-size: clamp(0.95rem, 3.6cqi, 1.15rem);
		text-align: center;
		min-height: 1.4em;
	}
	.go {
		min-height: 44px;
		font-size: 1.05rem;
		padding: 0.35rem 1rem;
	}
	@media (max-height: 500px) {
		.demo {
			flex-wrap: nowrap;
			--cell: clamp(44px, calc((100cqb - 1.2rem) / 5), 54px);
			gap: 0.5rem 0.9rem;
		}
		.panel {
			padding: 0.35rem 0.5rem;
		}
		.said {
			font-size: 0.92rem;
		}
		.go {
			font-size: 0.98rem;
			padding: 0.25rem 0.8rem;
		}
	}
</style>
