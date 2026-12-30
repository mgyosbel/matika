import { rng } from './random';

export type SexagesimalDomain = 'time' | 'angle';
export type SexagesimalUnit = 'big' | 'small' | 'tiny';
export type SexagesimalOp = 'add' | 'sub';

/** A two-part base-60 measure stored as exact integers (e.g. hours & minutes, or degrees & arcminutes). */
export type SexagesimalMeasure = {
	big: number;
	small: number;
};

export type SexagesimalProblem =
	| {
			type: 'convert';
			domain: SexagesimalDomain;
			fromUnit: SexagesimalUnit;
			toUnit: SexagesimalUnit;
			value: number;
	  }
	| {
			type: 'measure';
			deg: number;
			side: 'right' | 'left';
			options: number[];
	  }
	| {
			type: 'calc';
			domain: SexagesimalDomain;
			op: SexagesimalOp;
			a: SexagesimalMeasure;
			b: SexagesimalMeasure;
			options: number[];
	  };

export type SexagesimalType = SexagesimalProblem['type'];

export const SEXAGESIMAL_MISTAKES = [
	'sexagesimal:used-base-100',
	'sexagesimal:wrong-protractor-scale',
	'sexagesimal:forgot-carry-60',
	'sexagesimal:unknown'
] as const;

export type SexagesimalMistake = (typeof SEXAGESIMAL_MISTAKES)[number];

const UNIT_RANK: Record<SexagesimalUnit, number> = { big: 2, small: 1, tiny: 0 };

const SYMBOLS: Record<SexagesimalDomain, Record<SexagesimalUnit, string>> = {
	time: { big: '\u00a0h', small: '\u00a0min', tiny: '\u00a0s' },
	angle: { big: '°', small: '′', tiny: '″' }
};

const WORDS: Record<SexagesimalDomain, Record<SexagesimalUnit, [string, string]>> = {
	time: { big: ['hora', 'horas'], small: ['minuto', 'minutos'], tiny: ['segundo', 'segundos'] },
	angle: { big: ['grado', 'grados'], small: ['minuto', 'minutos'], tiny: ['segundo', 'segundos'] }
};

export const toSmall = (m: SexagesimalMeasure): number => m.big * 60 + m.small;

export const fromSmall = (total: number): SexagesimalMeasure => ({
	big: Math.floor(total / 60),
	small: total % 60
});

export function unitSymbol(domain: SexagesimalDomain, unit: SexagesimalUnit): string {
	return SYMBOLS[domain][unit];
}

export function unitWord(domain: SexagesimalDomain, unit: SexagesimalUnit, n: number): string {
	const [one, many] = WORDS[domain][unit];
	return n === 1 ? one : many;
}

export function formatMeasure(domain: SexagesimalDomain, m: SexagesimalMeasure): string {
	const parts: string[] = [];
	if (m.big > 0) parts.push(`${m.big}${SYMBOLS[domain].big}`);
	if (m.small > 0 || parts.length === 0) parts.push(`${m.small}${SYMBOLS[domain].small}`);
	return parts.join(' ');
}

export function measureWords(domain: SexagesimalDomain, m: SexagesimalMeasure): string {
	const parts: string[] = [];
	if (m.big > 0) parts.push(`${m.big} ${unitWord(domain, 'big', m.big)}`);
	if (m.small > 0 || parts.length === 0) parts.push(`${m.small} ${unitWord(domain, 'small', m.small)}`);
	return parts.join(' y ');
}

export function rightAnswer(p: SexagesimalProblem): number {
	switch (p.type) {
		case 'convert': {
			const diff = UNIT_RANK[p.fromUnit] - UNIT_RANK[p.toUnit];
			if (diff === 1) return p.value * 60;
			if (diff === -1) return p.value / 60;
			if (diff === 2) return p.value * 3600;
			return p.value / 3600;
		}
		case 'measure':
			return p.deg;
		case 'calc':
			return p.op === 'add' ? toSmall(p.a) + toSmall(p.b) : toSmall(p.a) - toSmall(p.b);
	}
}

export function isCorrectSexagesimal(p: SexagesimalProblem, answer: number): boolean {
	return answer === rightAnswer(p);
}

export function diagnoseSexagesimal(p: SexagesimalProblem, answer: number): SexagesimalMistake {
	if (p.type === 'convert') {
		const diff = UNIT_RANK[p.fromUnit] - UNIT_RANK[p.toUnit];
		if (diff === 1 && answer === p.value * 100) return 'sexagesimal:used-base-100';
		if (diff === -1 && answer === p.value / 100) return 'sexagesimal:used-base-100';
		return 'sexagesimal:unknown';
	}
	if (p.type === 'measure') {
		if (answer === 180 - p.deg) return 'sexagesimal:wrong-protractor-scale';
		return 'sexagesimal:unknown';
	}
	// calc
	const ans = fromSmall(answer);
	if (p.op === 'add') {
		const sumSmall = p.a.small + p.b.small;
		const sumBig = p.a.big + p.b.big;
		// Forgot to carry 1 to big unit when small >= 60
		if (sumSmall >= 60 && ans.big === sumBig && ans.small === sumSmall - 60) {
			return 'sexagesimal:forgot-carry-60';
		}
		// Used base 100: carried 1 after subtracting 100 instead of 60
		if (sumSmall >= 60 && answer === (sumBig + 1) * 60 + (sumSmall - 100)) {
			return 'sexagesimal:used-base-100';
		}
		// Treated the two units as base-100 digits: (a.big+b.big+1)*60 + (sumSmall-100) OR (a.big+b.big)*60 + (sumSmall-20)
		if (sumSmall >= 60 && answer === sumBig * 60 + sumSmall - 20) {
			return 'sexagesimal:used-base-100';
		}
		return 'sexagesimal:unknown';
	}
	// sub (always a.small < b.small and a.big > b.big)
	const expectedSmall = p.a.small + 60 - p.b.small;
	// Forgot to reduce big unit by 1 when regrouping
	if (ans.big === p.a.big - p.b.big && ans.small === expectedSmall) {
		return 'sexagesimal:forgot-carry-60';
	}
	// Used base 100: borrowed 100 instead of 60 (reduced big by 1, added 100 to small)
	const borrowed100Small = p.a.small + 100 - p.b.small;
	if (answer === (p.a.big - 1 - p.b.big) * 60 + borrowed100Small) {
		return 'sexagesimal:used-base-100';
	}
	return 'sexagesimal:unknown';
}

