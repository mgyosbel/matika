import { describe, expect, it } from 'vitest';

const FILES: Record<string, string> = import.meta.glob(
	[
		'/src/**/*.{ts,js,svelte,css,html,json,md,snap}',
		'/docs/**/*.md',
		'/scripts/**/*.{js,mjs,ts}',
		'/*.md'
	],
	{ query: '?raw', import: 'default', eager: true }
);

const OURS = '<'.repeat(7) + ' ';
const THEIRS = '>'.repeat(7) + ' ';
const SEPARATOR = '='.repeat(7);

function findMarkers(path: string, text: string): string[] {
	const found: string[] = [];
	text.split(/\r?\n/).forEach((line, i) => {
		if (line.startsWith(OURS) || line.startsWith(THEIRS) || line === SEPARATOR) {
			found.push(`${path.slice(1)}:${i + 1}: ${line}`);
		}
	});
	return found;
}

describe('repository', () => {
	it('has no committed merge conflict markers', () => {
		const entries = Object.entries(FILES);
		expect(entries.length).toBeGreaterThan(0);
		const markers = entries.flatMap(([path, text]) => findMarkers(path, text));
		expect(markers, `Conflict markers found:\n${markers.join('\n')}`).toEqual([]);
	});
});
