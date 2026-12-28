import type { SolidDraw } from '$lib/math/solids';

/**
 * A solid as flat drawing parts, in an oblique view (the front face is drawn true, depth goes
 * up and to the right, or to the left when mirrored) and fitted to a box of ±100·size.
 * Hidden edges are dashed; the face of a face problem is marked.
 */

type Pt = [number, number];
export type Part =
	| { type: 'poly'; pts: Pt[]; face: boolean }
	| { type: 'line'; a: Pt; b: Pt; dashed: boolean }
	/** An elliptic arc from angle t0 to t1 (radians, screen angles, clockwise from +x). */
	| { type: 'arc'; c: Pt; rx: number; ry: number; t0: number; t1: number; dashed: boolean }
	/** A filled region: an outline only for the fill, or the marked face. */
	| { type: 'fill'; d: string; face: boolean };

type V3 = [number, number, number];
const C = 0.38;
/** Screen point of a 3D point: x right, y up, z away from us. */
const project = ([x, y, z]: V3): Pt => [x + C * z, -(y + C * z)];
/** Points along d project to the same screen point; a face is seen when its outward normal points against it. */
const VIEW: V3 = [-C, -C, 1];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A convex polyhedron: its edges dashed where both faces meeting there are hidden, its seen faces filled. */
export function polyhedron(verts: V3[], faces: number[][], marked = -1): Part[] {
	const centre = verts.reduce<V3>((s, v) => [s[0] + v[0] / verts.length, s[1] + v[1] / verts.length, s[2] + v[2] / verts.length], [0, 0, 0]);
	const seen = faces.map((f) => {
		let n = cross(sub(verts[f[1]], verts[f[0]]), sub(verts[f[2]], verts[f[0]]));
		if (dot(n, sub(verts[f[0]], centre)) < 0) n = [-n[0], -n[1], -n[2]];
		return dot(n, VIEW) < 0;
	});
	const edges = new Map<string, { a: number; b: number; seen: boolean }>();
	faces.forEach((f, i) =>
		f.forEach((a, j) => {
			const b = f[(j + 1) % f.length];
			const key = a < b ? `${a}-${b}` : `${b}-${a}`;
			const e = edges.get(key) ?? { a, b, seen: false };
			e.seen ||= seen[i];
			edges.set(key, e);
		})
	);
	const p = verts.map(project);
	return [
		...faces.flatMap((f, i): Part[] => (seen[i] ? [{ type: 'poly', pts: f.map((v) => p[v]), face: i === marked }] : [])),
		...[...edges.values()].map((e): Part => ({ type: 'line', a: p[e.a], b: p[e.b], dashed: !e.seen }))
	];
}

const box = (w: number, h: number, d: number, mark: boolean): Part[] =>
	polyhedron(
		[[0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0], [0, 0, d], [w, 0, d], [w, h, d], [0, h, d]],
		[[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]],
		mark ? 0 : -1
	);

const ellipse = (c: Pt, rx: number, ry: number, t0: number, t1: number, dashed: boolean): Part => ({ type: 'arc', c, rx, ry, t0, t1, dashed });
const PI = Math.PI;

/** The drawing parts of a solid, in model units (not yet fitted). */
function model(s: SolidDraw, mark: boolean): Part[] {
	const h = s.ratio;
	switch (s.kind) {
		case 'cubo':
			return box(1, 1, 1, mark);
		case 'prisma':
			if (s.base !== 'triangulo') return box(1, h, 0.75, mark);
			return s.lying
				? polyhedron(
						[[0, 0, 0], [1, 0, 0], [0.5, h * 0.85, 0], [0, 0, 1.3], [1, 0, 1.3], [0.5, h * 0.85, 1.3]],
						[[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]],
						mark ? 0 : -1
					)
				: polyhedron(
						[[0, 0, 0], [1, 0, 0], [0.5, 0, 0.9], [0, h, 0], [1, h, 0], [0.5, h, 0.9]],
						[[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]]
					);
		case 'piramide':
			return polyhedron(
				[[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], [0.5, h, 0.5]],
				[[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]],
				mark ? 1 : -1
			);
		case 'esfera':
			return [
				{ type: 'fill', d: arcPath([0, 0], 0.5, 0.5, 0, 2 * PI), face: false },
				ellipse([0, 0], 0.5, 0.5, 0, 2 * PI, false),
				ellipse([0, 0], 0.5, 0.15, 0, PI, false),
				ellipse([0, 0], 0.5, 0.15, PI, 2 * PI, true)
			];
		case 'cilindro': {
			const r = 0.5;
			if (s.lying) {
				// Axis going away from us: the front circle is drawn true, the back one shifted up and right.
				const L = 1.1 * h;
				const b: Pt = [C * L, -C * L];
				// The sides touch both circles where the radius is square to the axis: lower right and upper left.
				const u = Math.SQRT1_2 * r;
				return [
					{
						type: 'fill',
						d: `M${-u} ${-u} L${b[0] - u} ${b[1] - u} A${r} ${r} 0 0 1 ${b[0] + u} ${b[1] + u} L${u} ${u} A${r} ${r} 0 0 1 ${-u} ${-u} Z`,
						face: false
					},
					{ type: 'fill', d: arcPath([0, 0], r, r, 0, 2 * PI), face: mark },
					ellipse(b, r, r, -3 * PI / 4, PI / 4, false),
					ellipse(b, r, r, PI / 4, 5 * PI / 4, true),
					{ type: 'line', a: [-u, -u], b: [b[0] - u, b[1] - u], dashed: false },
					{ type: 'line', a: [u, u], b: [b[0] + u, b[1] + u], dashed: false },
					ellipse([0, 0], r, r, 0, 2 * PI, false)
				];
			}
			const ry = 0.16;
			const top = -h / 2;
			const bot = h / 2;
			return [
				{ type: 'fill', d: `M${-r} ${top} L${-r} ${bot} A${r} ${ry} 0 0 0 ${r} ${bot} L${r} ${top} A${r} ${ry} 0 0 0 ${-r} ${top} Z`, face: false },
				{ type: 'fill', d: arcPath([0, top], r, ry, 0, 2 * PI), face: mark },
				ellipse([0, top], r, ry, 0, 2 * PI, false),
				ellipse([0, bot], r, ry, 0, PI, false),
				ellipse([0, bot], r, ry, PI, 2 * PI, true),
				{ type: 'line', a: [-r, top], b: [-r, bot], dashed: false },
				{ type: 'line', a: [r, top], b: [r, bot], dashed: false }
			];
		}
		case 'cono': {
			const r = 0.5;
			const ry = 0.16;
			const base = s.down ? -h / 2 : h / 2;
			const tip = -base;
			const parts: Part[] = [
				{
					type: 'fill',
					d: s.down
						? `M${-r} ${base} L0 ${tip} L${r} ${base} A${r} ${ry} 0 0 0 ${-r} ${base} Z`
						: `M${-r} ${base} L0 ${tip} L${r} ${base} A${r} ${ry} 0 0 1 ${-r} ${base} Z`,
					face: false
				},
				{ type: 'line', a: [-r, base], b: [0, tip], dashed: false },
				{ type: 'line', a: [r, base], b: [0, tip], dashed: false }
			];
			if (s.down) return [...parts, { type: 'fill', d: arcPath([0, base], r, ry, 0, 2 * PI), face: mark }, ellipse([0, base], r, ry, 0, 2 * PI, false)];
			return [...parts, ellipse([0, base], r, ry, 0, PI, false), ellipse([0, base], r, ry, PI, 2 * PI, true)];
		}
	}
}

