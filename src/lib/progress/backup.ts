import { isDiagnosedMistake } from '$lib/activities/registry';
import { isAnswer } from '$lib/engine/types';
import { DEFAULT_PASS_MARK, isValidPassMark, type CheckIn, type Sticker } from './mastery';
import { stickerKey, stickersFrom } from './store';
import type { Attempt, Bookmark, Learner, LessonCompletion } from './progress';

export const BACKUP_VERSION = 5;

/** Everything stored on the device; the payload of a Backup file. */
export type ProgressData = {
	learners: Learner[];
	attempts: Attempt[];
	completions: LessonCompletion[];
	bookmarks: Bookmark[];
	checkIns: CheckIn[];
	stickers: Sticker[];
};

export type BackupError = 'not-json' | 'not-matika' | 'unsupported-version' | 'invalid';

export function toBackup(data: ProgressData, now: number): string {
	return JSON.stringify({ app: 'matika', version: BACKUP_VERSION, exportedAt: now, ...data }, null, 1);
}

type Kind = 'string' | 'number' | 'boolean' | 'strings' | 'mistake' | 'answer';
/** One Kind per field; mapped from the record type so a new field can't be forgotten here. */
type ShapeOf<T> = { [K in keyof T]-?: Kind };
type Shape = Record<string, Kind>;

const SHAPES: { [K in keyof ProgressData]: ShapeOf<ProgressData[K][number]> } = {
	learners: {
		id: 'string',
		name: 'string',
		avatar: 'string',
		createdAt: 'number',
		passMark: 'number',
		narration: 'boolean',
		sounds: 'boolean',
		unlocked: 'strings'
	},
	attempts: {
		learnerId: 'string',
		unitId: 'string',
		lessonId: 'string',
		step: 'number',
		answer: 'answer',
		correct: 'boolean',
		mistake: 'mistake',
		at: 'number'
	},
	completions: { learnerId: 'string', unitId: 'string', lessonId: 'string', at: 'number' },
	bookmarks: { learnerId: 'string', unitId: 'string', lessonId: 'string', step: 'number', seed: 'number', savedAt: 'number' },
	checkIns: { learnerId: 'string', unitId: 'string', at: 'number', correct: 'number', total: 'number', passed: 'boolean' },
	stickers: { learnerId: 'string', unitId: 'string', at: 'number' }
};

/** Brings an older Backup up to the current format; each step upgrades one version. */
const MIGRATIONS: Record<number, (r: Record<string, unknown>) => Record<string, unknown>> = {
	// v1 → v2: Learners get the default Pass mark; Check-ins start empty.
	1: (r) => ({
		...r,
		version: 2,
		learners: Array.isArray(r.learners) ? r.learners.map((l) => (typeof l === 'object' && l !== null ? { passMark: DEFAULT_PASS_MARK, ...l } : l)) : r.learners,
		checkIns: []
	}),
	// v2 → v3: Stickers are saved; earlier passes earn theirs.
	2: (r) => ({
		...r,
		version: 3,
		stickers: Array.isArray(r.checkIns) ? stickersFrom(r.checkIns.filter((c) => pick(c, SHAPES.checkIns)) as CheckIn[]) : r.stickers
	}),
	// v3 → v4: Learners get narration and sounds on, and no Units unlocked by hand.
	3: (r) => ({
		...r,
		version: 4,
		learners: Array.isArray(r.learners)
			? r.learners.map((l) => (typeof l === 'object' && l !== null ? { narration: true, sounds: true, unlocked: [], ...l } : l))
			: r.learners
	}),
	// v4 → v5: answers may be any JSON value; the whole numbers of older copies stay valid as they are.
	4: (r) => ({ ...r, version: 5 })
};

const isKind = (v: unknown, kind: Kind) =>
	kind === 'strings'
		? Array.isArray(v) && v.every((x) => typeof x === 'string')
		: kind === 'mistake'
			? v === null || isDiagnosedMistake(v)
			: kind === 'answer'
				? v !== undefined && isAnswer(v)
				: typeof v === kind;

function pick(value: unknown, shape: Shape): Record<string, unknown> | null {
	if (typeof value !== 'object' || value === null) return null;
	const v = value as Record<string, unknown>;
	const out: Record<string, unknown> = {};
	for (const [key, type] of Object.entries(shape)) {
		if (!isKind(v[key], type)) return null;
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
	let r = raw as Record<string, unknown> | null;
	if (typeof r !== 'object' || r === null || r.app !== 'matika') return { ok: false, error: 'not-matika' };
	while (typeof r.version === 'number' && MIGRATIONS[r.version]) r = MIGRATIONS[r.version](r);
	if (r.version !== BACKUP_VERSION) return { ok: false, error: 'unsupported-version' };

	const data = {} as Record<keyof ProgressData, unknown[]>;
	for (const key of Object.keys(SHAPES) as (keyof ProgressData)[]) {
		const list = r[key];
		if (!Array.isArray(list)) return { ok: false, error: 'invalid' };
		const records = list.map((x) => pick(x, SHAPES[key] as Shape));
		if (records.some((x) => x === null)) return { ok: false, error: 'invalid' };
		data[key] = records;
	}
	const result = data as unknown as ProgressData;
	const ids = new Set(result.learners.map((l) => l.id));
	const orphan = [...result.attempts, ...result.completions, ...result.bookmarks, ...result.checkIns, ...result.stickers].some((x) => !ids.has(x.learnerId));
	const badPassMark = result.learners.some((l) => !isValidPassMark(l.passMark));
	const duplicateSticker = new Set(result.stickers.map(stickerKey)).size !== result.stickers.length;
	if (orphan || badPassMark || duplicateSticker || ids.size !== result.learners.length) return { ok: false, error: 'invalid' };
	return { ok: true, data: result };
}
