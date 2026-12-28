/**
 * Simple pictures of everyday things, drawn by hand with Rough.js through `Icon.svelte`. Each is a few
 * outlined parts in a 100×100 box. They differ by outline, not only by fill colour, and are meant to
 * sit next to their name. Data Widgets (tally tables, E1) use them; pictograms can reuse them.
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
	'viento'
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
	viento: [{ d: 'M8 34 L60 34 C74 34 74 14 60 16 C54 18 54 24 56 26 M8 52 L78 52 C94 52 92 76 78 74 C72 72 70 66 72 64 M8 70 L42 70' }]
};
