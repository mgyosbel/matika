import type { MasteryStatus, UnitMastery } from '$lib/progress/mastery';
import { UNITS, unitsOf } from './catalogue';

/** What a Topic or Unit screen shows for a Unit. */
export type UnitStatus = 'coming-soon' | 'locked' | 'available' | Exclude<MasteryStatus, 'not-started'>;

/** A fresh Bookmark shows the Unit as started before any Lesson is Completed. */
export function startedMastery(m: UnitMastery, resumable: boolean): UnitMastery {
	return m.status === 'not-started' && resumable ? { ...m, status: 'in-progress' } : m;
}

const MET_COMPLETED: MasteryStatus[] = ['completed', 'mastered', 'needs-review'];
const MET_MASTERED: MasteryStatus[] = ['mastered', 'needs-review'];
/** A passed Reto (test-out); Needs review means it was passed before. */
const TESTED_OUT: MasteryStatus[] = ['mastered', 'needs-review'];

/**
 * Statuses for every Unit in the catalogue. Unbuilt Units cannot be Completed, so as
 * Prerequisites they count as met; otherwise nothing built would unlock yet.
 */
export function unitStatuses(
	built: Set<string>,
	mastery: Record<string, UnitMastery>,
	/** Units the Parent unlocked by hand, whatever their Prerequisites. */
	unlockedByParent: Set<string> = new Set()
): Record<string, UnitStatus> {
	const status = (id: string) => mastery[id]?.status ?? 'not-started';
	return Object.fromEntries(
		UNITS.map((u) => {
			if (!built.has(u.id)) return [u.id, 'coming-soon'];
			const unlocked = unlockedByParent.has(u.id) || u.prerequisites.every(
				(p) => !built.has(p.unit) || (p.mastered ? MET_MASTERED : MET_COMPLETED).includes(status(p.unit))
			);
			const s = status(u.id);
			// A passed Reto (test-out) shows even when the Prerequisites are not met.
			const shown: UnitStatus = s === 'not-started' ? 'available' : s;
			return [u.id, !unlocked && !TESTED_OUT.includes(s) ? 'locked' : shown];
		})
	);
}

/** Lessons play only once the Unit is open: Prerequisites met, unlocked by the Parent, or tested out. */
export const lessonsPlayable = (status: UnitStatus) => status !== 'locked' && status !== 'coming-soon';

export type TopicSummary = { total: number; built: number; completed: number; mastered: number };

export function topicSummary(topic: string, statuses: Record<string, UnitStatus>): TopicSummary {
	const units = unitsOf(topic).map((u) => statuses[u.id]);
	return {
		total: units.length,
		built: units.filter((s) => s !== 'coming-soon').length,
		completed: units.filter((s) => s === 'completed' || s === 'mastered' || s === 'needs-review').length,
		mastered: units.filter((s) => s === 'mastered').length
	};
}
