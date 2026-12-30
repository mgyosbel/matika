import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	checkedFact,
	checkFact,
	claimedFact,
	diagnoseInverse,
	factText,
	familyFacts,
	familyTotal,
	givenFact,
	INVERSE_MISTAKES,
	inverseOpSign,
	missingEquationText,
	missingParts,
	targetFact,
	type Family,
	type InverseMistake,
	type InverseProblem
} from '$lib/math/inverse';

/**
 * Demo Widget data: a Rough.js fact-family triangle (and optional linked part–part–whole bars for addsub)
 * showing either the full family or the inverse check of a subtraction/division.
 */
export type InverseDemo = {
	family: Family;
	a: number;
	b: number;
	mode: 'family' | 'bars' | 'check' | 'missing';
	/** Optional focused equation label (e.g. for missing-number demos). */
	missing?: { left: number | null; op: '+' | '-' | '×' | ':'; right: number | null; result: number };
};

export type InverseStep = Step<InverseProblem, InverseDemo>;

/** Clear, concise prompt matching each problem (shown in both Lesson and Reto). */
export function promptText(p: InverseProblem): string {
	switch (p.type) {
		case 'family-pick':
			if (p.family === 'addsub') return p.given === 'direct' ? '¿Qué resta es de la misma familia?' : '¿Qué suma es de la misma familia?';
			return p.given === 'direct' ? '¿Qué división es de la misma familia?' : '¿Qué multiplicación es de la misma familia?';
		case 'family-fact':
			return p.family === 'addsub'
				? p.op === '+'
					? 'Calcula la suma:'
					: 'Calcula la resta:'
				: p.op === '×'
					? 'Calcula la multiplicación:'
					: 'Calcula la división:';
		case 'check-choose':
			return p.family === 'addsub' ? '¿Qué operación comprueba esta resta?' : '¿Qué operación comprueba esta división?';
		case 'check-verify':
			return p.family === 'addsub' ? 'Compruébalo con una suma. ¿Está bien?' : 'Compruébalo con una multiplicación. ¿Está bien?';
		case 'missing':
			return 'Usa la operación inversa. ¿Qué número falta?';
	}
}

function triangleTip(support: Support): string {
	return support === 'guided' ? ' Mira el triángulo: arriba va el número mayor.' : '';
}

function inverseRule(p: InverseProblem): string {
	if (p.type === 'family-pick') {
		if (p.family === 'addsub') {
			return p.given === 'direct'
				? 'La operación inversa de sumar es restar: al total le quitamos una parte y queda la otra.'
				: 'La operación inversa de restar es sumar: las dos partes juntas vuelven a dar el total.';
		}
		return p.given === 'direct'
			? 'La operación inversa de multiplicar es dividir: el total entre un factor da el otro.'
			: 'La operación inversa de dividir es multiplicar: cociente por divisor da el dividendo.';
	}
	if (p.type === 'family-fact') {
		if (p.op === '-') return 'Para restar, piensa qué número falta para llegar al total.';
		if (p.op === '+') return 'Suma las dos partes para encontrar el total.';
		if (p.op === ':') return 'Para dividir, piensa qué número multiplicado por el divisor da el dividendo.';
		return 'Multiplica los dos factores para encontrar el producto.';
	}
	if (p.type === 'check-choose') {
		return p.family === 'addsub'
			? 'Prueba de la resta: el resultado más el sustraendo tiene que dar el minuendo.'
			: 'Prueba de la división: el cociente por el divisor tiene que dar el dividendo.';
	}
	if (p.type === 'check-verify') {
		const c = claimedFact(p);
		return p.family === 'addsub'
			? `Prueba la suma ${c.result} + ${c.right}: si da ${c.left}, la resta está bien.`
			: `Prueba la multiplicación ${c.result} × ${c.right}: si da ${c.left}, la división está bien.`;
	}
	// missing
	const parts = missingParts(p);
	switch (p.form) {
		case 'add-left':
		case 'add-right':
			return `Para deshacer la suma, resta: ${parts.result} − ${parts.left ?? parts.right}.`;
		case 'sub-left':
			return `El número que falta es el mayor. Para deshacer la resta, suma: ${parts.result} + ${parts.right}.`;
		case 'sub-right':
			return `Para saber cuánto hemos quitado, resta: ${parts.left} − ${parts.result}.`;
		case 'mul-left':
		case 'mul-right':
			return `Para deshacer la multiplicación, divide: ${parts.result} : ${parts.left ?? parts.right}.`;
		case 'div-left':
			return `El número que falta es el mayor. Para deshacer la división, multiplica: ${parts.result} × ${parts.right}.`;
		case 'div-right':
			return `Para saber entre cuánto dividimos, divide: ${parts.left} : ${parts.result}.`;
	}
}

