import { describe, expect, it } from 'vitest';
import {
	aPart,
	answerOf,
	diagnoseEqualParts,
	divText,
	EQUAL_PARTS_MISTAKES,
	generateEqual,
	generateName,
	generatePick,
	generateQuantity,
	isCorrectEqualParts,
	NO,
	NOT_EQUAL,
	nounText,
	PART_COUNTS,
	PART_ITEMS,
	PART_SHAPES,
	partName,
	partPlural,
	QUANTITY_TOTALS,
	splitShape,
	thePart,
	ungroupedCols,
	YES,
	type EqualProblem,
	type NameProblem,
	type PickProblem,
	type QuantityProblem
} from './equal-parts';

describe('Spanish part names and notation', () => {
	it('names mitad, tercio and cuarto with correct gender and number', () => {
		expect(partName(2)).toBe('mitad');
		expect(partName(3)).toBe('tercio');
		expect(partName(4)).toBe('cuarto');

		expect(partPlural(2)).toBe('mitades');
		expect(partPlural(3)).toBe('tercios');
		expect(partPlural(4)).toBe('cuartos');

		expect(aPart(2)).toBe('una mitad');
		expect(aPart(3)).toBe('un tercio');
		expect(aPart(4)).toBe('un cuarto');

		expect(thePart(2)).toBe('la mitad');
		expect(thePart(3)).toBe('un tercio');
		expect(thePart(4)).toBe('un cuarto');
	});

	it('writes division with Spain colon notation and never ÷', () => {
		expect(divText(8, 2)).toBe('8 : 2');
		expect(divText(12, 3)).toBe('12 : 3');
		expect(divText(20, 4)).toBe('20 : 4');
	});

	it('agrees noun singular and plural', () => {
		expect(nounText(1, PART_ITEMS.manzana)).toBe('1 manzana');
		expect(nounText(4, PART_ITEMS.manzana)).toBe('4 manzanas');
		expect(nounText(1, PART_ITEMS.lapiz)).toBe('1 lápiz');
		expect(nounText(6, PART_ITEMS.lapiz)).toBe('6 lápices');
		expect(nounText(1, PART_ITEMS.galleta)).toBe('1 galleta');
		expect(nounText(12, PART_ITEMS.galleta)).toBe('12 galletas');
	});
});

describe('splitShape geometry', () => {
	it('splits every shape equally for 2, 3 and 4 parts across variants', () => {
		for (const shape of PART_SHAPES) {
			for (const parts of PART_COUNTS) {
				for (let variant = 0; variant < 2; variant++) {
					const split = splitShape(shape, parts, true, variant);
					expect(split.pieces).toHaveLength(parts);
					expect(split.areas).toHaveLength(parts);
					const min = Math.min(...split.areas);
					const max = Math.max(...split.areas);
					expect(min).toBeGreaterThan(0);
					expect(max / min, `${shape} ${parts} equal v${variant}`).toBeLessThan(1.01);
				}
			}
		}
	});

	it('splits every shape unmistakably unequally when equal is false', () => {
		for (const shape of PART_SHAPES) {
			for (const parts of PART_COUNTS) {
				for (let variant = 0; variant < 2; variant++) {
					const split = splitShape(shape, parts, false, variant);
					expect(split.pieces).toHaveLength(parts);
					expect(split.areas).toHaveLength(parts);
					const min = Math.min(...split.areas);
					const max = Math.max(...split.areas);
					expect(min).toBeGreaterThan(0);
					expect(max / min, `${shape} ${parts} unequal v${variant}`).toBeGreaterThanOrEqual(1.8);
				}
			}
		}
	});
});

