import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '$lib/activities/registry';
import {
	answerOf,
	generateCheckChoose,
	generateCheckVerify,
	generateFamilyFact,
	generateFamilyPick,
	generateMissing,
	INVERSE_MISTAKES,
	inverseFalseEqualities
} from '$lib/math/inverse';
import { inverse, promptText } from './activity';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const work = (answer: number) => ({ answer, support: 'independent' as const, work: null });

describe('inverse Activity', () => {
	it('is registered with unique inverse:-prefixed mistakes', () => {
		expect(ACTIVITIES.inverse.activity).toBe(inverse);
		expect(inverse.mistakes).toEqual(INVERSE_MISTAKES);
		for (const m of inverse.mistakes) expect(m).toMatch(/^inverse:/);
	});

	it('provides clear matching prompts for every problem type', () => {
		expect(promptText(generateFamilyPick(1, 'addsub', 'direct'))).toContain('resta');
		expect(promptText(generateFamilyPick(1, 'addsub', 'inverse'))).toContain('suma');
		expect(promptText(generateFamilyPick(1, 'muldiv', 'direct'))).toContain('división');
		expect(promptText(generateFamilyPick(1, 'muldiv', 'inverse'))).toContain('multiplicación');
		expect(promptText(generateCheckChoose(1, 'addsub'))).toContain('resta');
		expect(promptText(generateCheckChoose(1, 'muldiv'))).toContain('división');
		expect(promptText(generateCheckVerify(1, 'addsub', true))).toContain('suma');
		expect(promptText(generateCheckVerify(1, 'muldiv', false))).toContain('multiplicación');
		expect(promptText(generateMissing(1, 'mul-left'))).toContain('inversa');
	});

	it('grades and diagnoses every problem type', () => {
		const pickP = generateFamilyPick(3, 'addsub', 'direct');
		expect(inverse.isCorrect(pickP, answerOf(pickP))).toBe(true);
		const wrongOpIdx = pickP.options.findIndex((o) => o.mistake === 'inverse:wrong-operation');
		expect(inverse.diagnose(pickP, work(wrongOpIdx))).toBe('inverse:wrong-operation');

		const missP = generateMissing(5, 'mul-left');
		expect(inverse.isCorrect(missP, answerOf(missP))).toBe(true);
		expect(inverse.diagnose(missP, work(missP.a * missP.b * missP.b))).toBe('inverse:wrong-operation');
	});

	it('only refers to the triangle when guided, and check-verify hints hold for both true and false claims', () => {
		const ps = [
			generateFamilyPick(1, 'addsub', 'direct', false),
			generateFamilyPick(2, 'muldiv', 'inverse'),
			generateFamilyFact(3, 'addsub', '-', true),
			generateFamilyFact(4, 'muldiv', ':'),
			generateCheckChoose(5, 'addsub', true),
			generateCheckChoose(6, 'muldiv'),
			generateCheckVerify(7, 'addsub', true, false),
			generateCheckVerify(8, 'muldiv', false),
			generateMissing(9, 'add-left', true),
			generateMissing(10, 'div-right')
		];

		for (const p of ps) {
			for (const m of INVERSE_MISTAKES) {
				expect(inverse.hint(p, m, 'guided')).toContain('triángulo');
				expect(inverse.hint(p, m, 'independent')).not.toContain('triángulo');
				expect(inverse.hint(p, m, 'paper')).not.toContain('triángulo');
			}
			const w = inverse.worked(p);
			expect(inverseFalseEqualities(w), w).toEqual([]);
			expect(w).not.toContain('÷');
			expect(w).not.toContain('-');
			// Refuerzo exists for every problem type.
			const r = inverse.refuerzo?.(p);
			expect(r).toBeTruthy();
			expect(r?.kind).toBe('explore');
			if (r) {
				expect(inverseFalseEqualities(r.text), r.text).toEqual([]);
				expect(r.text).not.toContain('÷');
				expect(r.text).not.toContain('-');
			}
		}

		// check-verify hint never reveals whether a claim is true or false.
		const tv = generateCheckVerify(11, 'addsub', true, false);
		const fv = { ...tv, claimed: tv.b + 1 };
		for (const s of SUPPORTS) {
			expect(inverse.hint(tv, 'inverse:unknown', s)).toContain(`si da ${tv.a + tv.b}`);
			expect(inverse.hint(fv, 'inverse:unknown', s)).toContain(`si da ${fv.a + fv.b}`);
		}
	});

	it('tailors wrong-operation and swapped-operands hints accurately', () => {
		const directAdd = generateFamilyFact(1, 'addsub', '+');
		const directMul = generateFamilyFact(2, 'muldiv', '×');
		const subRight = generateMissing(3, 'sub-right', true);
		const divRight = generateMissing(4, 'div-right');
		const pickInvAdd = generateFamilyPick(5, 'addsub', 'inverse');
		const pickInvMul = generateFamilyPick(6, 'muldiv', 'inverse');
		for (const p of [directAdd, directMul, subRight, divRight, pickInvAdd, pickInvMul]) {
			for (const s of SUPPORTS) {
				expect(inverse.hint(p, 'inverse:wrong-operation', s)).not.toContain('Esa no es la operación inversa');
			}
		}

		const chkAdd = generateCheckChoose(7, 'addsub', true);
		const chkMul = generateCheckChoose(8, 'muldiv');
		for (const s of SUPPORTS) {
			expect(inverse.hint(chkAdd, 'inverse:swapped-operands', s)).toContain('resultado + sustraendo = minuendo');
			expect(inverse.hint(chkMul, 'inverse:swapped-operands', s)).toContain('cociente × divisor = dividendo');
		}
	});
});
