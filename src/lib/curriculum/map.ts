import { BUILT, BUILT_IDS } from '$lib/content/built';
import { continueTarget, unitMastery, type ContinueTarget, type UnitMastery } from '$lib/progress/mastery';
import { resumeStep } from '$lib/progress/progress';
import type { ProgressStore } from '$lib/progress/store';
import { lessonSlug, topicOf } from './catalogue';
import { startedMastery, unitStatuses, type UnitStatus } from './status';

export type LearnerMap = { mastery: Record<string, UnitMastery>; statuses: Record<string, UnitStatus>; next: ContinueTarget };

/** Reads one Learner's progress and derives every Unit's status. */
export async function learnerMap(store: ProgressStore, learnerId: string, now: number): Promise<LearnerMap> {
	const [completions, checkIns] = await Promise.all([store.completions(learnerId), store.checkIns(learnerId)]);
	const tracked = Object.entries(BUILT)
		.filter(([, b]) => b.tracked)
		.map(([, b]) => b.unit(0));
	const mastery: Record<string, UnitMastery> = {};
	for (const unit of tracked) {
		const bookmarks = await Promise.all(unit.lessons.map((l) => store.bookmark({ learnerId, unitId: unit.id, lessonId: l.id })));
		const resumable = bookmarks.some((b) => resumeStep(b, now) !== null);
		mastery[unit.id] = startedMastery(unitMastery(unit, completions, checkIns, now), resumable);
	}
	return { mastery, statuses: unitStatuses(BUILT_IDS, mastery), next: continueTarget(tracked, mastery, completions) };
}

export const topicPath = (slug: string) => `/tema/${slug}`;
export const unitPath = (unitId: string) => `/tema/${topicOf(unitId)?.slug}/${unitId}`;
export const lessonPath = (unitId: string, lessonId: string) => `${unitPath(unitId)}/${lessonSlug(unitId, lessonId)}`;
export const checkInPath = (unitId: string) => `${unitPath(unitId)}/reto`;