describe('grading and Diagnosed mistakes', () => {
	it('exposes unique equal-parts: prefixed mistake ids', () => {
		expect(EQUAL_PARTS_MISTAKES).toEqual(['equal-parts:unequal-parts', 'equal-parts:wrong-part-name', 'equal-parts:wrong-divisor', 'equal-parts:off-by-one']);
		expect(new Set(EQUAL_PARTS_MISTAKES).size).toBe(EQUAL_PARTS_MISTAKES.length);
	});

	it('grades equal/unequal problems and diagnoses unequal-parts', () => {
		const eq: EqualProblem = { type: 'equal', shape: 'circle', parts: 3, equal: true, variant: 0, trap: 'ask-name', shaded: 0 };
		const uneq: EqualProblem = { type: 'equal', shape: 'bar', parts: 3, equal: false, variant: 0, trap: 'ask-name', shaded: 0 };
		expect(answerOf(eq)).toBe(YES);
		expect(answerOf(uneq)).toBe(NO);
		expect(isCorrectEqualParts(eq, YES)).toBe(true);
		expect(isCorrectEqualParts(eq, NO)).toBe(false);
		expect(isCorrectEqualParts(uneq, NO)).toBe(true);
		expect(isCorrectEqualParts(uneq, YES)).toBe(false);
		expect(diagnoseEqualParts(uneq, YES)).toBe('equal-parts:unequal-parts');
		expect(diagnoseEqualParts(eq, NO)).toBe('equal-parts:unequal-parts');
	});

	it('grades name problems and distinguishes unequal-parts vs wrong-part-name', () => {
		const eq: NameProblem = { type: 'name', shape: 'square', parts: 3, equal: true, variant: 0, shaded: 0, includeNotEqual: true };
		const uneq: NameProblem = { type: 'name', shape: 'rectangle', parts: 3, equal: false, variant: 0, shaded: 0, includeNotEqual: true };
		expect(answerOf(eq)).toBe(3);
		expect(answerOf(uneq)).toBe(NOT_EQUAL);
		expect(isCorrectEqualParts(eq, 3)).toBe(true);
		expect(diagnoseEqualParts(eq, 2)).toBe('equal-parts:wrong-part-name');
		expect(diagnoseEqualParts(eq, 4)).toBe('equal-parts:wrong-part-name');
		expect(diagnoseEqualParts(eq, NOT_EQUAL)).toBe('equal-parts:unequal-parts');
		expect(isCorrectEqualParts(uneq, NOT_EQUAL)).toBe(true);
		expect(diagnoseEqualParts(uneq, 3)).toBe('equal-parts:unequal-parts');
		expect(diagnoseEqualParts(uneq, 2)).toBe('equal-parts:unequal-parts');
	});

	it('grades pick problems and diagnoses unequal distractor vs wrong part count', () => {
		const p: PickProblem = {
			type: 'pick',
			part: 3,
			correct: 1,
			choices: [
				{ shape: 'circle', parts: 3, equal: false, variant: 0, shaded: 0 },
				{ shape: 'circle', parts: 3, equal: true, variant: 0, shaded: 0 },
				{ shape: 'circle', parts: 4, equal: true, variant: 0, shaded: 0 }
			]
		};
		expect(answerOf(p)).toBe(1);
		expect(isCorrectEqualParts(p, 1)).toBe(true);
		expect(diagnoseEqualParts(p, 0)).toBe('equal-parts:unequal-parts');
		expect(diagnoseEqualParts(p, 2)).toBe('equal-parts:wrong-part-name');
	});

	it('grades quantity problems and distinguishes wrong-divisor vs off-by-one', () => {
		const half8: QuantityProblem = { type: 'quantity', part: 2, total: 8, item: 'manzana', showObjects: true, linkDivision: true };
		expect(answerOf(half8)).toBe(4);
		expect(isCorrectEqualParts(half8, 4)).toBe(true);
		expect(isCorrectEqualParts(half8, 2)).toBe(false);
		expect(diagnoseEqualParts(half8, 2)).toBe('equal-parts:wrong-divisor'); // 8 : 4 = 2
		expect(diagnoseEqualParts(half8, 5)).toBe('equal-parts:off-by-one');
		expect(diagnoseEqualParts(half8, 3)).toBe('equal-parts:off-by-one');

		const third12: QuantityProblem = { type: 'quantity', part: 3, total: 12, item: 'galleta', showObjects: true, linkDivision: false };
		expect(answerOf(third12)).toBe(4);
		expect(diagnoseEqualParts(third12, 6)).toBe('equal-parts:wrong-divisor'); // 12 : 2 = 6
		expect(diagnoseEqualParts(third12, 3)).toBe('equal-parts:wrong-divisor'); // 12 : 4 = 3
		expect(diagnoseEqualParts(third12, 5)).toBe('equal-parts:off-by-one');

		const quarter20: QuantityProblem = { type: 'quantity', part: 4, total: 20, item: 'pelota', showObjects: false, linkDivision: true };
		expect(answerOf(quarter20)).toBe(5);
		expect(diagnoseEqualParts(quarter20, 10)).toBe('equal-parts:wrong-divisor'); // 20 : 2 = 10
		expect(diagnoseEqualParts(quarter20, 4)).toBe('equal-parts:off-by-one');
		expect(diagnoseEqualParts(quarter20, 6)).toBe('equal-parts:off-by-one');
	});
});

describe('generators', () => {
	it('generates valid equal, name, pick and quantity problems across seeds', () => {
		for (let seed = 0; seed < 50; seed++) {
			const eq = generateEqual(seed);
			expect(PART_SHAPES).toContain(eq.shape);
			expect(PART_COUNTS).toContain(eq.parts);

			const nm = generateName(seed, { includeNotEqual: true });
			expect(PART_SHAPES).toContain(nm.shape);
			expect(PART_COUNTS).toContain(nm.parts);
			expect(nm.shaded).toBeGreaterThanOrEqual(0);
			expect(nm.shaded).toBeLessThan(nm.parts);

			const pk = generatePick(seed);
			expect(pk.choices).toHaveLength(3);
			expect(pk.choices[pk.correct].equal).toBe(true);
			expect(pk.choices[pk.correct].parts).toBe(pk.part);
			const wrong = pk.choices.filter((_, i) => i !== pk.correct);
			expect(wrong.some((c) => !c.equal && c.parts === pk.part)).toBe(true);
			expect(wrong.some((c) => c.equal && c.parts !== pk.part)).toBe(true);

			const qt = generateQuantity(seed, { showObjects: true, linkDivision: false });
			expect(PART_COUNTS).toContain(qt.part);
			expect(qt.total % qt.part).toBe(0);
			expect(qt.total / qt.part).toBeGreaterThanOrEqual(2);
			expect(qt.total).toBeLessThanOrEqual(20);
		}
	});

	it('picks ungrouped grid columns that do not form exact equal rows for part or quotient', () => {
		for (const part of PART_COUNTS) {
			for (const total of QUANTITY_TOTALS[part]) {
				const c = ungroupedCols(total, part);
				expect(c).not.toBe(part);
				expect(c).not.toBe(total / part);
				expect(total % c, `${total} / ${part} with cols ${c}`).not.toBe(0);
			}
		}
	});
});