const at = (c: Pt, rx: number, ry: number, t: number): Pt => [c[0] + rx * Math.cos(t), c[1] + ry * Math.sin(t)];

/** SVG path data for an elliptic arc, split so each piece is under half a turn. */
export function arcPath(c: Pt, rx: number, ry: number, t0: number, t1: number): string {
	const n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / (PI * 0.9)));
	const [x0, y0] = at(c, rx, ry, t0);
	let d = `M${r2(x0)} ${r2(y0)}`;
	for (let i = 1; i <= n; i++) {
		const [x, y] = at(c, rx, ry, t0 + ((t1 - t0) * i) / n);
		d += ` A${r2(rx)} ${r2(ry)} 0 0 ${t1 > t0 ? 1 : 0} ${r2(x)} ${r2(y)}`;
	}
	return t1 - t0 >= 2 * PI - 1e-9 ? `${d} Z` : d;
}
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Every point (and ellipse extreme) a part reaches, to fit the drawing. */
function reach(p: Part): Pt[] {
	switch (p.type) {
		case 'poly':
			return p.pts;
		case 'line':
			return [p.a, p.b];
		case 'arc':
			return [[p.c[0] - p.rx, p.c[1] - p.ry], [p.c[0] + p.rx, p.c[1] + p.ry]];
		case 'fill':
			return [];
	}
}

const mapPath = (d: string, f: (p: Pt) => Pt, k: number, flip: boolean) =>
	d.replace(/([MLA])([^MLAZ]*)/g, (_, cmd: string, args: string) => {
		const n = args.trim().split(/[ ,]+/).map(Number);
		if (cmd === 'A') {
			const [x, y] = f([n[5], n[6]]);
			const sweep = flip ? 1 - n[4] : n[4];
			return `A${r2(n[0] * k)} ${r2(n[1] * k)} 0 0 ${sweep} ${r2(x)} ${r2(y)} `;
		}
		const [x, y] = f([n[0], n[1]]);
		return `${cmd}${r2(x)} ${r2(y)} `;
	});

/** The parts of a drawn solid, fitted to ±100·size around 0 and mirrored if asked. `mark` colours the face of a face problem. */
export function solidParts(s: SolidDraw, mark = false): Part[] {
	const parts = model(s, mark);
	const pts = parts.flatMap(reach);
	const xs = pts.map((p) => p[0]);
	const ys = pts.map((p) => p[1]);
	const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	const k = (200 * s.size) / Math.max(x1 - x0, y1 - y0);
	const sx = s.mirror ? -1 : 1;
	const f = ([x, y]: Pt): Pt => [sx * (x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k];
	return parts.map((p): Part => {
		switch (p.type) {
			case 'poly':
				return { ...p, pts: p.pts.map(f) };
			case 'line':
				return { ...p, a: f(p.a), b: f(p.b) };
			case 'arc':
				return s.mirror
					? { ...p, c: f(p.c), rx: p.rx * k, ry: p.ry * k, t0: PI - p.t1, t1: PI - p.t0 }
					: { ...p, c: f(p.c), rx: p.rx * k, ry: p.ry * k };
			case 'fill':
				return { ...p, d: mapPath(p.d, f, k, s.mirror) };
		}
	});
}
