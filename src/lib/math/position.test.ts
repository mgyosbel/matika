import { describe, expect, it } from 'vitest';
import {
	answerOf,
	boxOf,
	clearOf,
	diagnosePosition,
	generateHand,
	generateRoute,
	generateSide,
	generateWhere,
	generateWhich,
	holds,
	isCorrectPosition,
	REL_CODE,
	RELATIONS,
	simulate,
	THIRD,
	turnRight,
	type PosProblem,
	type Route,
	type Scene
} from './position';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7 + 1);
const FAMILIES = ['mesa', 'caja', 'arbol', 'cerca'] as const;

function all(): PosProblem[] {
	return SEEDS.flatMap((s) => [
		...FAMILIES.flatMap((f) => [generateWhere(s, f, 2), generateWhere(s, f, 3), generateWhich(s, f)]),
		generateSide(s, 'where'),
		generateSide(s, 'which'),
		generateHand(s),
		generateRoute(s, { turns: true }),
		generateRoute(s, { turns: true, facing: 'arriba' })
	]);
}

describe('scenes are unambiguous', () => {
	it('keeps a clear gap or a clear overlap between every two things', () => {
		for (const p of all()) if (p.type === 'where' || p.type === 'which') expect(clearOf(p.scene), JSON.stringify(p.scene)).toBe(true);
	});

	it('flags a near-overlap as unclear', () => {
		const scene: Scene = {
			anchor: { kind: 'arbol', x: 120, bottom: 120, size: 90 },
			items: [
				{ icon: 'libro', x: 120 + 45 + 20 + 1, bottom: 150, size: 40 },
				{ icon: 'pelota', x: 20, bottom: 150, size: 30 }
			]
		};
		expect(clearOf(scene)).toBe(false);
	});

	it('asks only a relation that holds, with no other option holding too', () => {
		for (const p of all()) {
			if (p.type === 'where') {
				const rel = RELATIONS[answerOf(p)];
				expect(holds(p.scene, p.item, p.ref, rel)).toBe(true);
				for (const o of p.options) if (o !== rel) expect(holds(p.scene, p.item, p.ref, o), `${o} in ${JSON.stringify(p)}`).toBe(false);
			}
			if (p.type === 'which') {
				const yes = p.options.filter((i) => holds(p.scene, i, p.ref, p.rel));
				expect(yes).toEqual([answerOf(p)]);
			}
		}
	});

	it('says left and right from the viewer: a smaller x is to the left', () => {
		const scene: Scene = {
			anchor: { kind: 'estanteria', x: 120, bottom: 100, size: 220 },
			items: [
				{ icon: 'libro', x: 50, bottom: 100, size: 40 },
				{ icon: 'vaso', x: 120, bottom: 100, size: 40 }
			]
		};
		expect(holds(scene, 0, 1, 'izquierda')).toBe(true);
		expect(holds(scene, 1, 0, 'derecha')).toBe(true);
		expect(holds(scene, 0, 1, 'derecha')).toBe(false);
	});

	it('puts "delante" only where the thing is lower in the picture and overlaps the tree', () => {
		for (const s of SEEDS) {
			const p = generateWhere(s, 'arbol', 2);
			if (p.type !== 'where') continue;
			const item = boxOf(p.scene, p.item);
			const tree = boxOf(p.scene, -1);
			if (RELATIONS[answerOf(p)] === 'delante') expect(item.bottom).toBeGreaterThan(tree.bottom);
			else expect(item.bottom).toBeLessThan(tree.bottom);
		}
	});
});

describe('the character facing us', () => {
	it('holds the thing in its right hand when it is on our left', () => {
		for (const s of SEEDS) {
			const p = generateHand(s);
			if (p.type !== 'hand') continue;
			const right = p.side === 'izquierda';
			expect(RELATIONS[answerOf(p)]).toBe(right ? 'derecha' : 'izquierda');
			expect(diagnosePosition(p, REL_CODE[p.side])).toBe('position:viewer-view');
		}
	});
});

