import { between, rng } from "./random";

/**
 * Angles (G7): an angle is the turn between two rays (its sides) from a vertex, not the length of
 * its sides. Every class shown is measured from the drawn points, never typed by hand, and only
 * clear angles are shown: agudo 20–70°, recto 90°, obtuso 110–160°, llano 180°. Pictures live in a
 * 200×200 box centred on 0 (every coordinate within ±100), all at the same scale, so two pictures
 * side by side compare honestly. Measuring with a protractor is left for later Units (G8, M13).
 */

/** Kinds of angle, smallest first: the index is the answer. */
export const ANGLE_KINDS = ["agudo", "recto", "obtuso", "llano"] as const;
export type AngleKind = (typeof ANGLE_KINDS)[number];

export type Pt = [number, number];

/** A drawn angle: its opening in degrees, the turn of its first side, and how long each side is. */
export type Ang = { deg: number; rot: number; a: number; b: number };

/** Plane shapes whose corners are looked at, drawn at any turn. */
export const ANGLE_SHAPES = [
  "rectangulo",
  "rombo",
  "trapecio",
  "triangulo-recto",
  "triangulo-obtuso",
] as const;
export type AngleShape = { kind: (typeof ANGLE_SHAPES)[number]; rot: number };

/**
 * Everyday things with an angle to look at. The vertex and a point on each side are taken from the
 * drawing in icons.ts (its 100×100 box), so the class is measured from the picture itself.
 */
export const ANGLE_OBJECTS = {
  tijeras: {
    name: "unas tijeras abiertas",
    parts: "las dos hojas",
    v: [36, 50],
    a: [96, 18],
    b: [96, 80],
  },
  puerta: {
    name: "una puerta abierta, vista desde arriba",
    parts: "la puerta y la pared",
    v: [30, 70],
    a: [4, 70],
    b: [30, 20],
  },
  reloj: {
    name: "un reloj a las tres",
    parts: "las dos agujas",
    v: [50, 50],
    a: [50, 18],
    b: [74, 50],
  },
  "reloj-cinco": {
    name: "un reloj a las cinco",
    parts: "las dos agujas",
    v: [50, 50],
    a: [50, 18],
    b: [62, 70.785],
  },
  "reloj-seis": {
    name: "un reloj a las seis",
    parts: "las dos agujas",
    v: [50, 50],
    a: [50, 18],
    b: [50, 74],
  },
} as const satisfies Record<
  string,
  { name: string; parts: string; v: Pt; a: Pt; b: Pt }
>;
export type AngleObjectId = keyof typeof ANGLE_OBJECTS;
export const ANGLE_OBJECT_IDS = Object.keys(ANGLE_OBJECTS) as AngleObjectId[];

export type AnglesProblem =
  /** What kind of angle is this? Answered with the ANGLE_KINDS index. */
  | { type: "classify"; angle: Ang }
  /** Which angle is bigger: 0, 1, or 2 for «son iguales». */
  | { type: "compare"; angles: [Ang, Ang] }
  /** Which of these angles is `target`? Answered with its position. */
  | { type: "pick"; angles: Ang[]; target: AngleKind }
  /** What kind is the marked corner of this shape? Answered with the ANGLE_KINDS index. */
  | { type: "shape"; shape: AngleShape; corner: number }
  /** What kind of angle do these parts of an everyday thing make? Answered with the ANGLE_KINDS index. */
  | { type: "object"; object: AngleObjectId };

export const ANGLES_MISTAKES = [
  "angles:arms",
  "angles:swap",
  "angles:upright",
  "angles:square",
  "angles:llano",
  "angles:unknown",
] as const;
export type AnglesMistake = (typeof ANGLES_MISTAKES)[number];

// ——— Geometry ———

const DEG = Math.PI / 180;
const rotate = ([x, y]: Pt, deg: number): Pt => [
  x * Math.cos(deg * DEG) - y * Math.sin(deg * DEG),
  x * Math.sin(deg * DEG) + y * Math.cos(deg * DEG),
];