function shuffle<T>(arr: T[], r: () => number): T[] {
	const out = [...arr];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

function pick<T>(arr: readonly T[], r: () => number): T {
	return arr[Math.floor(r() * arr.length)];
}

const ANGLE_CHOICES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 100, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160] as const;

export type GenerateOpts = {
	type: SexagesimalType;
	domain?: SexagesimalDomain;
	direction?: 'down' | 'up';
	op?: SexagesimalOp;
};

export function generateSexagesimal(seed: number, opts: GenerateOpts): SexagesimalProblem {
	const r = rng(seed);
	const domain: SexagesimalDomain = opts.domain ?? (r() < 0.5 ? 'time' : 'angle');

	if (opts.type === 'convert') {
		const direction = opts.direction ?? (r() < 0.5 ? 'down' : 'up');
		const useTiny = r() < 0.4;
		const fromUnit: SexagesimalUnit = direction === 'down' ? (useTiny ? 'small' : 'big') : useTiny ? 'tiny' : 'small';
		const toUnit: SexagesimalUnit = direction === 'down' ? (useTiny ? 'tiny' : 'small') : useTiny ? 'small' : 'big';
		const mult = 1 + Math.floor(r() * 8); // 1..8 (keeps answers <= 480)
		const value = direction === 'down' ? mult : mult * 60;
		return { type: 'convert', domain, fromUnit, toUnit, value };
	}

	if (opts.type === 'measure') {
		const deg = pick(ANGLE_CHOICES, r);
		const side: 'right' | 'left' = r() < 0.5 ? 'right' : 'left';
		const wrongScale = 180 - deg;
		const set = new Set<number>([deg, wrongScale]);
		const candidates = [deg + 10, deg - 10, wrongScale + 10, wrongScale - 10, deg + 5, deg - 5].filter((v) => v >= 5 && v <= 175 && v !== 90);
		for (const c of candidates) {
			if (set.size >= 4) break;
			set.add(c);
		}
		return { type: 'measure', deg, side, options: shuffle([...set], r) };
	}

	// calc
	const op: SexagesimalOp = opts.op ?? (r() < 0.5 ? 'add' : 'sub');
	if (op === 'add') {
		const aBig = 1 + Math.floor(r() * 3); // 1..3
		const bBig = Math.floor(r() * 2); // 0..1
		const aSmall = 25 + Math.floor(r() * 7) * 5; // 25..55
		const minBSmall = Math.max(15, 65 - aSmall);
		const maxBSmall = 55;
		const bSteps = Math.max(1, Math.floor((maxBSmall - minBSmall) / 5) + 1);
		const bSmall = minBSmall + Math.floor(r() * bSteps) * 5;
		const a = { big: aBig, small: aSmall };
		const b = { big: bBig, small: bSmall };
		const right = toSmall(a) + toSmall(b);
		const forgotCarry = (aBig + bBig) * 60 + (aSmall + bSmall - 60);
		const usedBase100 = (aBig + bBig) * 60 + (aSmall + bSmall - 20);
		const set = new Set<number>([right, forgotCarry, usedBase100]);
		for (const delta of [10, -10, 15, -15, 60]) {
			if (set.size >= 4) break;
			if (right + delta > 0) set.add(right + delta);
		}
		return { type: 'calc', domain, op, a, b, options: shuffle([...set], r) };
	}

	// sub with regrouping across 60: a.big > b.big, a.small < b.small
	const bBig = Math.floor(r() * 2); // 0..1
	const aBig = bBig + 1 + Math.floor(r() * 2); // bBig+1 .. bBig+2
	const aSmall = 10 + Math.floor(r() * 5) * 5; // 10..30
	const minBSmall = aSmall + 10;
	const bSmall = minBSmall + Math.floor(r() * Math.max(1, Math.floor((55 - minBSmall) / 5) + 1)) * 5;
	const a = { big: aBig, small: aSmall };
	const b = { big: bBig, small: bSmall };
	const right = toSmall(a) - toSmall(b);
	const forgotCarry = (aBig - bBig) * 60 + (aSmall + 60 - bSmall);
	const usedBase100 = (aBig - 1 - bBig) * 60 + (aSmall + 100 - bSmall);
	const set = new Set<number>([right, forgotCarry, usedBase100]);
	for (const delta of [10, -10, 15, -15, 60]) {
		if (set.size >= 4) break;
		if (right + delta > 0) set.add(right + delta);
	}
	return { type: 'calc', domain, op, a, b, options: shuffle([...set], r) };
}
