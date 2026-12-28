import { describe, expect, it } from 'vitest';
import { learnerOf, toggleUnlock } from './learner';

describe('learnerOf', () => {
	it('fills in default settings for older Learners', () => {
		expect(learnerOf({ id: 'a', name: 'L', avatar: '🦊', createdAt: 1 })).toEqual({
			id: 'a',
			name: 'L',
			avatar: '🦊',
			createdAt: 1,
			passMark: 0.8,
			narration: true,
			sounds: true,
			unlocked: []
		});
	});
	it('keeps saved settings and clamps the Pass mark', () => {
		const l = learnerOf({ id: 'a', name: 'L', avatar: '🦊', createdAt: 1, passMark: 2, narration: false, sounds: false, unlocked: ['s7a'] });
		expect(l).toMatchObject({ passMark: 1, narration: false, sounds: false, unlocked: ['s7a'] });
	});
});

describe('toggleUnlock', () => {
	it('adds and removes a manual unlock', () => {
		expect(toggleUnlock([], 's7a')).toEqual(['s7a']);
		expect(toggleUnlock(['s6', 's7a'], 's7a')).toEqual(['s6']);
	});
});
