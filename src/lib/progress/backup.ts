import type { Attempt, Bookmark, Learner, LessonCompletion } from './progress';

export const BACKUP_VERSION = 1;

/** Everything stored on the device; the payload of a Backup file. */
export type ProgressData = {
	learners: Learner[];
	attempts: Attempt[];
	completions: LessonCompletion[];
	bookmarks: Bookmark[];
};

export type BackupError = 'not-json' | 'not-matika' | 'unsupported-version' | 'invalid';

export function toBackup(data: ProgressData, now: number): string {
	return JSON.stringify({ app: 'matika', version: BACKUP_VERSION, exportedAt: now, ...data }, null, 1);
}

type Shape = Record<string, 'string' | 'number' | 'boolean' | 'string|null'>;

const SHAPES: Record<keyof ProgressData, Shape> = {
	learners: { id: 'string', name: 'string', avatar: 'string', createdAt: 'number' },
	attempts: {
		learnerId: 'string',
		unitId: 'string',
		lessonId: 'string',
		step: 'number',
		answer: 'number',
		correct: 'boolean',
		mistake: 'string|null',
		at: 'number'
	},
	completions: { learnerId: 'string', unitId: 'string', lessonId: 'string', at: 'number' },
	bookmarks: { learnerId: 'string', unitId: 'string', lessonId: 'string', step: 'number', seed: 'number', savedAt: 'number' }
};

function pick(value: unknown, shape: Shape): Record<string, unknown> | null {
	if (typeof value !== 'object' || value === null) return null;
	const v = value as Record<string, unknown>;
	const out: Record<string, unknown> = {};
	for (const [key, type] of Object.entries(shape)) {
		const ok = type === 'string|null' ? v[key] === null || typeof v[key] === 'string' : typeof v[key] === type;
		if (!ok) return null;
		out[key] = v[key];
	}
	return out;
}

export function parseBackup(text: string): { ok: true; data: ProgressData } | { ok: false; error: BackupError } {
	let raw: unknown;
	try {
		raw = JSON.parse(text);
	} catch {
		return { ok: false, error: 'not-json' };
	}
	const r = raw as Record<string, unknown> | null;
	if (typeof r !== 'object' || r === null || r.app !== 'matika') return { ok: false, error: 'not-matika' };
	if (r.version !== BACKUP_VERSION) return { ok: false, error: 'unsupported-version' };

	const data = {} as Record<keyof ProgressData, unknown[]>;
	for (const key of Object.keys(SHAPES) as (keyof ProgressData)[]) {
		const list = r[key];
		if (!Array.isArray(list)) return { ok: false, error: 'invalid' };
		const records = list.map((x) => pick(x, SHAPES[key]));
		if (records.some((x) => x === null)) return { ok: false, error: 'invalid' };
		data[key] = records;
	}
	const result = data as unknown as ProgressData;
	const ids = new Set(result.learners.map((l) => l.id));
	const orphan = [...result.attempts, ...result.completions, ...result.bookmarks].some((x) => !ids.has(x.learnerId));
	if (orphan || ids.size !== result.learners.length) return { ok: false, error: 'invalid' };
	return { ok: true, data: result };
}