/** The opening at v between the rays to a and to b, from 0 to 180 degrees. */
export function measure(v: Pt, a: Pt, b: Pt): number {
  const u: Pt = [a[0] - v[0], a[1] - v[1]];
  const w: Pt = [b[0] - v[0], b[1] - v[1]];
  return (
    Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) /
    DEG
  );
}

/** The kind of an opening in degrees, with half a degree of slack for drawing rounding. */
export function kindOf(deg: number): AngleKind {
  if (Math.abs(deg - 90) < 0.5) return "recto";
  if (Math.abs(deg - 180) < 0.5) return "llano";
  return deg < 90 ? "agudo" : "obtuso";
}

/** True when the opening is clearly of its kind: never near 90° or 180° unless exactly there. */
export function isClearDeg(deg: number): boolean {
  return (
    Math.abs(deg - 90) < 0.5 ||
    Math.abs(deg - 180) < 0.5 ||
    (deg >= 20 && deg <= 70) ||
    (deg >= 110 && deg <= 160)
  );
}

/** The drawn vertex and side ends of an angle, centred in the picture (never scaled). */
export function anglePoints(g: Ang): { v: Pt; a: Pt; b: Pt } {
  const a = rotate([g.a, 0], g.rot);
  const b = rotate([g.b, 0], g.rot + g.deg);
  const xs = [0, a[0], b[0]];
  const ys = [0, a[1], b[1]];
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const at = (p: Pt): Pt => [p[0] - cx, p[1] - cy];
  return { v: at([0, 0]), a: at(a), b: at(b) };
}

/** The opening measured from the drawn points. */
export const degOf = (g: Ang) => {
  const { v, a, b } = anglePoints(g);
  return measure(v, a, b);
};

/** True when the ray from v to p is level or upright. */
export const isAxis = (v: Pt, p: Pt) =>
  Math.abs(p[0] - v[0]) < 0.5 || Math.abs(p[1] - v[1]) < 0.5;
/** True when one side of the drawn angle is level or upright. */
export const hasAxisSide = (g: Ang) => {
  const { v, a, b } = anglePoints(g);
  return isAxis(v, a) || isAxis(v, b);
};

/** True when the angle is clear and fits the picture with sides long enough to see. */
export function isClearAngle(g: Ang): boolean {
  const { v, a, b } = anglePoints(g);
  return (
    isClearDeg(degOf(g)) &&
    Math.min(g.a, g.b) >= 40 &&
    [v, a, b].every((p) => Math.abs(p[0]) <= 100 && Math.abs(p[1]) <= 100)
  );
}

/** A shape's corners, in order. */
export function cornersOf(s: AngleShape): Pt[] {
  const base: Record<AngleShape["kind"], Pt[]> = {
    rectangulo: [
      [-75, -45],
      [75, -45],
      [75, 45],
      [-75, 45],
    ],
    rombo: [
      [-80, 0],
      [0, -46.188],
      [80, 0],
      [0, 46.188],
    ],
    trapecio: [
      [-70, -50],
      [30, -50],
      [70, 50],
      [-70, 50],
    ],
    "triangulo-recto": [
      [-80, 45],
      [80, 45],
      [-80, -45],
    ],
    "triangulo-obtuso": [
      [-90, 22],
      [90, 22],
      [-20, -23],
    ],
  };
  return base[s.kind].map((p) => rotate(p, s.rot));
}

/** The corner i of a shape, with its neighbours: vertex and a point on each side. */
export function cornerAt(s: AngleShape, i: number): { v: Pt; a: Pt; b: Pt } {
  const pts = cornersOf(s);
  const n = pts.length;
  return { v: pts[i % n], a: pts[(i + 1) % n], b: pts[(i + n - 1) % n] };
}