function hintFor(p: InverseProblem, mistake: InverseMistake, support: Support): string {
	const tip = triangleTip(support);
	if (mistake === 'inverse:wrong-operation') {
		if (p.type === 'check-choose') {
			return p.family === 'addsub'
				? `No sumes el número mayor con el sustraendo. Prueba de la resta: resultado + sustraendo = minuendo.${tip}`
				: `No multipliques el dividendo por el divisor. Prueba de la división: cociente × divisor = dividendo.${tip}`;
		}
		if (p.type === 'family-fact' && (p.op === '+' || p.op === '×')) {
			return `Fíjate en el signo de la cuenta. ${inverseRule(p)}${tip}`;
		}
		if (p.type === 'missing' && p.form === 'sub-right') {
			return `Cuidado: sumar aquí no da el número que falta. ${inverseRule(p)}${tip}`;
		}
		if (p.type === 'missing' && p.form === 'div-right') {
			return `Cuidado: multiplicar aquí no da el número que falta. ${inverseRule(p)}${tip}`;
		}
		if (p.type === 'family-pick' && p.given === 'inverse') {
			return `Cuidado con la operación y los números que usas. ${inverseRule(p)}${tip}`;
		}
		return `Esa no es la operación inversa. ${inverseRule(p)}${tip}`;
	}
	if (mistake === 'inverse:swapped-operands') {
		if (p.type === 'check-choose') {
			return p.family === 'addsub'
				? `En una resta va primero el número mayor (el total), no el pequeño; y para comprobar una resta usamos una suma: resultado + sustraendo = minuendo.${tip}`
				: `En una división va primero el número mayor (el dividendo), no el pequeño; y para comprobar una división usamos una multiplicación: cociente × divisor = dividendo.${tip}`;
		}
		return p.family === 'addsub'
			? `En una resta va primero el número mayor (el total), no el pequeño.${tip}`
			: `En una división va primero el número mayor (el dividendo), no el pequeño.${tip}`;
	}
	if (mistake === 'inverse:off-by-one') {
		return `Casi. Comprueba la operación inversa con cuidado.${tip}`;
	}
	return `${inverseRule(p)}${tip}`;
}