describe('routes', () => {
	const r: Route = {
		w: 5,
		h: 5,
		start: [0, 4],
		facing: 'arriba',
		moves: [
			{ kind: 'avanza', n: 3 },
			{ kind: 'gira', side: 'derecha' },
			{ kind: 'avanza', n: 2 }
		]
	};

	it('simulates the moves', () => {
		expect(simulate(r)).toEqual({
			cell: [2, 1],
			facing: 'derecha',
			path: [
				[0, 4],
				[0, 3],
				[0, 2],
				[0, 1],
				[1, 1],
				[2, 1]
			]
		});
		expect(turnRight('abajo')).toBe('izquierda');
	});

	it('computes the answer by simulating, and offers distinct cells inside the grid', () => {
		for (const s of SEEDS) {
			const p = generateRoute(s, { turns: true });
			if (p.type !== 'route') continue;
			expect(p.options[answerOf(p)]).toEqual(simulate(p.route).cell);
			expect(new Set(p.options.map((c) => c.join())).size).toBe(p.options.length);
			for (const [x, y] of p.options) {
				expect(x).toBeGreaterThanOrEqual(0);
				expect(y).toBeGreaterThanOrEqual(0);
				expect(x).toBeLessThan(p.route.w);
				expect(y).toBeLessThan(p.route.h);
			}
			for (const [x, y] of simulate(p.route).path) expect(x >= 0 && y >= 0 && x < p.route.w && y < p.route.h).toBe(true);
		}
	});

	it('diagnoses a wrong turn and counting the start square', () => {
		const p = generateRoute(5, { turns: true });
		if (p.type !== 'route') throw new Error();
		const flipped = simulate({
			...p.route,
			moves: p.route.moves.map((m) => (m.kind === 'gira' ? { ...m, side: m.side === 'derecha' ? ('izquierda' as const) : ('derecha' as const) } : m))
		}).cell;
		const i = p.options.findIndex((c) => c.join() === flipped.join());
		if (i >= 0 && i !== answerOf(p)) expect(diagnosePosition(p, i)).toBe('position:wrong-turn');
		const counted = simulate({ ...p.route, moves: p.route.moves.map((m) => (m.kind === 'avanza' ? { ...m, n: m.n - 1 } : m)) }).cell;
		const j = p.options.findIndex((c) => c.join() === counted.join());
		if (j >= 0 && j !== answerOf(p) && j !== i) expect(diagnosePosition(p, j)).toBe('position:counted-start');
	});

	it('offers both the wrong-turn and the counted-start cells in most routes', () => {
		let both = 0;
		for (const s of SEEDS) {
			const p = generateRoute(s, { turns: true });
			if (p.type !== 'route') continue;
			const kinds = p.options.map((_, i) => (i === answerOf(p) ? 'ok' : diagnosePosition(p, i)));
			if (kinds.includes('position:wrong-turn') && kinds.includes('position:counted-start')) both++;
		}
		expect(both).toBeGreaterThan(SEEDS.length / 2);
	});
});

describe('grading', () => {
	it('marks the answer correct and the opposite as left-right swapped or opposite', () => {
		for (const s of SEEDS) {
			const p = generateSide(s, 'where');
			expect(isCorrectPosition(p, answerOf(p))).toBe(true);
			if (p.type === 'where') {
				const other = p.options.find((o) => o !== RELATIONS[answerOf(p)])!;
				expect(diagnosePosition(p, REL_CODE[other])).toBe('position:left-right');
			}
			const q = generateWhere(s, 'mesa', 2);
			if (q.type === 'where') {
				const other = q.options.find((o) => o !== RELATIONS[answerOf(q)])!;
				expect(diagnosePosition(q, REL_CODE[other])).toBe('position:opposite');
			}
		}
	});
});

describe('third options', () => {
	it('are false by their coordinates in every generated scene', () => {
		for (const s of SEEDS)
			for (const f of FAMILIES) {
				const p = generateWhere(s, f, 3);
				if (p.type !== 'where') continue;
				expect(p.options[2]).toBe(THIRD[f]);
				expect(holds(p.scene, p.item, p.ref, THIRD[f])).toBe(false);
			}
		expect(THIRD.arbol).not.toBe('encima');
		expect(THIRD.caja).toBe('debajo');
	});
});
