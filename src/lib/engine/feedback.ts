import type { Activity, Feedback, Work } from './types';

export const MAX_ATTEMPTS = 2;
export const REFUERZO_AFTER_WORKED = 3;

export type Attempt<W> = Work<W> & { answer: number; attempt: number };

/** Feedback for an answer on its `attempt`-th try (1-based). Prompts don't spend an attempt. */
export function feedbackFor<P, D, W>(activity: Activity<P, D, W>, problem: P, { answer, attempt, support, work }: Attempt<W>): Feedback {
	const prompt = activity.prompt?.(problem, { support, work });
	if (prompt) return { kind: 'prompt', text: prompt };
	if (activity.isCorrect(problem, answer)) return { kind: 'correct' };
	if (attempt >= MAX_ATTEMPTS) return { kind: 'worked', text: activity.worked(problem) };
	const mistake = activity.diagnose(problem, { answer, support, work });
	return { kind: 'hint', mistake, text: activity.hint(problem, mistake, support) };
}
