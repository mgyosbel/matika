import { describe, expect, it } from 'vitest';
import {
	answerOf,
	contextReading,
	diagnoseRoman,
	explainRomanParts,
	fromRoman,
	generateContext,
	generateRead,
	generateSymbol,
	generateValid,
	generateWrite,
	hasSubtractivePair,
	isCorrectRoman,
	naiveAddRoman,
	optionsFor,
	parseRoman,
	ROMAN_MISTAKES,
	ROMAN_SYMBOLS,
	ROMAN_VALUE,
	subtractivePairsIn,
	toRoman,
	type RomanProblem
} from './roman';

describe('Roman numeral symbols and conversion', () => {
	it('defines the 7 symbols with their values', () => {
		expect(ROMAN_SYMBOLS.map((s) => s.symbol)).toEqual(['I', 'V', 'X', 'L', 'C', 'D', 'M']);
		expect(ROMAN_VALUE).toEqual({ I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 });
	});

	it('converts symbols, additive numbers, subtractive pairs, and M (1..1000)', () => {
		const cases: [number, string][] = [
			[1, 'I'],
			[3, 'III'],
			[4, 'IV'],
			[5, 'V'],
			[6, 'VI'],
			[8, 'VIII'],
			[9, 'IX'],
			[10, 'X'],
			[12, 'XII'],
			[14, 'XIV'],
			[15, 'XV'],
			[19, 'XIX'],
			[21, 'XXI'],
			[40, 'XL'],
			[49, 'XLIX'],
			[50, 'L'],
			[60, 'LX'],
			[90, 'XC'],
			[99, 'XCIX'],
			[100, 'C'],
			[150, 'CL'],
			[300, 'CCC'],
			[400, 'CD'],
			[444, 'CDXLIV'],
			[500, 'D'],
			[600, 'DC'],
			[900, 'CM'],
			[999, 'CMXCIX'],
			[1000, 'M']
		];
		for (const [n, r] of cases) {
			expect(toRoman(n)).toBe(r);
			expect(fromRoman(r)).toBe(n);
		}
	});

	it('round-trips every integer from 1 to 1000', () => {
		for (let n = 1; n <= 1000; n++) {
			const r = toRoman(n);
			expect(fromRoman(r)).toBe(n);
			expect(parseRoman(r)).toEqual({ valid: true, value: n });
		}
	});

	it('rejects numbers outside 1..1000 and non-integers', () => {
		expect(() => toRoman(0)).toThrow();
		expect(() => toRoman(-5)).toThrow();
		expect(() => toRoman(1001)).toThrow();
		expect(() => toRoman(4.5)).toThrow();
	});

	it('normalizes lowercase and whitespace when parsing', () => {
		expect(fromRoman('  xiv ')).toBe(14);
		expect(parseRoman('xxi')).toEqual({ valid: true, value: 21 });
	});

	it('flags illegal repetitions of V, L, D and >3 of I, X, C, M', () => {
		for (const bad of ['VV', 'LL', 'DD', 'VIV', 'LXL', 'DCD']) {
			expect(parseRoman(bad)).toEqual({ valid: false, reason: 'repeat-vld' });
			expect(fromRoman(bad)).toBeNull();
		}
		for (const bad of ['IIII', 'XXXX', 'CCCC', 'MMMM', 'XIIII', 'LXXXX']) {
			expect(parseRoman(bad)).toEqual({ valid: false, reason: 'repeat-over-3' });
			expect(fromRoman(bad)).toBeNull();
		}
	});

	it('flags bad subtractive pairs and invalid order', () => {
		for (const bad of ['IL', 'IC', 'ID', 'IM', 'VX', 'LC', 'DM', 'IIV', 'XXL', 'IXI']) {
			const res = parseRoman(bad);
			expect(res.valid).toBe(false);
			expect(['bad-subtractive', 'order']).toContain(res.valid ? '' : res.reason);
			expect(fromRoman(bad)).toBeNull();
		}
	});

	it('flags empty strings and unknown characters', () => {
		expect(parseRoman('')).toEqual({ valid: false, reason: 'empty' });
		expect(parseRoman('   ')).toEqual({ valid: false, reason: 'empty' });
		expect(parseRoman('IVA')).toEqual({ valid: false, reason: 'bad-symbol' });
	});

	it('computes naive additive sum for diagnosis', () => {
		expect(naiveAddRoman('IV')).toBe(6);
		expect(naiveAddRoman('IX')).toBe(11);
		expect(naiveAddRoman('XL')).toBe(60);
		expect(naiveAddRoman('XC')).toBe(110);
		expect(naiveAddRoman('CD')).toBe(600);
		expect(naiveAddRoman('CM')).toBe(1100);
		expect(naiveAddRoman('XIV')).toBe(16);
	});
});

