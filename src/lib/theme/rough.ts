import rough from 'roughjs';
import type { Options } from 'roughjs/bin/core';

const gen = rough.generator();

export type SketchPath = { d: string; stroke: string; strokeWidth: number; fill?: string };

/** Hand-drawn SVG paths, stable for a given seed so shapes don't wobble on re-render. */
export function sketchRect(x: number, y: number, w: number, h: number, opts: Options = {}): SketchPath[] {
	return gen.toPaths(gen.rectangle(x, y, w, h, { roughness: 1.2, bowing: 1.5, ...opts }));
}

export function sketchLine(x1: number, y1: number, x2: number, y2: number, opts: Options = {}): SketchPath[] {
	return gen.toPaths(gen.line(x1, y1, x2, y2, { roughness: 1.4, ...opts }));
}

export function sketchCircle(cx: number, cy: number, d: number, opts: Options = {}): SketchPath[] {
	return gen.toPaths(gen.circle(cx, cy, d, { roughness: 1, ...opts }));
}

export function sketchPolygon(points: [number, number][], opts: Options = {}): SketchPath[] {
	return gen.toPaths(gen.polygon(points, { roughness: 1.1, ...opts }));
}

export function sketchEllipse(cx: number, cy: number, w: number, h: number, opts: Options = {}): SketchPath[] {
	return gen.toPaths(gen.ellipse(cx, cy, w, h, { roughness: 1, ...opts }));
}

/** Any SVG path data, redrawn by hand. */
export function sketchPath(d: string, opts: Options = {}): SketchPath[] {
	return gen.toPaths(gen.path(d, { roughness: 0.8, ...opts }));
}
