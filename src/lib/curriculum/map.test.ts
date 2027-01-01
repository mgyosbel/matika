import { describe, expect, it } from 'vitest';
import { learnerOf } from '$lib/progress/learner';
import { memoryStore } from '$lib/progress/memory-store';
import { BUILT } from '$lib/content/built';
import { lessonPath, nextRetoLabel, skillTree, checkInPath, unitPath } from './map';
import { lessonsPlayable } from './status';

const DAY = 24 * 60 * 60 * 1000;

async function completeUnits(store: ReturnType<typeof memoryStore>, ids: string[]) {
	for (const id of ids) for (const l of BUILT[id].unit(0).lessons) await store.completeLesson({ learnerId: 'a', unitId: id, lessonId: l.id, at: 1000 });
}

describe('skillTree', () => {
	it('shows S6 as started from a fresh Bookmark, and S7a locked behind it', async () => {
		const store = memoryStore();
		await store.saveBookmark({ learnerId: 'a', unitId: 's6', lessonId: 's6-l1', step: 2, seed: 1, savedAt: 1000 });
		const map = await skillTree(store, 'a', 2000);
		expect(map.statuses.s6).toBe('in-progress');
		expect(map.statuses.s7a).toBe('locked');
		expect(map.next).toEqual({ kind: 'lesson', unitId: 's6', lessonId: 's6-l1' });
	});

	it('opens S7a when the Parent unlocks it by hand, for that Learner only', async () => {
		const store = memoryStore();
		await store.addLearner(learnerOf({ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, unlocked: ['s7a'] }));
		await store.addLearner(learnerOf({ id: 'b', name: 'Pablo', avatar: '🐼', createdAt: 1 }));
		expect((await skillTree(store, 'a', 0)).statuses.s7a).toBe('available');
		expect((await skillTree(store, 'b', 0)).statuses.s7a).toBe('locked');
	});

	it('sends a fresh Learner to N1, the first Unit of the tree', async () => {
		expect((await skillTree(memoryStore(), 'a', 0)).next).toEqual({ kind: 'lesson', unitId: 'n1', lessonId: 'n1-l1' });
	});

	it('never sends Seguir to a locked Unit', async () => {
		const store = memoryStore();
		await completeUnits(store, ['n1', 's1', 's6']);
		const map = await skillTree(store, 'a', 2000);
		if (map.next) expect(map.next.kind === 'check-in' || lessonsPlayable(map.statuses[map.next.unitId])).toBe(true);
	});

	it('returns nothing to play, with the next Reto time, when only locked Lessons are left', async () => {
		const store = memoryStore();
		await completeUnits(store, [
			'n1',
			'n2',
			'n3',
			's1',
			's2',
			's6',
			'g1',
			'g2',
			'g3',
			'g4',
			'g5',
			'g7',
			'g8',
			'g9',
			'g10',
			'p1',
			'p4',
			'e1',
			'e2',
			'e3',
			'e4',
			'e6',
			'm1',
			'm2',
			'm3',
			'm5',
			'm8'
		]);
		const map = await skillTree(store, 'a', 2000);
		expect(map.next).toBeNull();
		expect(map.nextCheckInAt).toBe(1000 + DAY);
	});

	it('still sends Seguir to S7a when the Parent unlocked it by hand', async () => {
		const store = memoryStore();
		await store.addLearner(learnerOf({ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, unlocked: ['s7a'] }));
		await completeUnits(store, ['n1', 'n2', 'n3', 's1', 's2', 's6', 'g2']);
		const map = await skillTree(store, 'a', 2000);
		expect(map.next).toEqual({ kind: 'lesson', unitId: 's7a', lessonId: 's7a-l1' });
	});

	it('locks S1 until N1 is Completed', async () => {
		const store = memoryStore();
		expect((await skillTree(store, 'a', 0)).statuses.s1).toBe('locked');
		await completeUnits(store, ['n1']);
		expect((await skillTree(store, 'a', 2000)).statuses.s1).toBe('available');
	});

	it('locks S2 until S1 is Completed', async () => {
		const store = memoryStore();
		await completeUnits(store, ['n1']);
		expect((await skillTree(store, 'a', 2000)).statuses.s2).toBe('locked');
		await completeUnits(store, ['s1']);
		expect((await skillTree(store, 'a', 3000)).statuses.s2).toBe('available');
	});

	it('opens G2 to a new Learner: it has no Prerequisites', async () => {
		expect((await skillTree(memoryStore(), 'a', 0)).statuses.g2).toBe('available');
	});

	it('locks P1 until N1 is Completed', async () => {
		expect((await skillTree(memoryStore(), 'a', 0)).statuses.p1).toBe('locked');
		const store = memoryStore();
		await completeUnits(store, ['n1']);
		expect((await skillTree(store, 'a', 2000)).statuses.p1).toBe('available');
	});

	it('locks E2 until E1 and N3 are Completed', async () => {
		const store = memoryStore();
		await completeUnits(store, ['n1', 'e1']);
		expect((await skillTree(store, 'a', 2000)).statuses.e2).toBe('locked');
		await completeUnits(store, ['n2', 'n3']);
		expect((await skillTree(store, 'a', 2000)).statuses.e2).toBe('available');
	});

	it('keeps S6 playable once started, with S5 not started, and continues at its Bookmark', async () => {
		const store = memoryStore();
		await store.saveBookmark({ learnerId: 'a', unitId: 's6', lessonId: 's6-l1', step: 3, seed: 1, savedAt: 1000 });
		const map = await skillTree(store, 'a', 2000);
		expect(map.statuses.s5).toBe('locked');
		expect(map.statuses.s6).toBe('in-progress');
		expect(lessonsPlayable(map.statuses.s6)).toBe(true);
		expect(map.next).toEqual({ kind: 'lesson', unitId: 's6', lessonId: 's6-l1' });
	});

	it('shows a new Learner S6 locked behind S5', async () => {
		expect((await skillTree(memoryStore(), 'a', 0)).statuses.s6).toBe('locked');
	});
});

describe('nextRetoLabel', () => {
	const now = new Date(2026, 11, 28, 18, 0).getTime();
	it('says today, tomorrow, or in some days', () => {
		expect(nextRetoLabel(now + 60 * 60 * 1000, now)).toBe('¡Buen trabajo! Tu próximo Reto estará listo hoy, un poco más tarde.');
		expect(nextRetoLabel(now + DAY, now)).toBe('¡Buen trabajo! Tu próximo Reto estará listo mañana.');
		expect(nextRetoLabel(now + 3 * DAY, now)).toBe('¡Buen trabajo! Tu próximo Reto estará listo dentro de 3 días.');
	});
});

describe('paths', () => {
	it('nests Lessons and the Reto under their Topic and Unit', () => {
		expect(unitPath('s7a')).toBe('/tema/suma-y-resta/s7a');
		expect(lessonPath('s6', 's6-l1')).toBe('/tema/suma-y-resta/s6/l1');
		expect(checkInPath('s6')).toBe('/tema/suma-y-resta/s6/reto');
	});
});
