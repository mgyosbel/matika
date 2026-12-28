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

/**
 * Adding and subtracting to 20 (S3): each problem is handed to the add or sub10 Activity, so S3 shares
 * their grading, hints and Widgets. It claims no Diagnosed mistakes of its own: the ones it reports
 * belong to add and sub10, which already register them.
 */
export const to20: Activity<To20Problem, To20Demo, null> = {
	id: 'to20',
	mistakes: [],
	initialWork: () => null,
	key: (p) => `${p.op}:${p.op === 'add' ? addition.key(p.problem) : subtraction10.key(p.problem)}`,
	isCorrect: (p, answer) => (p.op === 'add' ? addition.isCorrect(p.problem, answer) : subtraction10.isCorrect(p.problem, answer)),
	diagnose: (p, work) => (p.op === 'add' ? addition.diagnose(p.problem, work) : subtraction10.diagnose(p.problem, work)),
	hint: (p, mistake, support) =>
		p.op === 'add' ? addition.hint(p.problem, mistake, support) : subtraction10.hint(p.problem, mistake, support),
	worked: (p) => (p.op === 'add' ? addition.worked(p.problem) : subtraction10.worked(p.problem)),
	demoNeedsDone: (w) => (w.op === 'add' ? addition.demoNeedsDone!(w.widget) : subtraction10.demoNeedsDone!(w.widget)),
	refuerzo: (p) => (p.op === 'add' ? wrap('add', addition.refuerzo!(p.problem)) : wrap('sub', subtraction10.refuerzo!(p.problem))),
	checkInText: 'Piensa y responde.'
};
