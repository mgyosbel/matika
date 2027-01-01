import {
	answerOf,
	cap,
	holds,
	ITEM_NAME,
	itemName,
	OPTION_LETTERS,
	POSITION_MISTAKES,
	relPhrase,
	RELATIONS,
	diagnosePosition,
	isCorrectPosition,
	turnText,
	type Dir,
	type HandSide,
	type PositionMistake,
	type PosProblem,
	type Rel,
	type Route,
	type Scene
} from '$lib/math/position';
import type { IconId } from '$lib/widgets/icons';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: a picture whose things say where they are when tapped (with "izquierda" and
 * "derecha" written under a shelf when `labels`), a child facing us with his hands named, and a
 * route walked one move at a time.
 */
export type PosDemo = { type: 'scene'; scene: Scene; labels?: boolean } | { type: 'hand'; item: IconId; side: HandSide } | { type: 'route'; route: Route };

export type PosStep = Step<PosProblem, PosDemo>;

const ORDER: Rel[] = ['encima', 'debajo', 'dentro', 'fuera', 'delante', 'detras', 'cerca', 'lejos'];

/** Where thing i is, as a sentence: "El libro está encima de la mesa.", "El vaso está a la izquierda del dado." */
export function sayOf(scene: Scene, i: number): string {
	const name = cap(itemName(scene, i));
	if (scene.anchor.kind === 'estanteria') {
		const others = scene.items.map((_, j) => j).filter((j) => j !== i);
		const right = others.filter((j) => holds(scene, i, j, 'izquierda')).sort((a, b) => scene.items[a].x - scene.items[b].x)[0];
		if (right !== undefined) return `${name} está ${relPhrase('izquierda', itemName(scene, right))}.`;
		const left = others.filter((j) => holds(scene, i, j, 'derecha')).sort((a, b) => scene.items[b].x - scene.items[a].x)[0];
		return left !== undefined ? `${name} está ${relPhrase('derecha', itemName(scene, left))}.` : `${name} está en la estantería.`;
	}
	const rel = ORDER.find((r) => holds(scene, i, -1, r));
	return rel ? `${name} está ${relPhrase(rel, itemName(scene, -1))}.` : `${name} está en el suelo.`;
}

const WHY: Partial<Record<Rel, string>> = {
	encima: 'está sobre la mesa, apoyado en ella por arriba',
	debajo: 'está en el suelo, por abajo de la mesa, entre sus patas',
	dentro: 'está metido en la caja: solo asoma por arriba',
	fuera: 'está en el suelo, sin tocar la caja',
	delante: 'tapa un poco el árbol, porque está más cerca de ti',
	detras: 'el árbol lo tapa en parte, porque está más lejos de ti',
	cerca: 'está casi al lado del árbol',
	lejos: 'está al otro lado del dibujo',
	izquierda: 'mirando el dibujo desde donde estás tú, está más hacia tu mano izquierda',
	derecha: 'mirando el dibujo desde donde estás tú, está más hacia tu mano derecha'
};
/** "lo"/"la" fits the thing's gender in the explanations. */
const fix = (text: string, name: string) =>
	name.startsWith('la ')
		? text
				.replace(/metido/, 'metida')
				.replace(/apoyado/, 'apoyada')
				.replace(/\blo\b/, 'la')
		: text;

const FAMILY_HINT: Record<string, string> = {
	encima: 'Encima es sobre la mesa, tocándola por arriba. Debajo es por abajo, entre las patas. Míralo otra vez.',
	dentro: 'Dentro es metido en la caja, y solo asoma por arriba. Fuera es en el suelo, sin tocar la caja. Míralo otra vez.',
	delante: 'Mira desde donde estás tú. Lo que está delante del árbol lo tapa un poco. Lo que está detrás queda tapado en parte por el árbol.',
	cerca: 'Cerca es casi al lado. Lejos es al otro lado del dibujo. Míralo otra vez.'
};
const familyOf = (r: Rel): string => ({ debajo: 'encima', fuera: 'dentro', detras: 'delante', lejos: 'cerca' })[r as string] ?? r;

const LR_HINT =
	'Izquierda y derecha se miran desde donde estás tú, delante del dibujo. Estira las manos: con la izquierda, el pulgar y el índice forman una L.';
const TOWARDS: Record<Dir, string> = { arriba: 'hacia arriba', abajo: 'hacia abajo', derecha: 'hacia tu derecha', izquierda: 'hacia tu izquierda' };

