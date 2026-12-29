import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = join(fileURLToPath(new URL('../../..', import.meta.url)));
const DIRS = ['src', 'docs', 'scripts'];
const SKIP_DIRS = new Set(['node_modules', '.git', '.svelte-kit', 'build']);

const OURS = '<'.repeat(7) + ' ';
const THEIRS = '>'.repeat(7) + ' ';
const SEPARATOR = '='.repeat(7);

function inScope(path: string): boolean {
	if (!path.includes('/')) return path.endsWith('.md');
	return DIRS.some((dir) => path.startsWith(dir + '/'));
}

function walk(dir: string, out: string[]): void {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (SKIP_DIRS.has(entry.name)) continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) walk(full, out);
		else if (entry.isFile()) out.push(relative(ROOT, full));
	}
}

function listFiles(): string[] {
	try {
		const output = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
		return output.split('\0').filter((path) => path && inScope(path));
	} catch {
		const out: string[] = [];
		walk(ROOT, out);
		return out.filter(inScope);
	}
}

function findMarkers(path: string): string[] {
	let buffer: Buffer;
	try {
		buffer = readFileSync(join(ROOT, path));
	} catch {
		return [];
	}
	if (buffer.includes(0)) return [];
	const found: string[] = [];
	buffer
		.toString('utf8')
		.split(/\r?\n/)
		.forEach((line, i) => {
			if (line.startsWith(OURS) || line.startsWith(THEIRS) || line === SEPARATOR) {
				found.push(`${path}:${i + 1}: ${line}`);
			}
		});
	return found;
}

describe('repository', () => {
	it('has no committed merge conflict markers', () => {
		const files = listFiles();
		expect(files.length).toBeGreaterThan(0);
		const markers = files.flatMap(findMarkers);
		expect(markers, `Conflict markers found:\n${markers.join('\n')}`).toEqual([]);
	});
});
