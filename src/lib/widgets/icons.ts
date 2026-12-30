/**
 * Simple pictures of everyday things, drawn by hand with Rough.js through `Icon.svelte`. Each is a few
 * outlined parts in a 100×100 box. They differ by outline, not only by fill colour, and are meant to
 * sit next to their name. Data Widgets (tally tables, E1; pictograms and bar charts, E2) and the
 * balanza and containers of Medida (M1) and the cm-or-m Steps of Longitud (M2), the everyday solids of Cuerpos geométricos (G3), the everyday lines of Líneas (G4), the scenes of Posición y orientación (G1) and the pictures folded in Simetría (G5) and the everyday angles of Ángulos (G7) and the everyday circles of Circunferencia y círculo (G9) use them. The G5 pictures use only absolute
 * M, L, C and Z commands, so their symmetry can be checked from the drawing itself.
 */

export const ICON_IDS = [
	'manzana',
	'platano',
	'naranja',
	'pera',
	'vaca',
	'cerdo',
	'gallina',
	'oveja',
	'sol',
	'nube',
	'lluvia',
	'viento',
	'globo',
	'pelota',
	'lapiz',
	'goma',
	'estuche',
	'botella',
	'mochila',
	'vaso',
	'jarra',
	'cubo',
	'cuchara',
	'libro',
	'zapato',
	'clase',
	'autobus',
	'piscina',
	'tren',
	'dado',
	'caja',
	'tienda',
	'tejado',
	'lata',
	'cucurucho',
	'balon',
	'vias',
	'cebra',
	'escalera',
	'tijeras',
	'mariposa',
	'hoja',
	'cara',
	'letra-a',
	'letra-f',
	'letra-l',
	'perro',
	'arbol',
	'nino',
	'reloj',
	'reloj-cinco',
	'reloj-seis',
	'puerta',
	'galleta',
	'huevo',
	'silla',
	'rueda',
	'plato',
	'moneda',
	'piedra',
	'cromo',
	'canica'
] as const;
export type IconId = (typeof ICON_IDS)[number];

/** One part: SVG path data, a fill (hachured unless `solid`), and whether it is a plain stroke. */
export type IconPart = { d: string; fill?: string; solid?: boolean };

/** A dot of radius r at (x, y), as path data. */
const dot = (x: number, y: number, r = 3.5) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
/** An ellipse at (x, y), as path data. */
const oval = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;

const INK = 'var(--ink)';
const eye = (x: number, y: number) => ({ d: dot(x, y), fill: INK, solid: true });
/** A cloud whose flat bottom is at y = 66 − up. */
const cloud = (up = 0) => {
	const y = (n: number) => n - up;
	return `M22 ${y(66)} C8 ${y(66)} 8 ${y(46)} 22 ${y(46)} C22 ${y(30)} 42 ${y(26)} 50 ${y(36)} C56 ${y(24)} 78 ${y(26)} 78 ${y(44)} C92 ${y(44)} 94 ${y(66)} 80 ${y(66)} Z`;
};

