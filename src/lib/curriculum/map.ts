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
	const units = Object.values(BUILT).map((b) => b.unit(0));
	const mastery: Record<string, UnitMastery> = {};
	const bookmarked: { unitId: string; lessonId: string }[] = [];
	for (const unit of units) {
		const bookmarks = await Promise.all(unit.lessons.map((l) => store.bookmark({ learnerId, unitId: unit.id, lessonId: l.id })));
		const fresh = bookmarks.filter((b) => b !== undefined && resumeStep(b, now) !== null);
		bookmarked.push(...fresh.map((b) => ({ unitId: b!.unitId, lessonId: b!.lessonId })));
		const resumable = fresh.length > 0;
		mastery[unit.id] = startedMastery(unitMastery(unit, completions, checkIns, now), resumable);
	}
	return { mastery, statuses: unitStatuses(BUILT_IDS, mastery, unlocked), next: continueTarget(units, mastery, completions, bookmarked) };
}

export const topicPath = (slug: string) => `/tema/${slug}`;
export const unitPath = (unitId: string) => `/tema/${topicOf(unitId)?.slug}/${unitId}`;
export const lessonPath = (unitId: string, lessonId: string) => `${unitPath(unitId)}/${lessonSlug(unitId, lessonId)}`;
export const checkInPath = (unitId: string) => `${unitPath(unitId)}/reto`;