/** The vertex and sides an angle problem shows (none for compare and pick). */
export function shownAngle(
  p: Extract<AnglesProblem, { type: "classify" | "shape" | "object" }>,
): { v: Pt; a: Pt; b: Pt } {
  if (p.type === "classify") return anglePoints(p.angle);
  if (p.type === "shape") return cornerAt(p.shape, p.corner);
  const o = ANGLE_OBJECTS[p.object];
  return { v: [...o.v], a: [...o.a], b: [...o.b] };
}

export const kindIn = (
  p: Extract<AnglesProblem, { type: "classify" | "shape" | "object" }>,
): AngleKind => {
  const { v, a, b } = shownAngle(p);
  return kindOf(measure(v, a, b));
};

// ——— Answers and mistakes ———

export function answerOf(p: AnglesProblem): number {
  switch (p.type) {
    case "compare": {
      const [d0, d1] = p.angles.map(degOf);
      return Math.abs(d0 - d1) < 0.5 ? 2 : d0 > d1 ? 0 : 1;
    }
    case "pick":
      return p.angles.findIndex((g) => kindOf(degOf(g)) === p.target);
    default:
      return ANGLE_KINDS.indexOf(kindIn(p));
  }
}

export const isCorrectAngles = (p: AnglesProblem, answer: number) =>
  answer === answerOf(p);

const armsOf = (g: Ang) => g.a + g.b;

function kindMistake(
  truth: AngleKind,
  said: AngleKind,
  tilted: boolean,
): AnglesMistake {
  if (truth === "llano" || said === "llano") return "angles:llano";
  if (truth === "recto") return tilted ? "angles:upright" : "angles:square";
  if (said === "recto") return "angles:square";
  return "angles:swap";
}

export function diagnoseAngles(
  p: AnglesProblem,
  answer: number,
): AnglesMistake {
  if (isCorrectAngles(p, answer)) return "angles:unknown";
  if (p.type === "compare") {
    const picked = p.angles[answer];
    if (!picked) return "angles:unknown";
    const other = p.angles[1 - answer];
    return armsOf(picked) > armsOf(other) ? "angles:arms" : "angles:unknown";
  }
  if (p.type === "pick") {
    const picked = p.angles[answer];
    if (!picked) return "angles:unknown";
    const said = kindOf(degOf(picked));
    if (p.target === "recto" && hasAxisSide(picked)) return "angles:upright";
    return kindMistake(p.target, said, false);
  }
  const said = ANGLE_KINDS[answer];
  if (!said) return "angles:unknown";
  const { v, a, b } = shownAngle(p);
  return kindMistake(kindIn(p), said, !isAxis(v, a) && !isAxis(v, b));
}

// ——— Generators ———

const pick = <T>(r: () => number, xs: readonly T[]): T =>
  xs[Math.floor(r() * xs.length)];

/** An opening clearly of the kind (agudo 25–65°, obtuso 115–155°). */
const degFor = (r: () => number, kind: AngleKind) =>
  kind === "recto"
    ? 90
    : kind === "llano"
      ? 180
      : kind === "agudo"
        ? between(r, 25, 65)
        : between(r, 115, 155);

export type Arms = "short" | "long" | "any";
const armLen = (r: () => number, arms: Arms) =>
  arms === "short"
    ? between(r, 42, 55)
    : arms === "long"
      ? between(r, 78, 92)
      : between(r, 50, 85);

/** A turn: usually any, sometimes level or upright (so level is not the clue); never with `tilted`. */
function turn(r: () => number, tilted: boolean): number {
  if (!tilted && r() < 0.15) return pick(r, [0, 90, 180, 270]);
  for (;;) {
    const t = between(r, 0, 359);
    if (t % 90 >= 12 && t % 90 <= 78) return t;
  }
}

/** A clear angle of `deg` in a random orientation. `tilted` keeps both sides off level and upright; `axis` puts one side level or upright. */
export function randomAngleDeg(
  r: () => number,
  deg: number,
  arms: Arms = "any",
  opts: { tilted?: boolean; axis?: boolean } = {},
): Ang {
  for (let i = 0; i < 200; i++) {
    const g: Ang = {
      deg,
      rot: opts.axis ? pick(r, [0, 90, 180, 270]) : turn(r, !!opts.tilted),
      a: armLen(r, arms),
      b: armLen(r, arms),
    };
    if (r() < 0.5 && !opts.axis) g.rot = (g.rot + 360 - deg) % 360;
    if (!isClearAngle(g)) continue;
    if (opts.tilted && hasAxisSide(g)) continue;
    return g;
  }
  return { deg, rot: 30, a: 50, b: 50 };
}

