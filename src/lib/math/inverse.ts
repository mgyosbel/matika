import { between, rng } from './random';

export type Family = 'addsub' | 'muldiv';
export type InverseOp = '+' | '-' | '×' | ':';

export type Fact = { left: number; op: InverseOp; right: number; result: number };

export const INVERSE_MISTAKES = ['inverse:wrong-operation', 'inverse:swapped-operands', 'inverse:off-by-one', 'inverse:unknown'] as const;

export type InverseMistake = (typeof INVERSE_MISTAKES)[number];

/** One multiple-choice option: `mistake` is null only for the single correct option. */
export type InverseOption = { label: string; mistake: InverseMistake | null };

export type MissingForm = 'add-left' | 'add-right' | 'sub-left' | 'sub-right' | 'mul-left' | 'mul-right' | 'div-left' | 'div-right';

/**
 * A P3 problem. All problems keep `a !== b` so every fact family has four distinct facts.
 * For `addsub`, `total = a + b`. For `muldiv`, `total = a * b`.
 */
export type InverseProblem =
	| {
			type: 'family-pick';
			family: Family;
			a: number;
			b: number;
			given: 'direct' | 'inverse';
			options: InverseOption[];
	  }
	| {
			type: 'family-fact';
			family: Family;
			a: number;
			b: number;
			op: InverseOp;
	  }
	| {
			type: 'check-choose';
			family: Family;
			a: number;
			b: number;
			options: InverseOption[];
	  }
	| {
			type: 'check-verify';
			family: Family;
			a: number;
			b: number;
			claimed: number;
	  }
	| {
			type: 'missing';
			family: Family;
			form: MissingForm;
			a: number;
			b: number;
	  };

/** Spain's sign notation (ADR 0001): real minus `−` (U+2212), `×`, and colon `:` for division. */
export const inverseOpSign = (op: InverseOp): string => (op === '-' ? '−' : op);

/** Whole / product of a fact family. */
export const familyTotal = (family: Family, a: number, b: number): number => (family === 'addsub' ? a + b : a * b);

/** Formats one fact as an equation string with real minus and colon notation. */
export const factText = (f: Fact): string => `${f.left} ${inverseOpSign(f.op)} ${f.right} = ${f.result}`;

/** All four facts of a family (direct first, then inverse). */
export function familyFacts(family: Family, a: number, b: number): Fact[] {
	const total = familyTotal(family, a, b);
	if (family === 'addsub') {
		return [
			{ left: a, op: '+', right: b, result: total },
			{ left: b, op: '+', right: a, result: total },
			{ left: total, op: '-', right: b, result: a },
			{ left: total, op: '-', right: a, result: b }
		];
	}
	return [
		{ left: a, op: '×', right: b, result: total },
		{ left: b, op: '×', right: a, result: total },
		{ left: total, op: ':', right: a, result: b },
		{ left: total, op: ':', right: b, result: a }
	];
}

/** The equation shown as starting clue in `family-pick`. */
export function givenFact(p: Extract<InverseProblem, { type: 'family-pick' }>): Fact {
	const facts = familyFacts(p.family, p.a, p.b);
	return p.given === 'direct' ? facts[0] : facts[2];
}

/** The target fact for a `family-fact` problem. */
export function targetFact(p: Extract<InverseProblem, { type: 'family-fact' }>): Fact {
	const total = familyTotal(p.family, p.a, p.b);
	if (p.op === '+' || p.op === '×') return { left: p.a, op: p.op, right: p.b, result: total };
	return { left: total, op: p.op, right: p.a, result: p.b };
}

/** The original subtraction/division shown in `check-choose` (e.g. `63 − 25 = 38` or `24 : 4 = 6`). */
export function checkedFact(p: { family: Family; a: number; b: number }): Fact {
	const total = familyTotal(p.family, p.a, p.b);
	return { left: total, op: p.family === 'addsub' ? '-' : ':', right: p.a, result: p.b };
}

/** The inverse check equation for `total − a = b` (`b + a = total`) or `total : a = b` (`b × a = total`, cociente × divisor = dividendo). */
export function checkFact(p: { family: Family; a: number; b: number }): Fact {
	const total = familyTotal(p.family, p.a, p.b);
	return { left: p.b, op: p.family === 'addsub' ? '+' : '×', right: p.a, result: total };
}

