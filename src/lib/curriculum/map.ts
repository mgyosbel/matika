import { BUILT, BUILT_IDS } from '$lib/content/built';
import { continueTarget, unitMastery, type ContinueTarget, type UnitMastery } from '$lib/progress/mastery';
import { resumeStep } from '$lib/progress/progress';
import type { ProgressStore } from '$lib/progress/store';
import { lessonSlug, topicOf } from './catalogue';
import { startedMastery, unitStatuses, type UnitStatus } from './status';

export type SkillTree = { mastery: Record<string, UnitMastery>; statuses: Record<string, UnitStatus>; next: ContinueTarget };

/** Reads one Learner's progress and derives every Unit's status. */
export async function skillTree(store: ProgressStore, learnerId: string, now: number): Promise<SkillTree> {
	const [completions, checkIns, learners] = await Promise.all([store.completions(learnerId), store.checkIns(learnerId), store.learners()]);
	const unlocked = new Set(learners.find((l) => l.id === learnerId)?.unlocked);
	const tracked = Object.entries(BUILT)
		.filter(([, b]) => b.tracked)
		.map(([, b]) => b.unit(0));
	const mastery: Record<string, UnitMastery> = {};
	for (const unit of tracked) {
		const bookmarks = await Promise.all(unit.lessons.map((l) => store.bookmark({ learnerId, unitId: unit.id, lessonId: l.id })));
		const resumable = bookmarks.some((b) => resumeStep(b, now) !== null);
		mastery[unit.id] = startedMastery(unitMastery(unit, completions, checkIns, now), resumable);
	}
	return { mastery, statuses: unitStatuses(BUILT_IDS, mastery, unlocked), next: continueTarget(tracked, mastery, completions) };
}

export const topicPath = (slug: string) => `/tema/${slug}`;
export const unitPath = (unitId: string) => `/tema/${topicOf(unitId)?.slug}/${unitId}`;
export const lessonPath = (unitId: string, lessonId: string) => `${unitPath(unitId)}/${lessonSlug(unitId, lessonId)}`;
export const checkInPath = (unitId: string) => `${unitPath(unitId)}/reto`;
