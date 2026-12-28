/** Topics and Units with their Prerequisites; mirrors docs/curriculum.md. */

export type Topic = { slug: string; name: string };
export type Prerequisite = { unit: string; /** ★: must be Mastered, not just Completed. */ mastered: boolean };
export type UnitInfo = { id: string; code: string; name: string; topic: string; prerequisites: Prerequisite[] };

export const TOPICS: Topic[] = [
	{ slug: 'numeros', name: 'Números' },
	{ slug: 'suma-y-resta', name: 'Suma y resta' },
	{ slug: 'multiplicacion-y-division', name: 'Multiplicación y división' },
	{ slug: 'fracciones-y-decimales', name: 'Fracciones y decimales' },
	{ slug: 'medida', name: 'Medida' },
	{ slug: 'geometria', name: 'Geometría' },
	{ slug: 'patrones-y-algebra', name: 'Patrones y álgebra' },
	{ slug: 'estadistica-y-probabilidad', name: 'Estadística y probabilidad' }
];

// `code: name ← prerequisites` (★ = must be Mastered), in curriculum order per Topic.
const SOURCE: Record<string, string[]> = {
	numeros: [
		'N1: Contar hasta 100',
		'N2: Decenas y unidades ← N1',
		'N3: Comparar y ordenar ← N2',
		'N4: Centenas ← N2★',
		'N5: Millares ← N4★',
		'N6: Redondear y estimar ← N3, N4',
		'N7: Números romanos ← N4',
		'N8: Grandes números ← N5★',
		'N9: Números negativos ← N3, S4'
	],
	'suma-y-resta': [
		'S1: Sumas hasta 10 ← N1',
		'S2: Restas hasta 10 ← S1',
		'S3: Hasta 20, pasando la decena ← S1★, S2',
		'S4: Sumas y restas sin llevar ← S3, N2',
		'S5: Sumas llevando ← S4, N2★',
		'S6: Restas llevando ← S5',
		'S7a: Varias llevadas ← S6★, N4',
		'S7b: Llevar con ceros ← S7a★',
		'S8: Cálculo mental ← S4',
		'S9: Problemas ← S4',
		'S10: Problemas de dos pasos ← S9★, S7a'
	],
	'multiplicacion-y-division': [
		'X1: Grupos iguales ← S4',
		'X2: Tablas del 2, 5 y 10 ← X1, N1',
		'X3: Tablas del 3, 4 y 6 ← X2★',
		'X4: Tablas del 7, 8 y 9 ← X3★',
		'X5: Repartir ← X2',
		'X6: División con resto ← X5, X4',
		'X7: Multiplicar por una cifra ← X4★, S5, N4',
		'X8: Multiplicar por varias cifras ← X7★, N5',
		'X9: Dividir entre una cifra ← X6★, X7, S7a',
		'X10: Dividir entre dos cifras ← X9★, X8',
		'X11: Por 10, 100 y 1000 ← X7, N5',
		'X12: Problemas de multiplicar y dividir ← S9, X5',
		'X13: Múltiplos y divisores ← X6★',
		'X14: Potencias y cuadrados ← X4',
		'X15: Operaciones combinadas ← X7, S7a'
	],
	'fracciones-y-decimales': [
		'F1: Mitad, tercio y cuarto ← X5',
		'F2: Fracciones ← F1',
		'F3: Comparar fracciones ← F2',
		'F4: Fracción de una cantidad ← F2, X5',
		'F5: Fracciones equivalentes ← F3, X13',
		'F6a: Sumar y restar fracciones con igual denominador ← F2',
		'F6b: Sumar y restar fracciones con distinto denominador ← F6a, F5★',
		'F7: Números mixtos ← F6a',
		'F8: Décimas y centésimas ← F2, N5',
		'F9: Comparar y redondear decimales ← F8, N6',
		'F10: Sumar y restar decimales ← F8★, S7b',
		'F11: Multiplicar y dividir decimales ← F10, X9',
		'F12: Porcentajes ← F8, F4',
		'F13: Proporcionalidad ← F12, X12',
		'F14: Multiplicar fracciones ← F6a, F4, X7',
		'F15: Fracciones, decimales y porcentajes ← F12, F5'
	],
	medida: [
		'M1: Medir y comparar ← N1',
		'M2: Longitud ← M1, N2',
		'M3: La hora ← N1',
		'M4: El reloj ← M3, X2',
		'M5: El calendario ← N1',
		'M6: Monedas y billetes ← S4, N3',
		'M7: Pagar y dar la vuelta ← M6, S7a',
		'M8: Masa y capacidad ← M2',
		'M9: Cambio de unidades ← M8, X11',
		'M10: Duración ← M4★, S6',
		'M11: Medidas con decimales ← M9, F8',
		'M12: Superficie ← G11, M11, X11',
		'M13: Sistema sexagesimal ← M10, G7, X7'
	],
	geometria: [
		'G1: Posición y orientación',
		'G2: Figuras planas',
		'G3: Cuerpos geométricos ← G2',
		'G4: Líneas ← G2',
		'G5: Simetría y traslaciones ← G2',
		'G6: Perímetro ← G2, M2, S4',
		'G7: Ángulos ← G4',
		'G8: Polígonos ← G7',
		'G9: Circunferencia y círculo ← G4',
		'G10: Coordenadas ← G1, N3',
		'G11: Área ← G6, X7',
		'G12: Caras, aristas y vértices ← G3, X7'
	],
	'patrones-y-algebra': [
		'P1: Series y patrones ← N1',
		'P2: El número que falta ← S3',
		'P3: Operaciones inversas ← S6, X5',
		'P4: Instrucciones paso a paso ← G1'
	],
	'estadistica-y-probabilidad': [
		'E1: Recoger datos ← N1',
		'E2: Pictogramas y gráficos de barras ← E1, N3',
		'E3: Media, moda y rango ← E2, X9',
		'E4: Seguro, posible, imposible',
		'E5: Más o menos probable ← E4, F2',
		'E6: Gráficos de líneas y de sectores ← E2, F12',
		'E7: Contar posibilidades ← X1, E1'
	]
};

export const UNITS: UnitInfo[] = Object.entries(SOURCE).flatMap(([topic, lines]) =>
	lines.map((line) => {
		const [head, prereqs = ''] = line.split(' ← ');
		const [code, name] = head.split(': ');
		const prerequisites = prereqs
			.split(', ')
			.filter(Boolean)
			.map((p) => ({ unit: p.replace('★', '').toLowerCase(), mastered: p.endsWith('★') }));
		return { id: code.toLowerCase(), code, name, topic, prerequisites };
	})
);

export const unitInfo = (id: string) => UNITS.find((u) => u.id === id);
export const prerequisites = (id: string): Prerequisite[] => unitInfo(id)?.prerequisites ?? [];
export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);
export const topicOf = (unitId: string) => topicBySlug(unitInfo(unitId)?.topic ?? '');
/** A Topic's Units in curriculum order, which respects Prerequisites within the Topic. */
export const unitsOf = (topic: string) => UNITS.filter((u) => u.topic === topic);

/** The Lesson's URL segment: its id without the Unit prefix (s6-l1 → l1). */
export const lessonSlug = (unitId: string, lessonId: string) => lessonId.replace(`${unitId}-`, '');
