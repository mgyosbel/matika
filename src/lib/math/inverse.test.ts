import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseInverse,
	factText,
	familyFacts,
	generateCheckChoose,
	generateCheckVerify,
	generateFamilyFact,
	generateFamilyPick,
	generateMissing,
	INVERSE_MISTAKES,
	inverseFalseEqualities,
	missingEquationText,
	type InverseProblem
} from './inverse';

describe('familyFacts & factText', () => {
	it('builds all four distinct add/sub facts with real minus sign', () => {
		const facts = familyFacts('addsub', 8, 5);
		expect(facts.map(factText)).toEqual(['8 + 5 = 13', '5 + 8 = 13', '13 − 5 = 8', '13 − 8 = 5']);
		for (const f of facts) {
			expect(factText(f)).not.toContain('-');
			expect(factText(f)).not.toContain('÷');
		}
	});

	it('builds all four distinct mul/div facts with Spain colon notation', () => {
		const facts = familyFacts('muldiv', 4, 6);
		expect(facts.map(factText)).toEqual(['4 × 6 = 24', '6 × 4 = 24', '24 : 4 = 6', '24 : 6 = 4']);
		for (const f of facts) {
			expect(factText(f)).not.toContain('÷');
			expect(factText(f)).not.toContain('/');
		}
	});

	it('supports 2-digit S6 sums and differences', () => {
		const facts = familyFacts('addsub', 38, 25);
		expect(facts.map(factText)).toEqual(['38 + 25 = 63', '25 + 38 = 63', '63 − 25 = 38', '63 − 38 = 25']);
	});
});

describe('inverseFalseEqualities', () => {
	it('accepts true +, −, ×, : equalities and flags false ones', () => {
		expect(inverseFalseEqualities('8 + 5 = 13, 13 − 5 = 8, 4 × 6 = 24, 24 : 4 = 6.')).toEqual([]);
		expect(inverseFalseEqualities('13 − 5 = 9 y 24 : 4 = 7 y 5 − 13 = 8')).toEqual(['13 − 5 = 9', '24 : 4 = 7', '5 − 13 = 8']);
		expect(inverseFalseEqualities('? + 7 = 15 y 24 : ? = 6')).toEqual([]);
	});
});

describe('generateFamilyPick', () => {
	it('always produces 4 unique options with exactly one right inverse fact and no ÷ or ASCII minus', () => {
		for (const family of ['addsub', 'muldiv'] as const) {
			for (const given of ['direct', 'inverse'] as const) {
				for (const twoDigit of [false, true]) {
					if (family === 'muldiv' && twoDigit) continue;
					for (let seed = 1; seed <= 40; seed++) {
						const p = generateFamilyPick(seed, family, given, twoDigit);
						expect(p.type).toBe('family-pick');
						expect(p.a).not.toBe(p.b);
						expect(p.options).toHaveLength(4);
						const labels = p.options.map((o) => o.label);
						expect(new Set(labels).size).toBe(4);
						const right = p.options.filter((o) => o.mistake === null);
						expect(right).toHaveLength(1);
						expect(answerOf(p)).toBe(p.options.indexOf(right[0]));
						// No ÷ or ASCII minus anywhere.
						for (const l of labels) {
							expect(l).not.toContain('÷');
							expect(l).not.toContain('-');
						}
						// Correct option must be a true equality of the family and the requested inverse operation.
						expect(inverseFalseEqualities(right[0].label)).toEqual([]);
						const targetOp = family === 'addsub' ? (given === 'direct' ? '−' : '+') : given === 'direct' ? ':' : '×';
						expect(right[0].label).toContain(` ${targetOp} `);
						// Wrong options must never equal the right answer text or be a valid inverse fact of the same family.
						const validInverses = familyFacts(family, p.a, p.b)
							.filter((f) => f.op === targetOp)
							.map(factText);
						for (const o of p.options) {
							if (o.mistake !== null) {
								expect(validInverses).not.toContain(o.label);
								expect(INVERSE_MISTAKES).toContain(o.mistake);
							}
						}
						// Must diagnose each wrong option to its mistake.
						for (let i = 0; i < p.options.length; i++) {
							if (p.options[i].mistake !== null) {
								expect(diagnoseInverse(p, i)).toBe(p.options[i].mistake);
							}
						}
					}
				}
			}
		}
	});

	it('includes 2-digit S6 addsub families when twoDigit is true', () => {
		let sawTwoDigit = false;
		for (let seed = 1; seed <= 30; seed++) {
			const p = generateFamilyPick(seed, 'addsub', 'direct', true);
			if (p.a >= 10 && p.b >= 10 && p.a + p.b >= 30) sawTwoDigit = true;
			expect(p.a + p.b).toBeLessThanOrEqual(99);
		}
		expect(sawTwoDigit).toBe(true);
	});
});

