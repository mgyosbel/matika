import type { Activity, Step } from '$lib/engine/types';
import type { AddProblem } from '$lib/math/addition';
import type { SubProblem } from '$lib/math/subtraction10';
import { addition, type AddDemo } from '../addition/activity';
import { subtraction10, type SubDemo } from '../sub10/activity';

/** An S3 problem: an addition or a subtraction to 20, taught by the add or sub10 Activity. */
export type To20Problem = { op: 'add'; problem: AddProblem } | { op: 'sub'; problem: SubProblem };

export type To20Demo = { op: 'add'; widget: AddDemo } | { op: 'sub'; widget: SubDemo };

export type To20Step = Step<To20Problem, To20Demo>;

export const plus = (problem: AddProblem): To20Problem => ({ op: 'add', problem });
export const minus = (problem: SubProblem): To20Problem => ({ op: 'sub', problem });

function wrap(op: 'add' | 'sub', step: Step<AddProblem, AddDemo> | Step<SubProblem, SubDemo> | null | undefined): To20Step | null {
	if (!step) return null;
	if (step.kind === 'explore') return { ...step, widget: step.widget && ({ op, widget: step.widget } as To20Demo) };
	return { ...step, problem: { op, problem: step.problem } as To20Problem };
}

/** Hands a problem to the add or sub10 Activity. */
const by = <R>(p: To20Problem, add: (a: typeof addition, q: AddProblem) => R, sub: (s: typeof subtraction10, q: SubProblem) => R): R =>
	p.op === 'add' ? add(addition, p.problem) : sub(subtraction10, p.problem);

/**
 * Adding and subtracting to 20 (S3): each problem is handed to the add or sub10 Activity, so S3 shares
 * their grading, hints and Widgets. It claims no Diagnosed mistakes of its own: the ones it reports
 * belong to add and sub10, which already register them.
 */
export const to20: Activity<To20Problem, To20Demo, null> = {
	id: 'to20',
	mistakes: [],
	initialWork: () => null,
	key: (p) =>
		`${p.op}:${by(
			p,
			(a, q) => a.key(q),
			(s, q) => s.key(q)
		)}`,
	isCorrect: (p, answer) =>
		by(
			p,
			(a, q) => a.isCorrect(q, answer),
			(s, q) => s.isCorrect(q, answer)
		),
	diagnose: (p, work) =>
		by(
			p,
			(a, q) => a.diagnose(q, work),
			(s, q) => s.diagnose(q, work)
		),
	hint: (p, mistake, support) =>
		by(
			p,
			(a, q) => a.hint(q, mistake, support),
			(s, q) => s.hint(q, mistake, support)
		),
	worked: (p) =>
		by(
			p,
			(a, q) => a.worked(q),
			(s, q) => s.worked(q)
		),
	demoNeedsDone: (w) => (w.op === 'add' ? addition.demoNeedsDone!(w.widget) : subtraction10.demoNeedsDone!(w.widget)),
	refuerzo: (p) => (p.op === 'add' ? wrap('add', addition.refuerzo!(p.problem)) : wrap('sub', subtraction10.refuerzo!(p.problem))),
	checkInText: 'Piensa y responde.'
};