/** An ellipse at (x, y) from four absolute curves. */
const ell = (x: number, y: number, rx: number, ry: number) => {
	const [kx, ky] = [rx * 0.55, ry * 0.55];
	return `M${x - rx} ${y} C${x - rx} ${y - ky} ${x - kx} ${y - ry} ${x} ${y - ry} C${x + kx} ${y - ry} ${x + rx} ${y - ky} ${x + rx} ${y} C${x + rx} ${y + ky} ${x + kx} ${y + ry} ${x} ${y + ry} C${x - kx} ${y + ry} ${x - rx} ${y + ky} ${x - rx} ${y} Z`;
};
/** Absolute path data reflected across the upright middle line x = 50. */
const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${100 - Number(x)} ${y}`);
const both = (d: string, fill?: string, solid?: boolean): IconPart[] => [
	{ d, fill, solid },
	{ d: mirror(d), fill, solid }
];

/** A clock face like Hora y reloj's (M3): 12 ticks, the long thin hand at twelve (M50 50 L50 18) and a short, thick hour hand from the centre to (x, y). */
const clock = (x: number, y: number): IconPart[] => {
	const ticks = Array.from({ length: 12 }, (_, i) => {
		const a = (i * Math.PI) / 6;
		const [r1, r2] = [42, i % 3 ? 37 : 34];
		const p = (r: number) => `${Math.round((50 + r * Math.sin(a)) * 10) / 10} ${Math.round((50 - r * Math.cos(a)) * 10) / 10}`;
		return `M${p(r1)} L${p(r2)}`;
	}).join(' ');
	const l = Math.hypot(x - 50, y - 50);
	const [nx, ny] = [(-(y - 50) / l) * 3, ((x - 50) / l) * 3];
	return [
		{ d: ell(50, 50, 46, 46), fill: '#fffdf4', solid: true },
		{ d: ticks },
		{ d: 'M50 50 L50 18' },
		{ d: `M50 50 L${x} ${y}` },
		{ d: `M${50 + nx} ${50 + ny} L${x + nx} ${y + ny} L${x - nx} ${y - ny} L${50 - nx} ${50 - ny} Z`, fill: INK, solid: true },
		{ d: dot(50, 50, 3.5), fill: INK, solid: true }
	];
};

export const ICONS: Record<IconId, IconPart[]> = {
	manzana: [
		{ d: 'M50 32 C36 20 12 26 12 54 C12 80 32 96 50 88 C68 96 88 80 88 54 C88 26 64 20 50 32 Z', fill: '#d62828' },
		{ d: 'M50 32 L54 10' },
		{ d: 'M54 18 C62 6 78 8 80 12 C72 20 62 22 54 18 Z', fill: '#2e9e48' }
	],
	platano: [
		{ d: 'M20 26 C20 70 50 92 88 76 C92 72 90 66 84 66 C54 74 34 56 32 26 C30 18 20 18 20 26 Z', fill: '#f5b301' },
		{ d: 'M24 22 L22 12' }
	],
	naranja: [
		{ d: oval(50, 56, 36, 36), fill: '#f08a24' },
		{ d: 'M50 20 C56 8 72 8 74 12 C66 18 58 22 50 20 Z', fill: '#2e9e48' },
		{ d: `${dot(40, 46, 1.5)} ${dot(60, 52, 1.5)} ${dot(46, 68, 1.5)} ${dot(64, 70, 1.5)}`, fill: INK, solid: true }
	],
	pera: [
		{ d: 'M50 16 C42 16 40 28 40 38 C40 48 22 56 22 72 C22 88 36 96 50 96 C64 96 78 88 78 72 C78 56 60 48 60 38 C60 28 58 16 50 16 Z', fill: '#9cc33a' },
		{ d: 'M50 16 L53 4' }
	],
	vaca: [
		{ d: 'M30 26 C22 22 18 14 20 6 M70 26 C78 22 82 14 80 6' },
		{ d: 'M28 34 C16 28 6 34 8 40 C14 44 24 42 28 40 Z M72 34 C84 28 94 34 92 40 C86 44 76 42 72 40 Z', fill: '#fff' },
		{ d: 'M28 28 C28 18 72 18 72 28 L70 62 L30 62 Z', fill: '#fff' },
		{ d: 'M54 24 C66 22 70 36 62 42 C54 44 50 32 54 24 Z', fill: INK },
		{ d: 'M24 72 C24 56 76 56 76 72 C76 92 24 92 24 72 Z', fill: '#f4a6b8' },
		eye(40, 44),
		eye(60, 48),
		{ d: `${dot(40, 74, 3)} ${dot(60, 74, 3)}`, fill: INK, solid: true }
	],
	cerdo: [
		{ d: 'M24 32 L16 6 L42 22 Z M76 32 L84 6 L58 22 Z', fill: '#f4a6b8' },
		{ d: oval(50, 56, 38, 34), fill: '#f4a6b8' },
		{ d: oval(50, 66, 15, 10), fill: '#fff' },
		{ d: `${dot(44, 66, 2.5)} ${dot(56, 66, 2.5)}`, fill: INK, solid: true },
		eye(36, 46),
		eye(64, 46)
	],
	gallina: [
		{ d: 'M84 54 L96 34 L94 64 Z', fill: '#c45a24' },
		{ d: oval(56, 62, 32, 22), fill: '#fff' },
		{ d: oval(32, 36, 13, 13), fill: '#fff' },
		{ d: 'M24 26 C22 14 30 14 32 20 C34 10 42 12 42 24 Z', fill: '#d62828' },
		{ d: 'M20 34 L6 38 L20 42 Z', fill: '#f5b301', solid: true },
		{ d: 'M48 84 L46 96 M64 84 L66 96' },
		eye(30, 34)
	],
	oveja: [
		{ d: 'M38 70 L38 92 M50 72 L50 94 M64 70 L64 92 M74 66 L76 88' },
		{
			d: 'M28 48 C20 38 32 28 40 34 C44 24 60 24 64 32 C72 26 86 32 82 42 C92 46 90 60 80 62 C80 72 66 74 60 68 C52 76 38 72 38 64 C26 66 20 54 28 48 Z',
			fill: '#fff'
		},
		{ d: oval(18, 50, 11, 14), fill: INK },
		{ d: dot(15, 46, 2.5), fill: '#fff', solid: true }
	],
	sol: [
		{ d: oval(50, 50, 22, 22), fill: '#f5b301' },
		{
			d: Array.from({ length: 8 }, (_, i) => {
				const a = (i * Math.PI) / 4;
				const [c, s] = [Math.cos(a), Math.sin(a)];
				return `M${(50 + 30 * c).toFixed(1)} ${(50 + 30 * s).toFixed(1)} L${(50 + 44 * c).toFixed(1)} ${(50 + 44 * s).toFixed(1)}`;
			}).join(' ')
		}
	],
	nube: [{ d: cloud(), fill: '#b9c4d4' }],
	lluvia: [
		{ d: cloud(14), fill: '#b9c4d4' },
		{ d: 'M30 64 L24 80 M50 64 L44 84 M70 64 L64 80' },
		{ d: `${dot(24, 92, 3)} ${dot(44, 96, 3)} ${dot(64, 92, 3)}`, fill: '#1f5fd6', solid: true }
	],
	viento: [{ d: 'M8 34 L60 34 C74 34 74 14 60 16 C54 18 54 24 56 26 M8 52 L78 52 C94 52 92 76 78 74 C72 72 70 66 72 64 M8 70 L42 70' }],
	globo: [
		{ d: oval(50, 38, 28, 34), fill: '#d62828' },
		{ d: 'M46 72 L54 72 L50 78 Z', fill: '#d62828', solid: true },
		{ d: 'M50 78 C42 86 58 90 50 98' }
	],
	pelota: [
		{ d: oval(50, 50, 42, 42), fill: '#fff' },
		{ d: 'M50 8 C30 28 30 72 50 92 C38 72 38 28 50 8 Z', fill: '#1f5fd6' },
		{ d: 'M50 8 C70 28 70 72 50 92 C62 72 62 28 50 8 Z', fill: '#f5b301' }
	],
	lapiz: [
		{ d: 'M24 70 L70 24 L82 36 L36 82 Z', fill: '#f5c542' },
		{ d: 'M24 70 L12 94 L36 82 Z', fill: '#e8c39e' },
		{ d: 'M15 88 L12 94 L18 91 Z', fill: INK, solid: true },
		{ d: 'M70 24 L78 16 L90 28 L82 36 Z', fill: '#f4a6b8' }
	],
	goma: [
		{ d: 'M14 40 L54 40 L54 72 L14 72 Z', fill: '#f4a6b8' },
		{ d: 'M54 40 L86 40 L86 72 L54 72 Z', fill: '#1f5fd6' }
	],
	estuche: [
		{ d: 'M10 40 C10 28 90 28 90 40 L90 74 C90 86 10 86 10 74 Z', fill: '#7fb3f0' },
		{ d: 'M14 44 C40 38 60 38 86 44' },
		{ d: dot(70, 50, 4), fill: INK, solid: true }
	],
	botella: [
		{ d: 'M38 4 L62 4 L62 14 L38 14 Z', fill: '#1f5fd6', solid: true },
		{ d: 'M42 14 L58 14 L58 22 C58 28 68 30 68 40 L68 90 C68 98 32 98 32 90 L32 40 C32 30 42 28 42 22 Z', fill: '#bfe3f5' },
		{ d: 'M32 54 L68 54 L68 72 L32 72 Z', fill: '#fff' }
	],
	mochila: [
		{ d: 'M38 20 C38 4 62 4 62 20' },
		{ d: 'M20 32 C20 16 80 16 80 32 L80 88 C80 96 20 96 20 88 Z', fill: '#2e9e48' },
		{ d: 'M30 58 L70 58 L70 86 L30 86 Z', fill: '#f5b301' },
		{ d: 'M30 66 L70 66' }
	],
	vaso: [
		{ d: 'M26 14 L74 14 L66 92 L34 92 Z', fill: '#fff' },
		{ d: 'M29 40 L71 40 L66 92 L34 92 Z', fill: '#7fb3f0' }
	],
	jarra: [
		{ d: 'M72 38 C94 38 94 76 72 78' },
		{ d: 'M18 24 L74 24 L74 92 L26 92 L26 34 Z', fill: '#fff' },
		{ d: 'M26 48 L74 48 L74 92 L26 92 Z', fill: '#7fb3f0' }
	],
	cubo: [
		{ d: 'M8 46 C8 8 92 8 92 46' },
		{ d: 'M6 46 L94 46 L82 94 L18 94 Z', fill: '#f5c542' },
		{ d: 'M6 46 C30 54 70 54 94 46' }
	],
	cuchara: [
		{ d: oval(50, 26, 13, 22), fill: '#c8ccd4' },
		{ d: 'M47 47 L53 47 L56 92 C56 97 44 97 44 92 Z', fill: '#c8ccd4' }
	],
	libro: [
		{ d: 'M18 12 L80 12 L80 88 L18 88 Z', fill: '#d62828' },
		{ d: 'M80 16 L88 20 L88 92 L24 92 L18 88 L80 88 Z', fill: '#fff' },
		{ d: 'M30 30 L68 30 M30 42 L60 42' }
	],
	zapato: [
		{ d: 'M8 46 L40 46 C48 60 70 60 88 66 C96 70 96 82 88 82 L8 82 Z', fill: '#1f5fd6' },
		{ d: 'M8 82 L92 82 L92 90 L8 90 Z', fill: '#fff' },
		{ d: 'M44 54 L50 48 M54 58 L60 52' }
	],
	clase: [
		{ d: 'M8 12 L92 12 L92 56 L8 56 Z', fill: '#2e6b4a', solid: true },
		{ d: 'M18 26 L46 26 M18 38 L60 38' },
		{ d: 'M14 72 L46 72 L46 78 L14 78 Z M54 72 L86 72 L86 78 L54 78 Z', fill: '#c98a4b' },
		{ d: 'M18 78 L18 94 M42 78 L42 94 M58 78 L58 94 M82 78 L82 94' }
	],
	autobus: [
		{ d: 'M6 24 L88 24 C94 24 96 30 96 36 L96 76 L6 76 Z', fill: '#f5c542' },
		{ d: 'M14 34 L32 34 L32 50 L14 50 Z M40 34 L58 34 L58 50 L40 50 Z M66 34 L86 34 L86 50 L66 50 Z', fill: '#bfe3f5' },
		{ d: oval(26, 80, 9, 9), fill: INK, solid: true },
		{ d: oval(76, 80, 9, 9), fill: INK, solid: true }
	],
	piscina: [
		{ d: 'M6 40 L94 40 L94 90 L6 90 Z', fill: '#7fb3f0' },
		{ d: 'M12 58 C24 52 36 64 50 58 C64 52 76 64 88 58 M12 74 C24 68 36 80 50 74 C64 68 76 80 88 74' },
		{ d: 'M76 40 L76 14 C76 6 86 6 86 14 M84 40 L84 22 M76 26 L84 26 M76 34 L84 34' }
	],
	tren: [
		{ d: 'M4 30 L40 30 L40 74 L4 74 Z', fill: '#d62828' },
		{ d: 'M46 38 L96 38 L96 74 L46 74 Z', fill: '#2e9e48' },
		{ d: 'M10 38 L34 38 L34 52 L10 52 Z', fill: '#bfe3f5' },
		{ d: 'M40 66 L46 66' },
		{ d: `${oval(14, 80, 6, 6)} ${oval(30, 80, 6, 6)} ${oval(58, 80, 6, 6)} ${oval(84, 80, 6, 6)}`, fill: INK, solid: true },
		{ d: 'M0 88 L100 88' }
	],
	dado: [
		{ d: 'M14 36 L64 36 L64 88 L14 88 Z', fill: '#fff', solid: true },
		{ d: 'M14 36 L36 14 L86 14 L64 36 Z', fill: '#e8e8e8', solid: true },
		{ d: 'M64 36 L86 14 L86 66 L64 88 Z', fill: '#d0d0d0', solid: true },
		{ d: `${dot(26, 48, 4)} ${dot(39, 62, 4)} ${dot(52, 76, 4)} ${dot(50, 25, 3.5)} ${dot(75, 40, 3)} ${dot(75, 62, 3)}`, fill: INK, solid: true }
	],
	caja: [
		{ d: 'M6 44 L70 44 L70 88 L6 88 Z', fill: '#c98a4b', solid: true },
		{ d: 'M6 44 L30 24 L94 24 L70 44 Z', fill: '#e0a868', solid: true },
		{ d: 'M70 44 L94 24 L94 68 L70 88 Z', fill: '#a86d35', solid: true },
		{ d: 'M18 34 L82 34' },
		{ d: 'M22 58 L54 58 L54 72 L22 72 Z', fill: '#fff', solid: true }
	],
	tienda: [
		{ d: 'M4 86 L30 30 L56 86 Z', fill: '#2e9e48', solid: true },
		{ d: 'M30 30 L76 12 L96 66 L56 86 Z', fill: '#57b86a', solid: true },
		{ d: 'M30 50 L22 86 L38 86 Z', fill: INK, solid: true }
	],
	tejado: [
		{ d: 'M22 52 L54 52 L54 96 L22 96 Z', fill: '#f2e2c4', solid: true },
		{ d: 'M54 52 L72 40 L72 84 L54 96 Z', fill: '#dcc49c', solid: true },
		{ d: 'M18 54 L50 4 L58 54 Z', fill: '#d0502e', solid: true },
		{ d: 'M50 4 L58 54 L78 40 Z', fill: '#a83a20', solid: true },
		{ d: 'M32 66 L44 66 L44 80 L32 80 Z', fill: '#7fb3f0', solid: true }
	],
	lata: [
		{ d: 'M24 18 L24 86 C24 98 76 98 76 86 L76 18 Z', fill: '#d62828', solid: true },
		{ d: oval(50, 18, 26, 8), fill: '#c8ccd4', solid: true },
		{ d: 'M46 16 L58 16' },
		{ d: 'M24 44 C24 54 76 54 76 44 M24 66 C24 76 76 76 76 66' }
	],
	cucurucho: [
		{ d: 'M22 42 L50 96 L78 42 Z', fill: '#e0a868', solid: true },
		{ d: 'M32 56 L66 56 M40 72 L60 72 M36 46 L58 86 M64 46 L44 86' },
		{ d: 'M20 42 C14 16 40 4 50 14 C60 4 86 16 80 42 Z', fill: '#f4a6b8', solid: true },
		{ d: oval(50, 42, 30, 6), fill: '#f4a6b8', solid: true }
	],
	balon: [
		{ d: oval(50, 50, 42, 42), fill: '#fff', solid: true },
		{ d: 'M50 34 L64 44 L58 60 L42 60 L36 44 Z', fill: INK, solid: true },
		{ d: 'M50 34 L50 10 M64 44 L88 38 M58 60 L72 82 M42 60 L28 82 M36 44 L12 38' }
	],
	vias: [
		{ d: 'M2 82 L60 82 L58 90 L0 90 Z M12 62 L70 62 L68 70 L10 70 Z M22 42 L80 42 L78 50 L20 50 Z M32 22 L90 22 L88 30 L30 30 Z', fill: '#8a5a2b' },
		{ d: 'M4 96 L52 6 L57 6 L9 96 Z M44 96 L92 6 L97 6 L49 96 Z', fill: '#666', solid: true }
	],
	cebra: [
		{ d: 'M2 20 L98 20 L98 80 L2 80 Z', fill: '#888', solid: true },
		{ d: 'M8 76 L24 24 L34 24 L18 76 Z M30 76 L46 24 L56 24 L40 76 Z M52 76 L68 24 L78 24 L62 76 Z M74 76 L90 24 L96 24 L96 30 L84 76 Z', fill: '#fff', solid: true }
	],
	escalera: [
		{ d: 'M14 96 L40 4 M50 96 L76 4' },
		{ d: 'M20 76 L56 76 M26 54 L62 54 M32 32 L68 32 M37 12 L73 12', fill: '#c45a24' }
	],
	tijeras: [
		{ d: 'M30 58 L96 18 L34 66 Z', fill: '#bbb', solid: true },
		{ d: 'M30 42 L96 80 L34 34 Z', fill: '#bbb', solid: true },
		{ d: `${oval(18, 70, 12, 9)} ${oval(18, 30, 12, 9)}`, fill: '#d62828' },
		{ d: dot(36, 50, 3), fill: INK, solid: true }
	],
	mariposa: [
		...both('M46 40 C30 8 6 12 10 34 C12 48 30 52 46 50 Z', '#f08a24'),
		...both('M46 56 C28 58 14 70 22 84 C30 94 42 84 46 66 Z', '#f5b301'),
		...both('M48 24 C44 14 40 10 34 8'),
		{ d: ell(50, 54, 5, 30), fill: '#5a3a1a', solid: true }
	],
	hoja: [
		{ d: 'M50 8 C78 24 82 62 50 84 C18 62 22 24 50 8 Z', fill: '#2e9e48' },
		{ d: 'M50 14 L50 96' },
		...both('M50 40 L34 28'),
		...both('M50 60 L32 48')
	],
	cara: [
		{ d: ell(50, 50, 42, 42), fill: '#f5c99b', solid: true },
		...both(ell(35, 40, 5, 5), 'var(--ink)', true),
		{ d: 'M30 62 C40 76 60 76 70 62' }
	],
	'letra-a': [
		{ d: 'M50 6 L84 94 L66 94 L58 72 L42 72 L34 94 L16 94 Z', fill: '#4a7bd0', solid: true },
		{ d: 'M50 34 L56 56 L44 56 Z', fill: '#fff', solid: true }
	],
	'letra-f': [{ d: 'M24 6 L80 6 L80 24 L42 24 L42 42 L70 42 L70 58 L42 58 L42 94 L24 94 Z', fill: '#4a7bd0', solid: true }],
	'letra-l': [{ d: 'M28 6 L46 6 L46 76 L78 76 L78 94 L28 94 Z', fill: '#4a7bd0', solid: true }],
	perro: [
		{ d: 'M22 30 C10 30 8 52 16 56 C22 52 24 40 22 30 Z M60 30 C72 30 74 52 66 56 C60 52 58 40 60 30 Z', fill: '#8a5a2b', solid: true },
		{ d: 'M22 30 C22 18 60 18 60 30 L58 52 C54 62 28 62 24 52 Z', fill: '#e0a868', solid: true },
		{ d: 'M44 58 L84 58 C92 58 92 84 84 84 L46 84 Z', fill: '#e0a868', solid: true },
		{ d: 'M50 84 L50 96 M62 84 L62 96 M74 84 L74 96 M84 84 L84 96 M88 62 C96 56 96 48 92 44' },
		eye(34, 38),
		eye(48, 38),
		{ d: dot(41, 50, 4), fill: INK, solid: true }
	],
	arbol: [
		{ d: 'M42 62 L58 62 L60 98 L40 98 Z', fill: '#8a5a2b', solid: true },
		{ d: 'M50 4 C70 4 84 16 82 32 C96 40 92 64 74 66 C66 76 34 76 26 66 C8 64 4 40 18 32 C16 16 30 4 50 4 Z', fill: '#2e9e48', solid: true }
	],
	nino: [
		{ d: oval(50, 20, 15, 16), fill: '#f2d2b0', solid: true },
		{ d: 'M35 16 C36 2 64 2 65 16 C58 10 42 10 35 16 Z', fill: '#5a3a1a', solid: true },
		{ d: `${dot(44, 19, 1.8)} ${dot(56, 19, 1.8)}`, fill: INK, solid: true },
		{ d: 'M45 27 C48 29 52 29 55 27' },
		{ d: 'M34 40 L66 40 L64 70 L36 70 Z', fill: '#1f5fd6', solid: true },
		{ d: 'M34 42 L16 64 M66 42 L84 64' },
		{ d: 'M36 70 L34 74 L42 96 M64 70 L66 74 L58 96' }
	],
	reloj: clock(74, 50),
	'reloj-cinco': clock(62, 70.785),
	'reloj-seis': clock(50, 74),
	puerta: [
		{ d: 'M4 70 L30 70 M78 70 L98 70' },
		{ d: 'M30 70 L30 20' },
		{ d: 'M27 70 L27 20 L31 20 L31 70 Z', fill: '#c45a24' },
		{ d: 'M30 20 C56 20 78 42 78 70' }
	],
	galleta: [
		{ d: oval(50, 50, 40, 40), fill: '#d9a35b' },
		{ d: `${dot(36, 36, 5)} ${dot(62, 40, 5)} ${dot(44, 64, 5)} ${dot(66, 62, 4)}`, fill: '#5a3a1a', solid: true }
	],
	huevo: [{ d: 'M50 6 C20 6 8 52 10 66 C12 88 32 96 50 96 C68 96 88 88 90 66 C92 52 80 6 50 6 Z', fill: '#d9a35b' }],
	piedra: [
		{ d: 'M14 80 C6 64 18 38 40 32 C62 26 88 40 92 62 C96 82 74 90 50 90 C30 90 18 88 14 80 Z', fill: '#8d8f96' },
		{ d: 'M36 50 L46 56 M62 46 L70 52' }
	],
	silla: [
		{ d: 'M28 8 L36 8 L36 54 L28 54 Z', fill: '#b5651d', solid: true },
		{ d: 'M28 50 L76 50 L76 60 L28 60 Z', fill: '#b5651d' },
		{ d: 'M30 60 L30 94 M74 60 L74 94 M36 14 L36 48' }
	],
	rueda: [
		{ d: ell(50, 50, 46, 46), fill: '#3a3a3a', solid: true },
		{ d: ell(50, 50, 30, 30), fill: '#d9d9d9', solid: true },
		{ d: 'M50 20 L50 80 M20 50 L80 50 M29 29 L71 71 M71 29 L29 71' },
		{ d: dot(50, 50, 6), fill: INK, solid: true }
	],
	plato: [
		{ d: ell(50, 50, 46, 46), fill: '#f4f4f4', solid: true },
		{ d: ell(50, 50, 30, 30), fill: '#cfe3f5' }
	],
	moneda: [
		{ d: ell(50, 50, 40, 40), fill: '#e0b23a', solid: true },
		{ d: ell(50, 50, 32, 32) },
		{ d: 'M44 42 L52 36 L52 64 M44 64 L60 64' }
	],
	cromo: [
		{ d: 'M18 10 L82 10 L82 90 L18 90 Z', fill: '#fffdf7', solid: true },
		{ d: 'M26 20 L74 20 L74 66 L26 66 Z', fill: '#cfe3ff' },
		{ d: 'M50 28 L55 40 L68 41 L58 49 L61 61 L50 54 L39 61 L42 49 L32 41 L45 40 Z', fill: '#f5b301', solid: true },
		{ d: 'M30 76 L70 76' }
	],
	canica: [
		{ d: ell(50, 50, 38, 38), fill: '#7fb3f0', solid: true },
		{ d: 'M24 38 C36 26 56 30 62 46 C68 62 56 76 42 74 C34 72 30 62 36 52 C42 44 54 44 60 54', fill: '#1f5fd6' },
		{ d: ell(34, 30, 8, 6), fill: '#fff', solid: true }
	]
};