describe('generateFamilyFact', () => {
	it('generates direct and inverse missing-result problems and diagnoses mistakes', () => {
		for (const family of ['addsub', 'muldiv'] as const) {
			for (const op of family === 'addsub' ? (['+', '-'] as const) : (['×', ':'] as const)) {
				for (let seed = 1; seed <= 30; seed++) {
					const p = generateFamilyFact(seed, family, op, family === 'addsub' && seed % 2 === 0);
					const c = answerOf(p);
					expect(c).toBeGreaterThanOrEqual(2);
					expect(c).toBeLessThanOrEqual(99);
					expect(diagnoseInverse(p, c + 1)).toBe('inverse:off-by-one');
					expect(diagnoseInverse(p, c - 1)).toBe('inverse:off-by-one');
					if (op === '-') expect(diagnoseInverse(p, p.a + p.b + p.a)).toBe('inverse:wrong-operation');
					if (op === ':') expect(diagnoseInverse(p, p.a * p.b * p.a)).toBe('inverse:wrong-operation');
					if (op === '+') expect(diagnoseInverse(p, Math.abs(p.a - p.b))).toBe('inverse:wrong-operation');
				}
			}
		}
	});
});

describe('generateCheckChoose & generateCheckVerify', () => {
	it('generates valid prueba de la resta and prueba de la división choices', () => {
		for (const family of ['addsub', 'muldiv'] as const) {
			for (let seed = 1; seed <= 40; seed++) {
				const p = generateCheckChoose(seed, family, family === 'addsub' && seed % 2 === 0);
				expect(p.options).toHaveLength(4);
				const right = p.options.filter((o) => o.mistake === null);
				expect(right).toHaveLength(1);
				expect(inverseFalseEqualities(right[0].label)).toEqual([]);
				if (family === 'muldiv') {
					// Cociente × divisor = dividendo (GLOSSARY order).
					const total = p.a * p.b;
					expect(right[0].label).toBe(`${p.b} × ${p.a} = ${total}`);
				} else {
					const total = p.a + p.b;
					expect(right[0].label).toBe(`${p.b} + ${p.a} = ${total}`);
				}
				const mistakes = new Set(p.options.map((o) => o.mistake).filter(Boolean));
				expect(mistakes.has('inverse:wrong-operation')).toBe(true);
				expect(mistakes.has('inverse:swapped-operands')).toBe(true);
				for (const o of p.options) {
					expect(o.label).not.toContain('÷');
					expect(o.label).not.toContain('-');
				}
				for (let i = 0; i < p.options.length; i++) {
					if (p.options[i].mistake !== null) expect(diagnoseInverse(p, i)).toBe(p.options[i].mistake);
				}
			}
		}
	});

	it('generates true and false claims for check-verify', () => {
		for (const family of ['addsub', 'muldiv'] as const) {
			for (const truth of [true, false]) {
				for (let seed = 1; seed <= 25; seed++) {
					const p = generateCheckVerify(seed, family, truth, family === 'addsub' && seed % 2 === 0);
					expect(answerOf(p)).toBe(truth ? 1 : 0);
					const total = family === 'addsub' ? p.a + p.b : p.a * p.b;
					if (truth) {
						expect(p.claimed).toBe(p.b);
					} else {
						expect(p.claimed).not.toBe(p.b);
						expect(p.claimed).toBeGreaterThanOrEqual(1);
						expect(p.claimed).toBeLessThan(total);
					}
				}
			}
		}
	});
});