/** The claimed (possibly wrong) subtraction or division equation in `check-verify`. */
export function claimedFact(p: Extract<InverseProblem, { type: 'check-verify' }>): Fact {
	const total = familyTotal(p.family, p.a, p.b);
	return { left: total, op: p.family === 'addsub' ? '-' : ':', right: p.a, result: p.claimed };
}

/** Display parts of a `missing` equation. */
export function missingParts(p: Extract<InverseProblem, { type: 'missing' }>): {
	left: number | null;
	op: InverseOp;
	right: number | null;
	result: number;
} {
	const total = familyTotal(p.family, p.a, p.b);
	switch (p.form) {
		case 'add-left':
			return { left: null, op: '+', right: p.b, result: total };
		case 'add-right':
			return { left: p.a, op: '+', right: null, result: total };
		case 'sub-left':
			return { left: null, op: '-', right: p.b, result: p.a };
		case 'sub-right':
			return { left: total, op: '-', right: null, result: p.a };
		case 'mul-left':
			return { left: null, op: '×', right: p.b, result: total };
		case 'mul-right':
			return { left: p.a, op: '×', right: null, result: total };
		case 'div-left':
			return { left: null, op: ':', right: p.b, result: p.a };
		case 'div-right':
			return { left: total, op: ':', right: null, result: p.a };
	}
}

export function missingEquationText(p: Extract<InverseProblem, { type: 'missing' }>, hole = '?'): string {
	const { left, op, right, result } = missingParts(p);
	return `${left ?? hole} ${inverseOpSign(op)} ${right ?? hole} = ${result}`;
}

/** The exact numeric answer (choice index for choice problems, 1/0 for verify, missing value for number entry). */
export function answerOf(p: InverseProblem): number {
	switch (p.type) {
		case 'family-pick':
		case 'check-choose': {
			const idx = p.options.findIndex((o) => o.mistake === null);
			if (idx < 0) throw new Error('Inverse choice problem has no correct option');
			return idx;
		}
		case 'check-verify':
			return p.claimed === p.b ? 1 : 0;
		case 'family-fact':
			return targetFact(p).result;
		case 'missing': {
			const parts = missingParts(p);
			return parts.left === null ? (p.form === 'sub-left' || p.form === 'div-left' ? familyTotal(p.family, p.a, p.b) : p.a) : p.b;
		}
	}
}

export function diagnoseInverse(p: InverseProblem, answer: number): InverseMistake {
	const correct = answerOf(p);
	if (answer === correct) return 'inverse:unknown';
	if (p.type === 'family-pick' || p.type === 'check-choose') {
		return p.options[answer]?.mistake ?? 'inverse:unknown';
	}
	if (p.type === 'check-verify') {
		return 'inverse:unknown';
	}
	if (p.type === 'family-fact') {
		const total = familyTotal(p.family, p.a, p.b);
		if (p.op === '-' && answer === total + p.a) return 'inverse:wrong-operation';
		if (p.op === '+' && answer === Math.abs(p.a - p.b)) return 'inverse:wrong-operation';
		if (p.op === ':' && answer === total * p.a) return 'inverse:wrong-operation';
		if (p.op === '×' && ((p.a > 1 && p.b % p.a === 0 && answer === p.b / p.a) || (p.b > 1 && p.a % p.b === 0 && answer === p.a / p.b)))
			return 'inverse:wrong-operation';
	}
	if (p.type === 'missing') {
		const total = familyTotal(p.family, p.a, p.b);
		switch (p.form) {
			case 'add-left':
				if (answer === total + p.b) return 'inverse:wrong-operation';
				break;
			case 'add-right':
				if (answer === total + p.a) return 'inverse:wrong-operation';
				break;
			case 'sub-left':
				if (answer === Math.abs(p.a - p.b)) return 'inverse:wrong-operation';
				break;
			case 'sub-right':
				if (answer === total + p.a) return 'inverse:wrong-operation';
				// Also catch adding result and swapped partner if someone adds total + b.
				if (answer === total + p.b) return 'inverse:wrong-operation';
				break;
			case 'mul-left':
				if (answer === total * p.b) return 'inverse:wrong-operation';
				break;
			case 'mul-right':
				if (answer === total * p.a) return 'inverse:wrong-operation';
				break;
			case 'div-left':
				if ((p.b > 1 && p.a % p.b === 0 && answer === p.a / p.b) || (p.a > 1 && p.b % p.a === 0 && answer === p.b / p.a)) return 'inverse:wrong-operation';
				break;
			case 'div-right':
				if (answer === total * p.a || answer === total * p.b) return 'inverse:wrong-operation';
				break;
		}
	}
	if (Math.abs(answer - correct) === 1) return 'inverse:off-by-one';
	return 'inverse:unknown';
}