describe('Structural breakdown and Spanish context readings', () => {
	it('detects subtractive pairs in a numeral', () => {
		expect(hasSubtractivePair('IV')).toBe(true);
		expect(hasSubtractivePair('VI')).toBe(false);
		expect(hasSubtractivePair('XII')).toBe(false);
		expect(subtractivePairsIn('CDXLIV')).toEqual(['CD', 'XL', 'IV']);
		expect(subtractivePairsIn('CMXCIX')).toEqual(['CM', 'XC', 'IX']);
		expect(subtractivePairsIn('CLX')).toEqual([]);
	});

	it('breaks numerals into additive and subtractive parts summing to n', () => {
		expect(explainRomanParts(14)).toEqual([
			{ roman: 'X', value: 10, kind: 'symbol' },
			{ roman: 'IV', value: 4, kind: 'subtract' }
		]);
		expect(explainRomanParts(21)).toEqual([
			{ roman: 'XX', value: 20, kind: 'repeat' },
			{ roman: 'I', value: 1, kind: 'symbol' }
		]);
		expect(explainRomanParts(49)).toEqual([
			{ roman: 'XL', value: 40, kind: 'subtract' },
			{ roman: 'IX', value: 9, kind: 'subtract' }
		]);
		expect(explainRomanParts(1000)).toEqual([{ roman: 'M', value: 1000, kind: 'symbol' }]);
		for (let n = 1; n <= 1000; n++) {
			const parts = explainRomanParts(n);
			expect(parts.reduce((s, p) => s + p.value, 0)).toBe(n);
			expect(parts.map((p) => p.roman).join('')).toBe(toRoman(n));
		}
	});

	it('reads centuries and chapters in Spanish', () => {
		expect(contextReading('siglo', 21)).toBe('siglo veintiuno');
		expect(contextReading('siglo', 15)).toBe('siglo quince');
		expect(contextReading('siglo', 19)).toBe('siglo diecinueve');
		expect(contextReading('capitulo', 4)).toBe('capítulo cuatro');
		expect(contextReading('capitulo', 9)).toBe('capítulo nueve');
		expect(contextReading('capitulo', 12)).toBe('capítulo doce');
	});
});