function hintFor(p: PosProblem, mistake: PositionMistake): string {
	switch (mistake) {
		case 'position:left-right':
			return LR_HINT;
		case 'position:opposite': {
			const rel = p.type === 'where' ? RELATIONS[answerOf(p)] : p.type === 'which' ? p.rel : 'encima';
			return FAMILY_HINT[familyOf(rel)] ?? 'Míralo otra vez.';
		}
		case 'position:viewer-view':
			return 'Ojo: el niño nos mira, así que su derecha queda en tu izquierda. Imagina que te das la vuelta y te pones como él.';
		case 'position:wrong-turn':
			return 'Gira como el robot, no como tú: imagina que miras hacia donde apunta su flecha. ¿Hacia qué lado queda su derecha?';
		case 'position:counted-start':
			return 'La casilla de salida no cuenta. «Avanza 3» son 3 saltos, a 3 casillas nuevas.';
		default:
			if (p.type === 'route') return 'Sigue las órdenes una a una con el dedo, desde la casilla de la flecha.';
			if (p.type === 'hand') return 'El niño nos mira de frente. Fíjate en qué mano tiene la cosa.';
			return 'Busca bien dónde está cada cosa en el dibujo.';
	}
}

/** The route, move by move, as the walker sees it. */
function walk(p: Extract<PosProblem, { type: 'route' }>): string {
	const r = p.route;
	let facing = r.facing;
	const parts: string[] = [`El robot sale de la casilla de la flecha, mirando ${TOWARDS[facing]}. La casilla de salida no cuenta.`];
	const DIRS: Dir[] = ['arriba', 'derecha', 'abajo', 'izquierda'];
	for (const m of r.moves) {
		if (m.kind === 'avanza') parts.push(`Avanza ${m.n} ${m.n === 1 ? 'casilla' : 'casillas'} ${TOWARDS[facing]}.`);
		else {
			facing = DIRS[(DIRS.indexOf(facing) + (m.side === 'derecha' ? 1 : 3)) % 4];
			parts.push(`Después ${turnText(m.side).toLowerCase()}: ahora mira ${TOWARDS[facing]}.`);
		}
	}
	parts.push(`Llega a la casilla ${OPTION_LETTERS[answerOf(p)]}.`);
	return parts.join(' ');
}

export function workedPosition(p: PosProblem): string {
	switch (p.type) {
		case 'where': {
			const rel = RELATIONS[answerOf(p)];
			const name = itemName(p.scene, p.item);
			return `${cap(name)} está ${relPhrase(rel, itemName(p.scene, p.ref))}. ${cap(fix(WHY[rel]!, name))}.`;
		}
		case 'which': {
			const name = itemName(p.scene, answerOf(p));
			return `${cap(name)} está ${relPhrase(p.rel, itemName(p.scene, p.ref))}. ${cap(fix(WHY[p.rel]!, name))}.`;
		}
		case 'hand': {
			const hand = p.side === 'izquierda' ? 'derecha' : 'izquierda';
			const name = ITEM_NAME[p.item]!;
			return `El niño nos mira de frente, así que su derecha está en tu izquierda. ${cap(name)} está a tu ${p.side}: ${name.startsWith('la ') ? 'la' : 'lo'} tiene en su mano ${hand}.`;
		}
		case 'route':
			return walk(p);
	}
}

/** Position and orientation (G1). Answers are relation codes (where, hand), thing indices (which) or option letters (route). */
export const position: Activity<PosProblem, PosDemo, null> = {
	id: 'position',
	mistakes: POSITION_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectPosition,
	diagnose: (p, { answer }) => diagnosePosition(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as PositionMistake),
	worked: workedPosition,
	demoNeedsDone: (w) => w.type !== 'hand',
	refuerzo(p) {
		switch (p.type) {
			case 'where':
			case 'which':
				return {
					kind: 'explore',
					text: 'Toca cada cosa y escucha dónde está. Izquierda y derecha, siempre desde donde estás tú.',
					widget: { type: 'scene', scene: p.scene, labels: p.scene.anchor.kind === 'estanteria' }
				};
			case 'hand':
				return {
					kind: 'explore',
					text: 'Este niño nos mira. Su mano derecha queda en tu lado izquierdo, y su izquierda en tu lado derecho.',
					widget: { type: 'hand', item: p.item, side: p.side }
				};
			case 'route':
				return { kind: 'explore', text: 'Mira cómo anda el robot, orden a orden. Pulsa «Siguiente orden».', widget: { type: 'route', route: p.route } };
		}
	},
	checkInText: 'Mira bien el dibujo y responde.'
};
