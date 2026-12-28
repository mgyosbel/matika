import { BUILT, BUILT_IDS } from '$lib/content/built';
import { continueTarget, unitMastery, type ContinueTarget, type UnitMastery } from '$lib/progress/mastery';
import { resumeStep } from '$lib/progress/progress';
import type { ProgressStore } from '$lib/progress/store';
import { lessonSlug, topicOf } from './catalogue';
import { lessonsPlayable, startedMastery, unitStatuses, type UnitStatus } from './status';

export type SkillTree = {
	mastery: Record<string, UnitMastery>;
	statuses: Record<string, UnitStatus>;
	next: ContinueTarget;
	/** The earliest upcoming Check-in, or null; shown on Home when there is nothing to Continue. */
	nextCheckInAt: number | null;
};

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
	const statuses = unitStatuses(BUILT_IDS, mastery, unlocked);
	const next = continueTarget(units, mastery, completions, bookmarked, (id) => lessonsPlayable(statuses[id]));
	const upcoming = Object.values(mastery).flatMap((m) => (m.checkInAt !== null && m.checkInAt > now ? [m.checkInAt] : []));
	return { mastery, statuses, next, nextCheckInAt: upcoming.length ? Math.min(...upcoming) : null };
}

const dayOf = (t: number) => {
	const d = new Date(t);
	return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / (24 * 60 * 60 * 1000);
};

/** Home's message when there is nothing to Continue but a Reto is coming. */
export function nextRetoLabel(at: number, now: number): string {
	const days = dayOf(at) - dayOf(now);
	const when = days <= 0 ? 'hoy, un poco más tarde' : days === 1 ? 'mañana' : `dentro de ${days} días`;
	return `¡Buen trabajo! Tu próximo Reto estará listo ${when}.`;
}

export const topicPath = (slug: string) => `/tema/${slug}`;
export const unitPath = (unitId: string) => `/tema/${topicOf(unitId)?.slug}/${unitId}`;
export const lessonPath = (unitId: string, lessonId: string) => `${unitPath(unitId)}/${lessonSlug(unitId, lessonId)}`;
export const checkInPath = (unitId: string) => `${unitPath(unitId)}/reto`;
