import { unitStatus } from './progress';

const DAY = 24 * 60 * 60 * 1000;

/** A Reto opens this long after the Unit's last Lesson is Completed, or after a failed Reto. */
export const CHECK_IN_DELAY_MS = DAY;
/** A Mastered Unit asks to be re-confirmed with another Reto this long after passing. */
export const RECONFIRM_AFTER_MS = 7 * DAY;
/** How long a due re-confirmation can wait before the Unit fades to Needs review. */
export const REVIEW_GRACE_MS = 7 * DAY;
export const DEFAULT_PASS_MARK = 0.8;

/** The result of one Unit Check-in (Reto). */
export type CheckIn = { learnerId: string; unitId: string; at: number; correct: number; total: number; passed: boolean };

export type MasteryStatus = 'not-started' | 'in-progress' | 'completed' | 'mastered' | 'needs-review';

/** `retoAt`: when the scheduled Reto opens (null if none is scheduled). Test-out is always allowed. */
export type UnitMastery = { status: MasteryStatus; retoReady: boolean; retoAt: number | null };

export const passes = (correct: number, total: number, passMark: number) => total > 0 && correct / total >= passMark;

type UnitLike = { id: string; lessons: { id: string }[] };
type Done = { unitId: string; lessonId: string; at: number };

export function unitMastery(unit: UnitLike, completions: Done[], checkIns: CheckIn[], now: number): UnitMastery {
	const mine = checkIns.filter((c) => c.unitId === unit.id).sort((a, b) => a.at - b.at);
	const last = mine.at(-1);
	const everPassed = mine.some((c) => c.passed);
	const at = (retoAt: number | null) => ({ retoAt, retoReady: retoAt !== null && now >= retoAt });

	if (last?.passed) {
		const due = last.at + RECONFIRM_AFTER_MS;
		const status = now >= due + REVIEW_GRACE_MS ? 'needs-review' : 'mastered';
		return { status, ...at(due) };
	}
	if (last && everPassed) return { status: 'needs-review', ...at(last.at + CHECK_IN_DELAY_MS) };

	const status = unitStatus(unit, completions, [], now);
	if (status !== 'completed') return { status, retoReady: false, retoAt: null };
	const completedAt = Math.max(
		...unit.lessons.map((l) => Math.min(...completions.filter((c) => c.unitId === unit.id && c.lessonId === l.id).map((c) => c.at)))
	);
	const opens = Math.max(completedAt, last?.at ?? -Infinity) + CHECK_IN_DELAY_MS;
	return { status, ...at(opens) };
}

export type ContinueTarget = { kind: 'reto'; unitId: string } | { kind: 'lesson'; unitId: string; lessonId: string } | null;

/** What Home's "Continue" opens: a ready Reto first, then the next Lesson along the path. */
export function continueTarget(
	units: UnitLike[],
	mastery: Record<string, UnitMastery>,
	completions: { unitId: string; lessonId: string }[]
): ContinueTarget {
	const ready = units.find((u) => mastery[u.id]?.retoReady);
	if (ready) return { kind: 'reto', unitId: ready.id };
	for (const u of units) {
		const s = mastery[u.id]?.status;
		if (s === 'mastered' || s === 'needs-review') continue;
		const lesson = u.lessons.find((l) => !completions.some((c) => c.unitId === u.id && c.lessonId === l.id));
		if (lesson) return { kind: 'lesson', unitId: u.id, lessonId: lesson.id };
	}
	return null;
}
