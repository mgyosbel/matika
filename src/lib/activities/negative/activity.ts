import type { Activity, Step, Support } from '$lib/engine/types';
import { EQ, GT, LT, SIGN_WORDS, SIGNS, sorted } from '$lib/math/compare';
import {
	answerOf,
	changeVerb,
	describeValue,
	diagnoseNegative,
	formatValue,
	isCorrectNegative,
	NEGATIVE_MISTAKES,
	scaleBounds,
	signedInt,
	unitWord,
	type NegativeContext,
	type NegativeMistake,
	type NegativeProblem
} from '$lib/math/negative';

/** Demo Widgets for N9 (Números negativos). */
export type NegativeDemo =
	| { type: 'thermometer'; value: number; min?: number; max?: number; step?: number; compare?: number }
	| { type: 'sea'; values: number[]; min?: number; max?: number; step?: number }
	| { type: 'floor'; floor: number; min?: number; max?: number }
	| { type: 'line'; min: number; max: number; step?: number; marks?: number[]; jump?: { from: number; delta: number } };

export type NegativeStep = Step<NegativeProblem, NegativeDemo>;

const ZERO_NOTE = 'El 0 separa los números negativos (−) de los positivos (+).';

/** Clear, problem-specific prompt shown inside Practice (and always in the Reto). */
export function askOf(p: NegativeProblem): string {
	switch (p.type) {
		case 'read':
			if (p.context === 'temp') return '¿Qué temperatura marca el termómetro?';
			if (p.context === 'sea') return '¿A qué altura o profundidad está?';
			if (p.context === 'floor') return '¿En qué planta está el ascensor?';
			return '¿Qué número va en el ?';

		case 'compare':
			if (p.ask === 'sign') return '¿Qué signo va en medio?';
			if (p.ask === 'less') {
				if (p.context === 'temp') return '¿Dónde hace más frío?';
				if (p.context === 'sea') return '¿Cuál está más abajo?';
				if (p.context === 'floor') return '¿Qué planta está más abajo?';
				return '¿Cuál es menor?';
			}
			if (p.context === 'temp') return '¿Dónde hace más calor?';
			if (p.context === 'sea') return '¿Cuál está más alto?';
			if (p.context === 'floor') return '¿Qué planta está más arriba?';
			return '¿Cuál es mayor?';

		case 'order':
			if (p.context === 'temp') return p.dir === 'up' ? 'Ordena de más frío a más calor.' : 'Ordena de más calor a más frío.';
			if (p.context === 'sea') return p.dir === 'up' ? 'Ordena de más abajo a más alto.' : 'Ordena de más alto a más abajo.';
			if (p.context === 'floor') return p.dir === 'up' ? 'Ordena de más abajo a más arriba.' : 'Ordena de más arriba a más abajo.';
			return p.dir === 'up' ? 'Ordena de menor a mayor.' : 'Ordena de mayor a menor.';

		case 'change': {
			const v = changeVerb(p.delta, p.context);
			const amt = unitWord(p.delta, p.context);
			if (p.context === 'temp') return `Si marca ${formatValue(p.from, 'temp')} y ${v} ${amt}, ¿qué temperatura hay?`;
			if (p.context === 'sea') return `Si parte de ${formatValue(p.from, 'sea')} y ${v} ${amt}, ¿a qué nivel llega?`;
			if (p.context === 'floor') return `Si está en ${describeValue(p.from, 'floor')} y ${v} ${amt}, ¿a qué planta llega?`;
			return `Desde ${signedInt(p.from)}, ${v} ${amt}. ¿A qué número llega?`;
		}
	}
}

function directionHint(context: NegativeContext): string {
	if (context === 'temp') return 'Por debajo de 0\u00a0°C hace más frío y los números llevan signo −.';
	if (context === 'sea') return 'Por debajo del nivel del mar (0\u00a0m) los números llevan signo −; por encima, signo +.';
	if (context === 'floor') return 'Los sótanos están debajo de la planta 0 y llevan signo −.';
	return 'A la izquierda del 0 van los números negativos (−); a la derecha, los positivos (+).';
}

