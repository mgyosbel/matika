import { describe, expect, it } from 'vitest';
import { TOPICS, UNITS, lessonSlug, prerequisites, topicOf, unitsOf } from './catalogue';

describe('catalogue', () => {
	it('mirrors docs/curriculum.md for the v1 Topics', () => {
		expect(unitsOf('numeros').map((u) => u.id)).toEqual(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9']);
		expect(unitsOf('suma-y-resta').map((u) => u.id)).toEqual(['s1', 's2', 's3', 's4', 's5', 's6', 's7a', 's7b', 's8', 's9', 's10']);
		expect(UNITS.find((u) => u.id === 's6')?.name).toBe('Restas llevando');
	});

	it('has unique Unit ids and only known Topics and Prerequisites', () => {
		const ids = new Set(UNITS.map((u) => u.id));
		expect(ids.size).toBe(UNITS.length);
		const topics = new Set(TOPICS.map((t) => t.slug));
		for (const u of UNITS) {
			expect(topics.has(u.topic)).toBe(true);
			for (const p of u.prerequisites) expect(ids.has(p.unit), `${u.id} ← ${p.unit}`).toBe(true);
		}
	});

	it('looks up Prerequisites, marking those that must be Mastered', () => {
		expect(prerequisites('s7a')).toEqual([
			{ unit: 's6', mastered: true },
			{ unit: 'n4', mastered: false }
		]);
		expect(prerequisites('n1')).toEqual([]);
		expect(prerequisites('nope')).toEqual([]);
	});

	it('finds the Topic of a Unit', () => {
		expect(topicOf('s6')?.slug).toBe('suma-y-resta');
		expect(topicOf('g1')?.name).toBe('Geometría');
	});

	it('derives a Lesson URL slug from its id', () => {
		expect(lessonSlug('s6', 's6-l1')).toBe('l1');
		expect(lessonSlug('s7a', 's7a-l3')).toBe('l3');
	});
});