describe('Grading and diagnosed mistakes', () => {
	it('prefixes every mistake id with roman:', () => {
		for (const id of ROMAN_MISTAKES) expect(id.startsWith('roman:')).toBe(true);
	});

	it('diagnoses adding instead of subtracting on read and context:read', () => {
		const cases: [number, string][] = [
			[4, '6'],
			[9, '11'],
			[40, '60'],
			[90, '110'],
			[400, '600'],
			[900, '1100'],
			[14, '16'],
			[19, '21']
		];
		for (const [n, wrong] of cases) {
			const p: RomanProblem = { type: 'read', n };
			expect(isCorrectRoman(p, String(n))).toBe(true);
			expect(isCorrectRoman(p, wrong)).toBe(false);
			expect(diagnoseRoman(p, wrong)).toBe('roman:add-instead-of-subtract');
		}
		expect(diagnoseRoman({ type: 'context', context: 'capitulo', n: 9, ask: 'read' }, '11')).toBe('roman:add-instead-of-subtract');
		expect(diagnoseRoman({ type: 'context', context: 'siglo', n: 14, ask: 'read' }, '16')).toBe('roman:add-instead-of-subtract');
	});

	it('diagnoses subtracting instead of adding on additive numerals', () => {
		const cases: [number, string][] = [
			[6, '4'],
			[11, '9'],
			[15, '5'],
			[60, '40'],
			[110, '90'],
			[600, '400']
		];
		for (const [n, wrong] of cases) {
			const p: RomanProblem = { type: 'read', n };
			expect(diagnoseRoman(p, wrong)).toBe('roman:subtract-instead-of-add');
		}
	});

	it('diagnoses illegal repetitions on write, valid, and context:write', () => {
		expect(diagnoseRoman({ type: 'write', n: 4 }, 'IIII')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'write', n: 10 }, 'VV')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'write', n: 40 }, 'XXXX')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'write', n: 100 }, 'LL')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'write', n: 400 }, 'CCCC')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'write', n: 1000 }, 'DD')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'valid', n: 4, wrong: 'IIII' }, 'IIII')).toBe('roman:illegal-repeat');
		expect(diagnoseRoman({ type: 'context', context: 'capitulo', n: 4, ask: 'write' }, 'IIII')).toBe('roman:illegal-repeat');
	});

	it('diagnoses bad subtractive order on write', () => {
		expect(diagnoseRoman({ type: 'write', n: 4 }, 'VI')).toBe('roman:bad-order');
		expect(diagnoseRoman({ type: 'write', n: 9 }, 'XI')).toBe('roman:bad-order');
		expect(diagnoseRoman({ type: 'write', n: 40 }, 'LX')).toBe('roman:bad-order');
		expect(diagnoseRoman({ type: 'write', n: 49 }, 'IL')).toBe('roman:bad-order');
		expect(diagnoseRoman({ type: 'write', n: 99 }, 'IC')).toBe('roman:bad-order');
		expect(diagnoseRoman({ type: 'write', n: 5 }, 'VX')).toBe('roman:bad-order');
	});

	it('diagnoses symbol value confusion', () => {
		expect(diagnoseRoman({ type: 'symbol', symbol: 'L', dir: 'toValue' }, '100')).toBe('roman:symbol-value');
		expect(diagnoseRoman({ type: 'symbol', symbol: 'D', dir: 'toSymbol' }, 'M')).toBe('roman:symbol-value');
		expect(diagnoseRoman({ type: 'read', n: 50 }, '100')).toBe('roman:symbol-value');
		expect(diagnoseRoman({ type: 'read', n: 500 }, '1000')).toBe('roman:symbol-value');
		expect(diagnoseRoman({ type: 'read', n: 1000 }, '500')).toBe('roman:symbol-value');
		expect(diagnoseRoman({ type: 'read', n: 15 }, '20')).toBe('roman:symbol-value');
	});

	it('does not misdiagnose mixed numerals with subtract-instead-of-add or unsigned symbol swaps', () => {
		// XLVI (46): 66 adds XL instead of subtracting; 64 must not diagnose subtract-instead-of-add
		expect(diagnoseRoman({ type: 'read', n: 46 }, '66')).toBe('roman:add-instead-of-subtract');
		expect(diagnoseRoman({ type: 'read', n: 46 }, '64')).not.toBe('roman:subtract-instead-of-add');
		// XLV (45): 55 adds X+L+V = 65 or is unrelated — must not diagnose subtract-instead-of-add
		expect(diagnoseRoman({ type: 'read', n: 45 }, '55')).not.toBe('roman:subtract-instead-of-add');
		// XCVI (96): 106 is higher than 96 — must never diagnose subtract-instead-of-add
		expect(diagnoseRoman({ type: 'read', n: 96 }, '106')).not.toBe('roman:subtract-instead-of-add');
		// CMXI (911): 1091 is higher than 911 — must never diagnose subtract-instead-of-add
		expect(diagnoseRoman({ type: 'read', n: 911 }, '1091')).not.toBe('roman:subtract-instead-of-add');
		// XLVI (46): reading V+I as V−I gives 40 + 4 = 44 (strictly lower, true subtract-instead-of-add)
		expect(diagnoseRoman({ type: 'read', n: 46 }, '44')).toBe('roman:subtract-instead-of-add');
		// IV (4): confusing I→V gives VV (10), never 8
		expect(diagnoseRoman({ type: 'read', n: 4 }, '8')).not.toBe('roman:symbol-value');
		expect(diagnoseRoman({ type: 'read', n: 4 }, '10')).toBe('roman:symbol-value');
	});

	it('separates repeat-only valid problems from subtractive valid problems', () => {
		for (let seed = 1; seed <= 30; seed++) {
			const rep = generateValid(seed, 'repeat');
			expect(hasSubtractivePair(toRoman(rep.n))).toBe(false);
			expect(hasSubtractivePair(rep.wrong)).toBe(false);
			const sub = generateValid(seed, 'subtractive');
			expect(hasSubtractivePair(toRoman(sub.n))).toBe(true);
		}
	});

	it('normalizes answers when checking correctness', () => {
		expect(isCorrectRoman({ type: 'write', n: 14 }, ' xiv ')).toBe(true);
		expect(isCorrectRoman({ type: 'read', n: 14 }, '014')).toBe(true);
		expect(isCorrectRoman({ type: 'context', context: 'siglo', n: 21, ask: 'say' }, 'siglo veintiuno')).toBe(true);
	});

	it('builds distinct multiple-choice options that always include the answer once', () => {
		for (let seed = 1; seed <= 30; seed++) {
			const problems: RomanProblem[] = [
				generateSymbol(seed, seed % 2 ? 'toValue' : 'toSymbol'),
				generateValid(seed),
				generateContext(seed, seed % 2 ? 'siglo' : 'capitulo', 'say')
			];
			for (const p of problems) {
				const opts = optionsFor(p);
				const ans = answerOf(p);
				expect(opts.length).toBeGreaterThanOrEqual(2);
				expect(new Set(opts.map((o) => o.value)).size).toBe(opts.length);
				expect(opts.filter((o) => o.value === ans)).toHaveLength(1);
			}
		}
	});

	it('generates read and write problems strictly within 1..1000', () => {
		for (let seed = 1; seed <= 40; seed++) {
			for (const mode of ['additive', 'repeat', 'subtractive', 'compound'] as const) {
				const r = generateRead(seed, mode);
				const w = generateWrite(seed, mode);
				expect(r.n).toBeGreaterThanOrEqual(1);
				expect(r.n).toBeLessThanOrEqual(1000);
				expect(w.n).toBeGreaterThanOrEqual(1);
				expect(w.n).toBeLessThanOrEqual(1000);
				if (mode === 'subtractive') {
					expect(hasSubtractivePair(toRoman(r.n))).toBe(true);
					expect(hasSubtractivePair(toRoman(w.n))).toBe(true);
				}
				if (mode === 'additive') {
					expect(hasSubtractivePair(toRoman(r.n))).toBe(false);
				}
			}
		}
	});
});