function hintFor(p: NegativeProblem, mistake: NegativeMistake, support: Support): string {
	const guidedZero = support === 'guided' ? ` ${ZERO_NOTE}` : '';
	switch (mistake) {
		case 'negative:wrong-sign':
			if (p.type === 'change') {
				const target = p.from + p.delta;
				const side = target < 0 ? 'El resultado queda por debajo de 0, así que lleva signo −.' : 'El resultado queda por encima de 0, así que es positivo.';
				return `Fíjate en qué lado del 0 terminas. ${side}${guidedZero}`;
			}
			return `Revisa el signo: ${directionHint(p.context)}`;

		case 'negative:bigger-magnitude':
			if (p.context === 'temp') {
				return 'Con números negativos, cuanto más lejos está del 0, más frío hace y menor es el número. Piensa cuál está más abajo en el termómetro.';
			}
			if (p.context === 'sea') {
				return 'Con números negativos, cuanto más lejos está del 0, más hondo está y menor es el número.';
			}
			if (p.context === 'floor') {
				return 'En los sótanos, cuanto más lejos del 0, más abajo está la planta y menor es el número.';
			}
			return 'A la izquierda del 0, cuanto más lejos está un número del 0, menor es. Compara su posición en la recta.';

		case 'negative:sign-reversed':
			return 'La parte abierta del signo mira siempre al número mayor. En la recta, el número mayor está más a la derecha.';

		case 'negative:order-reversed':
			if (p.type === 'order') {
				return p.dir === 'up'
					? 'Te pido de menor a mayor: empieza por el más pequeño (más a la izquierda o más abajo).'
					: 'Te pido de mayor a menor: empieza por el más grande (más a la derecha o más arriba).';
			}
			break;

		case 'negative:stopped-at-zero':
			if (p.type === 'change') {
				const toZero = Math.abs(p.from);
				const rest = Math.abs(p.delta) - toZero;
				const way = p.delta > 0 ? 'por encima del 0' : 'por debajo del 0';
				return `Al llegar al 0 ya has usado ${unitWord(toZero, p.context)}, pero aún te ${rest === 1 ? 'falta' : 'faltan'} ${unitWord(rest, p.context)} ${way}.`;
			}
			break;

		case 'negative:wrong-direction':
			if (p.type === 'change') {
				return p.delta > 0 ? 'Hay que subir (ir hacia la derecha o hacia arriba), no bajar.' : 'Hay que bajar (ir hacia la izquierda o hacia abajo), no subir.';
			}
			return `Mira cuál está más ${p.type === 'compare' && p.ask === 'more' ? 'arriba o a la derecha' : 'abajo o a la izquierda'}.`;

		case 'negative:off-by-one':
			if (p.type === 'read') {
				return `Casi: revisa bien la rayita donde queda la marca y cuenta de ${p.step} en ${p.step} desde el 0.`;
			}
			if (p.type === 'change') {
				return 'Casi: recuerda no contar el punto de salida. Cuenta solo los saltos que das desde allí.';
			}
			break;
	}

	switch (p.type) {
		case 'read':
			return `Localiza el 0 y cuenta las rayitas de ${p.step} en ${p.step}. ${directionHint(p.context)}`;
		case 'compare':
			return `Imagina los dos números en la recta: el menor está más a la izquierda o más abajo, y el mayor más a la derecha o más arriba.${guidedZero}`;
		case 'order':
			return p.dir === 'up'
				? 'Empieza buscando el número más bajo o más a la izquierda. Luego sigue hacia el más alto.'
				: 'Empieza buscando el número más alto o más a la derecha. Luego sigue hacia el más bajo.';
		case 'change':
			return `Parte de ${formatValue(p.from, p.context)} y cuenta ${unitWord(p.delta, p.context)} ${p.delta > 0 ? 'hacia arriba (o la derecha)' : 'hacia abajo (o la izquierda)'}.${guidedZero}`;
	}
}

