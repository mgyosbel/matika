import { passMarkOf } from './mastery';
import type { Learner } from './progress';

/** A stored Learner with every setting filled in; older records get the defaults. */
export function learnerOf(l: Pick<Learner, 'id' | 'name' | 'avatar' | 'createdAt'> & Partial<Learner>): Learner {
	return {
		id: l.id,
		name: l.name,
		avatar: l.avatar,
		createdAt: l.createdAt,
		passMark: passMarkOf(l.passMark),
		narration: l.narration ?? true,
		sounds: l.sounds ?? true,
		unlocked: Array.isArray(l.unlocked) ? l.unlocked : []
	};
}

export const toggleUnlock = (unlocked: string[], unitId: string) => (unlocked.includes(unitId) ? unlocked.filter((u) => u !== unitId) : [...unlocked, unitId]);
