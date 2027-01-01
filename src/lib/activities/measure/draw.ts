import type { IconPart } from '$lib/widgets/icons';
import type { LongThing, TallThing, MeasuringUnit } from '$lib/math/measure';

/**
 * Path data for the M1 pictures, drawn by hand through Rough.js in `Parts.svelte`. Long things lie in a
 * box (x, y, w, h) and must reach exactly from x to x + w, so lengths can be compared fairly.
 */

const INK = 'var(--ink)';
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
const oval = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
/** A rounded box (capsule ends when r = h/2). */
const rounded = (x: number, y: number, w: number, h: number, r: number) =>
	`M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;

export function longThing(t: LongThing, x: number, y: number, w: number, h: number): IconPart[] {
	switch (t) {
		case 'lapiz': {
			const e = h * 0.6;
			const tip = h * 1.1;
			return [
				{ d: rect(x, y, e, h), fill: '#f4a6b8' },
				{ d: rect(x + e, y, w - e - tip, h), fill: '#f5c542' },
				{ d: `M${x + w - tip} ${y} L${x + w} ${y + h / 2} L${x + w - tip} ${y + h} Z`, fill: '#e8c39e' },
				{ d: `M${x + w - tip * 0.3} ${y + h * 0.36} L${x + w} ${y + h / 2} L${x + w - tip * 0.3} ${y + h * 0.64} Z`, fill: INK, solid: true }
			];
		}
		case 'cinta':
			return [
				{
					d: `M${x} ${y} L${x + w} ${y} L${x + w - h * 0.4} ${y + h / 2} L${x + w} ${y + h} L${x} ${y + h} L${x + h * 0.4} ${y + h / 2} Z`,
					fill: '#d62828'
				}
			];
		case 'serpiente':
			return [
				{
					d: `M${x} ${y + h / 2} L${x + h} ${y + h * 0.2} L${x + w - h} ${y + h * 0.2} L${x + w - h} ${y + h * 0.8} L${x + h} ${y + h * 0.8} Z`,
					fill: '#2e9e48'
				},
				{ d: oval(x + w - h / 2, y + h / 2, h / 2, h / 2), fill: '#2e9e48' },
				{ d: oval(x + w - h * 0.35, y + h * 0.35, 1.8, 1.8), fill: INK, solid: true }
			];
		case 'estuche':
			return [
				{ d: rounded(x, y, w, h, h * 0.3), fill: '#7fb3f0' },
				{ d: `M${x + h * 0.3} ${y + h * 0.3} L${x + w - h * 0.3} ${y + h * 0.3}` },
				{ d: oval(x + w - h * 0.6, y + h * 0.55, 2.5, 2.5), fill: INK, solid: true }
			];
		case 'mesa':
			return [
				{ d: `${rect(x + 6, y + h * 0.4, 6, h * 0.6)} ${rect(x + w - 12, y + h * 0.4, 6, h * 0.6)}`, fill: '#c98a4b' },
				{ d: rect(x, y, w, h * 0.4), fill: '#c98a4b' }
			];
		case 'alfombra': {
			const fringe = Array.from({ length: 4 }, (_, i) => {
				const fy = y + (h * (i + 0.5)) / 4;
				return `M${x} ${fy} L${x + 5} ${fy} M${x + w - 5} ${fy} L${x + w} ${fy}`;
			}).join(' ');
			return [{ d: rect(x + 5, y, w - 10, h), fill: '#c45a24' }, { d: rect(x + 10, y + h * 0.25, w - 20, h * 0.5) }, { d: fringe }];
		}
	}
}

/** A thing standing on the floor at y = floor, `w` wide and `h` tall. */
export function tallThing(t: TallThing, x: number, floor: number, w: number, h: number, cube: number): IconPart[] {
	const top = floor - h;
	switch (t) {
		case 'torre':
			return Array.from({ length: Math.round(h / cube) }, (_, i) => ({ d: rect(x, floor - (i + 1) * cube, w, cube), fill: i % 2 ? '#7fb3f0' : '#f5c542' }));
		case 'flor': {
			const r = w * 0.35;
			const cx = x + w / 2;
			return [
				{ d: `M${cx} ${top + 2 * r} L${cx} ${floor - cube}` },
				{ d: `M${x + w * 0.15} ${floor - cube} L${x + w * 0.85} ${floor - cube} L${x + w * 0.75} ${floor} L${x + w * 0.25} ${floor} Z`, fill: '#c45a24' },
				{ d: oval(cx, top + r, r, r), fill: '#f4a6b8' },
				{ d: oval(cx, top + r, r * 0.4, r * 0.4), fill: '#f5b301', solid: true }
			];
		}
		case 'farola': {
			const cx = x + w / 2;
			return [
				{ d: rect(cx - 2, top + cube * 0.8, 4, h - cube * 0.8), fill: INK, solid: true },
				{ d: `M${x + w * 0.2} ${top + cube * 0.8} L${x + w * 0.8} ${top + cube * 0.8} L${x + w * 0.65} ${top} L${x + w * 0.35} ${top} Z`, fill: '#f5c542' },
				{ d: rect(x + w * 0.25, floor - 4, w * 0.5, 4), fill: INK, solid: true }
			];
		}
	}
}

/** One non-standard unit filling the box (x, y, w, h). */
export function unitPart(u: MeasuringUnit, x: number, y: number, w: number, h: number): IconPart[] {
	switch (u) {
		case 'cubito':
			return [{ d: rect(x + 0.5, y, w - 1, h), fill: '#9fd4a8' }];
		case 'clip': {
			const m = h * 0.18;
			return [{ d: rounded(x + 1, y + m, w - 2, h - 2 * m, (h - 2 * m) / 2) }, { d: `M${x + w * 0.25} ${y + h / 2} L${x + w - (h - 2 * m) / 2} ${y + h / 2}` }];
		}
		case 'palmo': {
			const cy = y + h * 0.65;
			const f = h * 0.13;
			return [
				{ d: oval(x + w * 0.14, cy - h * 0.05, w * 0.13, f), fill: '#f4c7a1' },
				{ d: oval(x + w * 0.86, cy - h * 0.05, w * 0.13, f), fill: '#f4c7a1' },
				{
					d: `${oval(x + w * 0.38, y + h * 0.3, f, h * 0.28)} ${oval(x + w * 0.5, y + h * 0.26, f, h * 0.3)} ${oval(x + w * 0.62, y + h * 0.3, f, h * 0.28)}`,
					fill: '#f4c7a1'
				},
				{ d: oval(x + w / 2, cy, w * 0.24, h * 0.32), fill: '#f4c7a1' }
			];
		}
		case 'paso':
			return [
				{ d: oval(x + w * 0.62, y + h / 2, w * 0.36, h * 0.42), fill: '#c9b6e4' },
				{ d: oval(x + w * 0.16, y + h / 2, w * 0.14, h * 0.32), fill: '#c9b6e4' }
			];
	}
}