describe('generateMissing', () => {
	const forms = ['add-left', 'add-right', 'sub-left', 'sub-right', 'mul-left', 'mul-right', 'div-left', 'div-right'] as const;

	it('covers all 8 missing-number forms and diagnoses wrong-operation and off-by-one', () => {
		for (const form of forms) {
			for (let seed = 1; seed <= 30; seed++) {
				const p = generateMissing(seed, form, seed % 2 === 0);
				const c = answerOf(p);
				expect(c).toBeGreaterThanOrEqual(2);
				const eq = missingEquationText(p);
				expect(eq).toContain('?');
				expect(eq).not.toContain('÷');
				expect(eq).not.toContain('-');
				const solved = eq.replace('?', String(c));
				expect(inverseFalseEqualities(solved)).toEqual([]);
				expect(diagnoseInverse(p, c + 1)).toBe('inverse:off-by-one');
				expect(diagnoseInverse(p, c - 1)).toBe('inverse:off-by-one');

				// Check wrong-operation diagnosis matches the expected naive mistake.
				if (form === 'add-left' || form === 'add-right') {
					const total = p.a + p.b;
					const known = form === 'add-left' ? p.b : p.a;
					expect(diagnoseInverse(p, total + known)).toBe('inverse:wrong-operation');
				}
				if (form === 'sub-left') {
					expect(diagnoseInverse(p, Math.abs(p.b - p.a))).toBe('inverse:wrong-operation');
				}
				if (form === 'sub-right') {
					const total = p.a + p.b;
					expect(diagnoseInverse(p, total + p.b)).toBe('inverse:wrong-operation');
				}
				if (form === 'mul-left' || form === 'mul-right') {
					const total = p.a * p.b;
					const known = form === 'mul-left' ? p.b : p.a;
					expect(diagnoseInverse(p, total * known)).toBe('inverse:wrong-operation');
				}
				if (form === 'div-right') {
					const total = p.a * p.b;
					expect(diagnoseInverse(p, total * p.b)).toBe('inverse:wrong-operation');
				}
			}
		}
	});

	it('includes 2-digit S6 missing add/sub problems', () => {
		let saw = false;
		for (let seed = 1; seed <= 30; seed++) {
			const p = generateMissing(seed, 'add-left', true);
			if (p.a + p.b >= 30 && p.b >= 10) saw = true;
			expect(p.a + p.b).toBeLessThanOrEqual(99);
		}
		expect(saw).toBe(true);
	});
});

describe('no false leak in exact diagnosis type', () => {
	it('returns inverse:unknown for unrelated wrong answers', () => {
		const p: InverseProblem = generateMissing(1, 'add-left', false);
		expect(diagnoseInverse(p, 99)).toBe('inverse:unknown');
	});

	it('diagnoses symmetric division mistakes on family-fact × and missing div-left', () => {
		const factAB: InverseProblem = { type: 'family-fact', family: 'muldiv', a: 3, b: 6, op: '×' };
		const factBA: InverseProblem = { type: 'family-fact', family: 'muldiv', a: 6, b: 3, op: '×' };
		expect(diagnoseInverse(factAB, 2)).toBe('inverse:wrong-operation');
		expect(diagnoseInverse(factBA, 2)).toBe('inverse:wrong-operation');

		const divAB: InverseProblem = { type: 'missing', family: 'muldiv', form: 'div-left', a: 3, b: 6 };
		const divBA: InverseProblem = { type: 'missing', family: 'muldiv', form: 'div-left', a: 6, b: 3 };
		expect(diagnoseInverse(divAB, 2)).toBe('inverse:wrong-operation');
		expect(diagnoseInverse(divBA, 2)).toBe('inverse:wrong-operation');
	});

	it('generates true off-by-one distractor for muldiv family-pick given inverse', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const p = generateFamilyPick(seed, 'muldiv', 'inverse');
			const off = p.options.find((o) => o.mistake === 'inverse:off-by-one');
			expect(off).toBeTruthy();
			expect(off?.label).toBe(`${p.b} × ${p.a} = ${p.a * p.b + 1}`);
		}
	});
});