export function workedNegative(p: NegativeProblem): string {
	const ans = answerOf(p);
	switch (p.type) {
		case 'read':
			if (p.n === 0) return `La marca está justo en ${describeValue(0, p.context)}.`;
			return `Desde el 0 contamos de ${p.step} en ${p.step}: la marca está en ${describeValue(p.n, p.context)}, es decir, ${formatValue(p.n, p.context)}.`;

		case 'compare': {
			if (p.ask === 'sign') {
				const a = formatValue(p.a, p.context);
				const b = formatValue(p.b, p.context);
				const word = SIGN_WORDS[ans];
				const pos =
					ans === EQ
						? 'Están en el mismo sitio.'
						: ans === LT
							? `${a} está más ${p.context === 'line' ? 'a la izquierda' : 'abajo'} que ${b}.`
							: `${a} está más ${p.context === 'line' ? 'a la derecha' : 'arriba'} que ${b}.`;
				return `${a} ${SIGNS[ans]} ${b}: ${a} es ${word} ${b}. ${pos}`;
			}
			const picked = formatValue(ans, p.context);
			const other = formatValue(ans === p.a ? p.b : p.a, p.context);
			if (p.ask === 'less') {
				return `${picked} es menor que ${other}, porque está más ${p.context === 'line' ? 'a la izquierda' : 'abajo'}.`;
			}
			return `${picked} es mayor que ${other}, porque está más ${p.context === 'line' ? 'a la derecha' : 'arriba'}.`;
		}

		case 'order': {
			const ordered = sorted(p.items, p.dir).map((i) => formatValue(p.items[i], p.context));
			const sep = p.dir === 'up' ? ' < ' : ' > ';
			const label = p.dir === 'up' ? 'De menor a mayor' : 'De mayor a menor';
			return `${label}: ${ordered.join(sep)}.`;
		}

		case 'change': {
			const to = p.from + p.delta;
			const start = formatValue(p.from, p.context);
			const end = formatValue(to, p.context);
			const verb = changeVerb(p.delta, p.context);
			const amt = unitWord(p.delta, p.context);
			if (p.from * to < 0) {
				const toZero = Math.abs(p.from);
				const rest = Math.abs(p.delta) - toZero;
				const zero = formatValue(0, p.context);
				return `Desde ${start}, ${verb} ${unitWord(toZero, p.context)} hasta ${zero} y luego ${unitWord(rest, p.context)} más hasta ${end}.`;
			}
			return `Desde ${start}, al ${verb === 'sube' ? 'subir' : verb === 'baja' ? 'bajar' : verb === 'avanza' ? 'avanzar' : 'retroceder'} ${amt} llegamos a ${end}.`;
		}
	}
}

/** Números negativos (N9): thermometer, sea level, elevator floors, and horizontal number line. */
export const negative: Activity<NegativeProblem, NegativeDemo, null> = {
	id: 'negative',
	mistakes: NEGATIVE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectNegative,
	diagnose: (p, { answer }) => diagnoseNegative(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as NegativeMistake, support),
	worked: workedNegative,
	demoNeedsDone: () => false,
	refuerzo(p) {
		if (p.type === 'read') {
			if (p.context === 'temp') {
				return {
					kind: 'explore',
					text: `Mira el termómetro: la marca queda en ${describeValue(p.n, 'temp')} (${formatValue(p.n, 'temp')}).`,
					widget: { type: 'thermometer', value: p.n, min: p.min, max: p.max, step: p.step }
				};
			}
			if (p.context === 'sea') {
				return {
					kind: 'explore',
					text: `El nivel del mar es 0\u00a0m. Mira dónde queda ${formatValue(p.n, 'sea')}.`,
					widget: { type: 'sea', values: [p.n], min: p.min, max: p.max, step: p.step }
				};
			}
			if (p.context === 'floor') {
				return {
					kind: 'explore',
					text: `La planta baja es 0. Mira dónde queda ${describeValue(p.n, 'floor')}.`,
					widget: { type: 'floor', floor: p.n, min: p.min, max: p.max }
				};
			}
			return {
				kind: 'explore',
				text:
					p.n === 0
						? 'En la recta numérica, el 0 separa los números negativos (−) de los positivos (+).'
						: `En la recta numérica, ${signedInt(p.n)} está ${unitWord(p.n, 'line')} ${p.n < 0 ? 'a la izquierda' : 'a la derecha'} del 0.`,
				widget: { type: 'line', min: p.min, max: p.max, step: p.step, marks: [p.n] }
			};
		}

		if (p.type === 'compare') {
			const b = scaleBounds([p.a, p.b], p.context === 'sea' ? 'sea' : 'line');
			return {
				kind: 'explore',
				text: 'Mira los dos números en la recta: el menor siempre está más a la izquierda.',
				widget: { type: 'line', min: b.min, max: b.max, step: b.step, marks: [p.a, p.b] }
			};
		}

		if (p.type === 'order') {
			const b = scaleBounds(p.items, p.context === 'sea' ? 'sea' : 'line');
			return {
				kind: 'explore',
				text: 'En la recta, los números crecen hacia la derecha: de menor a mayor.',
				widget: { type: 'line', min: b.min, max: b.max, step: b.step, marks: [...p.items].sort((x, y) => x - y) }
			};
		}

		const to = p.from + p.delta;
		const b = scaleBounds([p.from, to], p.context === 'sea' ? 'sea' : 'line');
		return {
			kind: 'explore',
			text: workedNegative(p),
			widget: { type: 'line', min: b.min, max: b.max, step: b.step, jump: { from: p.from, delta: p.delta } }
		};
	},
	checkInText: 'Observa bien los signos + y − y responde.'
};