function shuffle<T>(r: () => number, xs: T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/** Picks distinct `(a, b)` for a family, keeping `a !== b` and 2-digit S6 sums when requested. */
function pairFor(r: () => number, family: Family, twoDigit: boolean): { a: number; b: number } {
	if (family === 'muldiv') {
		const a = between(r, 2, 9);
		let b = between(r, 2, 9);
		while (b === a) b = between(r, 2, 9);
		return { a, b };
	}
	if (!twoDigit) {
		const a = between(r, 3, 12);
		let b = between(r, 2, Math.min(9, 19 - a));
		while (b === a) b = b === 2 ? 3 : b - 1;
		return { a, b };
	}
	// 2-digit S6-style sums with regrouping (a + b ≤ 99, both ≥ 12, distinct).
	const a = between(r, 15, 58);
	let b = between(r, 12, Math.min(49, 98 - a));
	if ((a % 10) + (b % 10) < 10) {
		const bumped = b + (10 - ((a % 10) + (b % 10))) + between(r, 0, 3);
		if (a + bumped <= 99 && bumped !== a) b = bumped;
	}
	while (b === a) b = b + 1 <= 99 - a ? b + 1 : b - 1;
	return { a, b };
}

export function generateFamilyPick(
	seed: number,
	family: Family,
	given: 'direct' | 'inverse',
	twoDigit = false
): Extract<InverseProblem, { type: 'family-pick' }> {
	const r = rng(seed);
	const { a, b } = pairFor(r, family, twoDigit);
	const total = familyTotal(family, a, b);
	const options: InverseOption[] = [];

	if (family === 'addsub') {
		if (given === 'direct') {
			// Given a + b = total, pick the subtraction from its family.
			options.push({ label: `${total} − ${b} = ${a}`, mistake: null });
			options.push({ label: `${total} + ${b} = ${total + b}`, mistake: 'inverse:wrong-operation' });
			options.push({ label: `${b} − ${total} = ${a}`, mistake: 'inverse:swapped-operands' });
			options.push({ label: `${total} − ${b} = ${a + 1}`, mistake: 'inverse:off-by-one' });
		} else {
			// Given total − b = a, pick the addition from its family.
			options.push({ label: `${a} + ${b} = ${total}`, mistake: null });
			options.push({ label: `${total} − ${a} = ${b + 1}`, mistake: 'inverse:wrong-operation' });
			options.push({ label: `${a} + ${total} = ${a + total}`, mistake: 'inverse:wrong-operation' });
			options.push({ label: `${a} + ${b} = ${total + 1}`, mistake: 'inverse:off-by-one' });
		}
	} else {
		if (given === 'direct') {
			// Given a × b = total, pick the exact division from its family.
			options.push({ label: `${total} : ${a} = ${b}`, mistake: null });
			options.push({ label: `${total} × ${a} = ${total * a}`, mistake: 'inverse:wrong-operation' });
			options.push({ label: `${a} : ${total} = ${b}`, mistake: 'inverse:swapped-operands' });
			options.push({ label: `${total} : ${a} = ${b + 1}`, mistake: 'inverse:off-by-one' });
		} else {
			// Given total : a = b, pick the multiplication from its family.
			options.push({ label: `${b} × ${a} = ${total}`, mistake: null });
			options.push({ label: `${total} : ${b} = ${a + 1}`, mistake: 'inverse:wrong-operation' });
			options.push({ label: `${total} × ${a} = ${total * a}`, mistake: 'inverse:wrong-operation' });
			options.push({ label: `${b} × ${a} = ${total + 1}`, mistake: 'inverse:off-by-one' });
		}
	}

	return { type: 'family-pick', family, a, b, given, options: shuffle(r, options) };
}

export function generateFamilyFact(seed: number, family: Family, op: InverseOp, twoDigit = false): Extract<InverseProblem, { type: 'family-fact' }> {
	const r = rng(seed);
	const { a, b } = pairFor(r, family, twoDigit);
	return { type: 'family-fact', family, a, b, op };
}

export function generateCheckChoose(seed: number, family: Family, twoDigit = false): Extract<InverseProblem, { type: 'check-choose' }> {
	const r = rng(seed);
	const { a, b } = pairFor(r, family, twoDigit);
	const total = familyTotal(family, a, b);
	const options: InverseOption[] =
		family === 'addsub'
			? [
					{ label: `${b} + ${a} = ${total}`, mistake: null },
					{ label: `${total} + ${a} = ${total + a}`, mistake: 'inverse:wrong-operation' },
					{ label: `${a} − ${total} = ${b}`, mistake: 'inverse:swapped-operands' },
					{ label: `${b + 1} + ${a} = ${total + 1}`, mistake: 'inverse:off-by-one' }
				]
			: [
					// Cociente × divisor = dividendo (GLOSSARY order).
					{ label: `${b} × ${a} = ${total}`, mistake: null },
					{ label: `${total} × ${a} = ${total * a}`, mistake: 'inverse:wrong-operation' },
					{ label: `${a} : ${total} = ${b}`, mistake: 'inverse:swapped-operands' },
					{ label: `${b + 1} × ${a} = ${total + a}`, mistake: 'inverse:off-by-one' }
				];
	return { type: 'check-choose', family, a, b, options: shuffle(r, options) };
}

export function generateCheckVerify(seed: number, family: Family, truth: boolean, twoDigit = false): Extract<InverseProblem, { type: 'check-verify' }> {
	const r = rng(seed);
	const { a, b } = pairFor(r, family, twoDigit);
	const total = familyTotal(family, a, b);
	let claimed = b;
	if (!truth) {
		const delta = family === 'addsub' ? (r() < 0.5 ? 1 : 2) : 1;
		const sign = r() < 0.5 ? 1 : -1;
		const candidate = b + delta * sign;
		claimed = candidate >= 1 && candidate < total ? candidate : b + delta < total ? b + delta : b - delta;
	}
	return { type: 'check-verify', family, a, b, claimed };
}

export function generateMissing(seed: number, form: MissingForm, twoDigit = false): Extract<InverseProblem, { type: 'missing' }> {
	const r = rng(seed);
	const family: Family = form.startsWith('add') || form.startsWith('sub') ? 'addsub' : 'muldiv';
	const { a, b } = pairFor(r, family, family === 'addsub' && twoDigit);
	return { type: 'missing', family, form, a, b };
}

const TERM = String.raw`\d+`;
const EXPR = String.raw`${TERM}(?:\s*[+−×:]\s*${TERM})+`;
const CHAIN = new RegExp(String.raw`(${EXPR})\s*=\s*(${TERM})`, 'g');

function evalBinary(expr: string): number | null {
	const m = expr.replace(/\s+/g, '').match(/^(\d+)([+−×:])(\d+)$/);
	if (!m) return null;
	const l = Number(m[1]);
	const op = m[2];
	const r = Number(m[3]);
	switch (op) {
		case '+':
			return l + r;
		case '−':
			return l - r;
		case '×':
			return l * r;
		case ':':
			return r !== 0 && l % r === 0 ? l / r : null;
		default:
			return null;
	}
}

/** Finds every `a op b = c` equality in `text` (supporting +, −, ×, :) that is mathematically false. */
export function inverseFalseEqualities(text: string): string[] {
	const out: string[] = [];
	for (const m of text.matchAll(CHAIN)) {
		const before = text.slice(0, m.index).trimEnd().slice(-1);
		const after = text.slice(m.index + m[0].length).trimStart()[0] ?? '';
		if ('+−×:?'.includes(before) && before !== '') continue;
		if ('+−×:?'.includes(after) && after !== '') continue;
		const val = evalBinary(m[1]);
		if (val === null || val !== Number(m[2])) out.push(m[0]);
	}
	return out;
}