function workedInverse(p: InverseProblem): string {
	const total = familyTotal(p.family, p.a, p.b);
	if (p.type === 'family-pick') {
		const right = p.options[answerOf(p)].label;
		const given = factText(givenFact(p));
		const word = p.family === 'addsub' ? (p.given === 'direct' ? 'resta' : 'suma') : p.given === 'direct' ? 'división' : 'multiplicación';
		return `De ${given} sale la ${word} ${right}. Los tres números de la familia son ${p.a}, ${p.b} y ${total}.`;
	}
	if (p.type === 'family-fact') {
		const f = targetFact(p);
		const inv =
			p.family === 'addsub'
				? p.op === '-'
					? `${f.result} + ${f.right} = ${f.left}`
					: `${f.result} − ${f.right} = ${f.left}`
				: p.op === ':'
					? `${f.result} × ${f.right} = ${f.left}`
					: `${f.result} : ${f.right} = ${f.left}`;
		return `${factText(f)}, porque su operación inversa es ${inv}.`;
	}
	if (p.type === 'check-choose') {
		const orig = factText(checkedFact(p));
		const chk = factText(checkFact(p));
		return `Para comprobar ${orig} usamos la operación inversa: ${chk}.`;
	}
	if (p.type === 'check-verify') {
		const c = claimedFact(p);
		const op = p.family === 'addsub' ? '+' : '×';
		const checkVal = p.family === 'addsub' ? c.result + c.right : c.result * c.right;
		if (p.claimed === p.b) {
			return `Comprobamos: ${c.result} ${op} ${c.right} = ${checkVal}. Coincide con ${c.left}, así que está bien.`;
		}
		return `Comprobamos: ${c.result} ${op} ${c.right} = ${checkVal}, que no es ${c.left}. Está mal; el resultado correcto es ${p.b}.`;
	}
	// missing
	const x = answerOf(p);
	const parts = missingParts(p);
	const calc =
		p.form === 'add-left' || p.form === 'add-right'
			? `${parts.result} − ${parts.left ?? parts.right} = ${x}`
			: p.form === 'sub-left'
				? `${parts.result} + ${parts.right} = ${x}`
				: p.form === 'sub-right'
					? `${parts.left} − ${parts.result} = ${x}`
					: p.form === 'mul-left' || p.form === 'mul-right'
						? `${parts.result} : ${parts.left ?? parts.right} = ${x}`
						: p.form === 'div-left'
							? `${parts.result} × ${parts.right} = ${x}`
							: `${parts.left} : ${parts.result} = ${x}`;
	return `Usamos la operación inversa: ${calc}. Comprobación: ${missingEquationText(p, String(x))}.`;
}

function refuerzoFor(p: InverseProblem): InverseStep {
	const total = familyTotal(p.family, p.a, p.b);
	if (p.type === 'check-choose' || p.type === 'check-verify') {
		return {
			kind: 'explore',
			text:
				p.family === 'addsub'
					? `Mira la prueba de la resta: ${factText(checkedFact(p))} se comprueba con ${factText(checkFact(p))}.`
					: `Mira la prueba de la división: ${factText(checkedFact(p))} se comprueba con ${factText(checkFact(p))}.`,
			widget: { family: p.family, a: p.a, b: p.b, mode: 'check' }
		};
	}
	if (p.type === 'missing') {
		return {
			kind: 'explore',
			text: `Los tres números forman una familia (${p.a}, ${p.b} y ${total}). La operación inversa despeja el hueco.`,
			widget: { family: p.family, a: p.a, b: p.b, mode: 'missing', missing: missingParts(p) }
		};
	}
	const facts = familyFacts(p.family, p.a, p.b);
	const mode = p.family === 'addsub' && p.type === 'family-fact' ? 'bars' : 'family';
	return {
		kind: 'explore',
		text: `Con ${p.a}, ${p.b} y ${total} hacemos cuatro operaciones: ${factText(facts[0])} y ${factText(facts[2])}.`,
		widget: { family: p.family, a: p.a, b: p.b, mode }
	};
}

function problemKey(p: InverseProblem): string {
	switch (p.type) {
		case 'family-pick':
			return `family-pick:${p.family}:${p.given}:${p.a}:${p.b}`;
		case 'family-fact':
			return `family-fact:${p.family}:${p.op}:${p.a}:${p.b}`;
		case 'check-choose':
			return `check-choose:${p.family}:${p.a}:${p.b}`;
		case 'check-verify':
			return `check-verify:${p.family}:${p.a}:${p.b}:${p.claimed}`;
		case 'missing':
			return `missing:${p.form}:${p.a}:${p.b}`;
	}
}

/**
 * Inverse operations (P3): fact families (+/− and ×/:), checking subtraction and division
 * with their inverse operation, and finding a missing number using the inverse.
 */
export const inverse: Activity<InverseProblem, InverseDemo, null, number> = {
	id: 'inverse',
	mistakes: INVERSE_MISTAKES,
	initialWork: () => null,
	key: problemKey,
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseInverse(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as InverseMistake, support),
	worked: workedInverse,
	refuerzo: refuerzoFor,
	checkInText: 'Usa las operaciones inversas y responde.'
};

export { inverseOpSign };
