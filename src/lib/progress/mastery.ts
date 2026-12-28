import { unitStatus } from './progress';

const DAY = 24 * 60 * 60 * 1000;

/** A Check-in opens this long after the Unit's last Lesson is Completed, or after a failed Check-in. */
export const CHECK_IN_DELAY_MS = DAY;
/** A Mastered Unit asks to be re-confirmed with another Check-in this long after passing. */
export const RECONFIRM_AFTER_MS = 7 * DAY;
/** How long a due re-confirmation can wait before the Unit fades to Needs review. */
export const REVIEW_GRACE_MS = 7 * DAY;
/** The only place the default Pass mark lives. */
export const DEFAULT_PASS_MARK = 0.8;
export const MIN_PASS_MARK = 0.5;
export const MAX_PASS_MARK = 1;

export const isValidPassMark = (v: unknown): v is number =>
	typeof v === 'number' && v >= MIN_PASS_MARK && v <= MAX_PASS_MARK;

/** A stored Pass mark brought into range; missing or non-numeric values get the default. */
export function passMarkOf(v: unknown): number {
	if (typeof v !== 'number' || Number.isNaN(v)) return DEFAULT_PASS_MARK;
	return Math.min(MAX_PASS_MARK, Math.max(MIN_PASS_MARK, v));
}

/** The result of one Unit Check-in (Reto). */
export type CheckIn = { learnerId: string; unitId: string; at: number; correct: number; total: number; passed: boolean };

/** Earned when a Learner first passes a Unit Check-in; one per Learner and Unit. */
export type Sticker = { learnerId: string; unitId: string; at: number };

export type MasteryStatus = 'not-started' | 'in-progress' | 'completed' | 'mastered' | 'needs-review';

/** `checkInAt`: when the scheduled Check-in opens (null if none is scheduled). Test-out is always allowed. */
export type UnitMastery = { status: MasteryStatus; checkInReady: boolean; checkInAt: number | null };

export const passes = (correct: number, total: number, passMark: number) => total > 0 && correct / total >= passMark;

type UnitLike = { id: string; lessons: { id: string }[] };
type Done = { unitId: string; lessonId: string; at: number };

export function unitMastery(unit: UnitLike, completions: Done[], checkIns: CheckIn[], now: number): UnitMastery {
	const mine = checkIns.filter((c) => c.unitId === unit.id).sort((a, b) => a.at - b.at);
	const last = mine.at(-1);
	const everPassed = mine.some((c) => c.passed);
	const at = (checkInAt: number | null) => ({ checkInAt, checkInReady: checkInAt !== null && now >= checkInAt });

	if (last?.passed) {
		const due = last.at + RECONFIRM_AFTER_MS;
		const status = now >= due + REVIEW_GRACE_MS ? 'needs-review' : 'mastered';
		return { status, ...at(due) };
	}
	if (last && everPassed) return { status: 'needs-review', ...at(last.at + CHECK_IN_DELAY_MS) };

	const status = unitStatus(unit, completions, [], now);
	if (status !== 'completed') return { status, checkInReady: false, checkInAt: null };
	const completedAt = Math.max(
		...unit.lessons.map((l) => Math.min(...completions.filter((c) => c.unitId === unit.id && c.lessonId === l.id).map((c) => c.at)))
	);
	const opens = Math.max(completedAt, last?.at ?? -Infinity) + CHECK_IN_DELAY_MS;
	return { status, ...at(opens) };
}

export type ContinueTarget = { kind: 'check-in'; unitId: string } | { kind: 'lesson'; unitId: string; lessonId: string } | null;

type LessonKey = { unitId: string; lessonId: string };

/**
 * What Home's "Continue" opens: a ready Check-in, then a Lesson with a fresh Bookmark, then the next
 * Lesson of a Unit already in progress, then a new Unit in tree order. (The Calentamiento will go first.)
 */
export function continueTarget(
	units: UnitLike[],
	mastery: Record<string, UnitMastery>,
	completions: LessonKey[],
	bookmarked: LessonKey[] = [],
	/** Whether a Unit's Lessons can be played now (not locked); a ready Check-in ignores it. */
	playable: (unitId: string) => boolean = () => true
): ContinueTarget {
	const ready = units.find((u) => mastery[u.id]?.checkInReady);
	if (ready) return { kind: 'check-in', unitId: ready.id };
	for (const u of units.filter((u) => playable(u.id)))
		for (const l of u.lessons)
			if (bookmarked.some((b) => b.unitId === u.id && b.lessonId === l.id)) return { kind: 'lesson', unitId: u.id, lessonId: l.id };
	const nextLesson = (u: UnitLike) => u.lessons.find((l) => !completions.some((c) => c.unitId === u.id && c.lessonId === l.id));
	const open = units.filter((u) => {
		const s = mastery[u.id]?.status;
		return s !== 'mastered' && s !== 'needs-review' && playable(u.id) && nextLesson(u);
	});
	const u = open.find((u) => mastery[u.id]?.status === 'in-progress') ?? open[0];
	return u ? { kind: 'lesson', unitId: u.id, lessonId: nextLesson(u)!.id } : null;
}