export const randomAngle = (
  r: () => number,
  kind: AngleKind,
  arms: Arms = "any",
  opts: { tilted?: boolean; axis?: boolean } = {},
) => randomAngleDeg(r, degFor(r, kind), arms, opts);

export function generateClassify(
  seed: number,
  kinds: readonly AngleKind[] = ANGLE_KINDS,
): Extract<AnglesProblem, { type: "classify" }> {
  const r = rng(seed);
  const kind = pick(r, kinds);
  return {
    type: "classify",
    angle: randomAngle(r, kind, "any", {
      tilted: kind === "recto" && r() < 0.7,
    }),
  };
}

/**
 * Two angles to compare. With `trap` the smaller angle has the longer sides; with `equal` they are
 * the same angle with sides of different lengths. Otherwise the openings differ by at least 30°.
 */
export function generateCompare(
  seed: number,
  mode: "trap" | "equal" | "any" = "any",
): Extract<AnglesProblem, { type: "compare" }> {
  const r = rng(seed);
  const clear = () => degFor(r, pick(r, ["agudo", "recto", "obtuso"] as const));
  if (mode === "equal") {
    const d = degFor(r, pick(r, ["agudo", "obtuso"] as const));
    const pair: [Ang, Ang] = [
      randomAngleDeg(r, d, "long"),
      randomAngleDeg(r, d, "short"),
    ];
    return { type: "compare", angles: r() < 0.5 ? pair : [pair[1], pair[0]] };
  }
  let d1 = clear();
  let d2 = clear();
  while (Math.abs(d1 - d2) < 30) d2 = clear();
  if (d1 > d2) [d1, d2] = [d2, d1];
  const trap = mode === "trap" || r() < 0.5;
  const small = randomAngleDeg(r, d1, trap ? "long" : "any");
  const big = randomAngleDeg(r, d2, trap ? "short" : "any");
  return { type: "compare", angles: r() < 0.5 ? [small, big] : [big, small] };
}

/**
 * Three angles of different kinds, one of them `target`, in a random order. When the target is
 * recto, it is turned (no side level or upright) and another one has a level or upright side.
 */
export function generatePick(
  seed: number,
  target?: AngleKind,
): Extract<AnglesProblem, { type: "pick" }> {
  const r = rng(seed);
  const t = target ?? pick(r, ["agudo", "recto", "obtuso"] as const);
  const others = ANGLE_KINDS.filter(
    (k) => k !== t && (t === "llano" || k !== "llano" || r() < 0.3),
  )
    .sort(() => r() - 0.5)
    .slice(0, 2);
  const angles = [
    randomAngle(r, t, "any", { tilted: t === "recto" }),
    ...others.map((k, i) =>
      randomAngle(r, k, "any", { axis: t === "recto" && i === 0 }),
    ),
  ].sort(() => r() - 0.5);
  return { type: "pick", target: t, angles };
}

export function generateShape(
  seed: number,
  kinds: readonly AngleShape["kind"][] = ANGLE_SHAPES,
): Extract<AnglesProblem, { type: "shape" }> {
  const r = rng(seed);
  const shape: AngleShape = { kind: pick(r, kinds), rot: turn(r, false) };
  return {
    type: "shape",
    shape,
    corner: between(r, 0, cornersOf(shape).length - 1),
  };
}

export function generateObject(
  seed: number,
  ids: readonly AngleObjectId[] = ANGLE_OBJECT_IDS,
): Extract<AnglesProblem, { type: "object" }> {
  return { type: "object", object: pick(rng(seed), ids) };
}
