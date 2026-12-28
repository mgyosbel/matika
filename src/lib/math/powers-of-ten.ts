import { formatNumber } from "./format";
import { between, pick, rng } from "./random";

/**
 * Multiplying and dividing by 10, 100 and 1000 (X11 Por 10, 100 y 1000), taught as place value: × 10^k moves every
 * digit k places left on the place-value chart (U, D, C, UM, DM, CM), : 10^k moves it k places right. The zeros at the
 * end are a consequence: the empty places are filled with 0. Division only for whole numbers ending in at least k
 * zeros, so the quotient is whole (decimals come with F8). Numbers to 999 999, written per ADR 0001.
 */

export const MAX = 999_999;

export type Op = "times" | "divide";

export type PowersProblem =
  /** n × 10^k. */
  | { type: "times"; n: number; k: number }
  /** n : 10^k, n ending in at least k zeros. */
  | { type: "divide"; n: number; k: number }
  /** b × a·10^k (3 × 40, 6 × 300): b × a in the tables, then the shift. */
  | { type: "multiple"; b: number; a: number; k: number }
  /** Which way and how far do the digits move? Answer: k places left (k) or right (−k). */
  | { type: "shift"; op: Op; k: number }
  /** A word problem: STORIES[story] with n × 10^k or n : 10^k. */
  | { type: "story"; op: Op; n: number; k: number; story: number };

export const POWERS_OF_TEN_MISTAKES = [
  /** Multiplied when dividing, or divided when multiplying (4500 : 100 → 450 000). */
  "powers-of-ten:wrong-op",
  /** The thousands space read or written as a 0 (45 000 : 1000 → 450, from 450 000). */
  "powers-of-ten:separator-zero",
  /** The zeros put in front, where they change nothing (45 × 100 → 0045 = 45). */
  "powers-of-ten:zeros-in-front",
  /** Moved too few or too many places: a zero too many or too few (45 × 100 → 450), or the wrong shift. */
  "powers-of-ten:wrong-zeros",
  /** In b × a·10^k, a table fact one row off (3 × 40 → 150). */
  "powers-of-ten:table-fact",
  "powers-of-ten:unknown",
] as const;

export type PowersMistake = (typeof POWERS_OF_TEN_MISTAKES)[number];
type Known = Exclude<PowersMistake, "powers-of-ten:unknown">;

/** When an answer fits two mistakes, the first one here names it. */
export const PRECEDENCE = POWERS_OF_TEN_MISTAKES.filter(
  (m) => m !== "powers-of-ten:unknown",
) as Known[];

/** n with every digit moved j places left (j > 0) or −j places right; null when a digit would fall past the units. */
export function shiftDigits(n: number, j: number): number | null {
  if (j >= 0) return n * 10 ** j;
  const p = 10 ** -j;
  return n % p === 0 ? n / p : null;
}

/** The number moved: n × 10^k or n : 10^k. */
export const shifted = (op: Op, n: number, k: number) =>
  shiftDigits(n, op === "times" ? k : -k)!;

export function answerOf(p: PowersProblem): number {
  switch (p.type) {
    case "times":
      return p.n * 10 ** p.k;
    case "divide":
      return p.n / 10 ** p.k;
    case "multiple":
      return p.b * p.a * 10 ** p.k;
    case "shift":
      return p.op === "times" ? p.k : -p.k;
    case "story":
      return shifted(p.op, p.n, p.k);
  }
}

/** The operation, the number and the power of a times, divide or story problem. */
export function opOf(
  p: PowersProblem,
): { op: Op; n: number; k: number } | null {
  if (p.type === "times") return { op: "times", n: p.n, k: p.k };
  if (p.type === "divide") return { op: "divide", n: p.n, k: p.k };
  if (p.type === "story") return { op: p.op, n: p.n, k: p.k };
  return null;
}

/** «1 lugar», «2 lugares». */
export const places = (k: number) => `${k} ${k === 1 ? "lugar" : "lugares"}`;

/** The six shifts, always the same and in the same order, whatever the problem. */
export const SHIFT_OPTIONS = [1, 2, 3, -1, -2, -3].map((v) => ({
  value: v,
  label: `${places(Math.abs(v))} a la ${v > 0 ? "izquierda" : "derecha"}`,
}));

/** The number as written, the thousands space read as a 0: 45 000 → 450 000. Null under five digits. */
export function separatorAsZero(n: number): number | null {
  const s = formatNumber(n);
  return s.includes("\u202f") ? Number(s.replaceAll("\u202f", "0")) : null;
}

/** The answers each mistake gives; never the right one. */
export function faultyAnswers(p: PowersProblem): Record<Known, number[]> {
  const c = answerOf(p);
  const keep = (xs: (number | null)[]) =>
    [...new Set(xs)].filter(
      (x): x is number => x !== null && x !== c && Number.isInteger(x) && x > 0,
    );
  const out: Record<Known, number[]> = {
    "powers-of-ten:wrong-op": [],
    "powers-of-ten:separator-zero": [],
    "powers-of-ten:zeros-in-front": [],
    "powers-of-ten:wrong-zeros": [],
    "powers-of-ten:table-fact": [],
  };
  if (p.type === "shift") {
    const v = answerOf(p);
    out["powers-of-ten:wrong-op"] = [1, 2, 3].map((x) => (v > 0 ? -x : x));
    out["powers-of-ten:wrong-zeros"] = [1, 2, 3]
      .map((x) => (v > 0 ? x : -x))
      .filter((x) => x !== v);
    return out;
  }
  const shifts = (x: number) =>
    [-3, -2, -1, 1, 2, 3].map((j) => shiftDigits(x, j));
  if (p.type === "multiple") {
    const { a, b, k } = p;
    out["powers-of-ten:wrong-zeros"] = keep(shifts(c));
    out["powers-of-ten:separator-zero"] = keep([separatorAsZero(c)]);
    out["powers-of-ten:table-fact"] = keep(
      [(a - 1) * b, (a + 1) * b, a * (b - 1), a * (b + 1)].map(
        (f) => f * 10 ** k,
      ),
    );
    return out;
  }
  const { op, n, k } = opOf(p)!;
  const other: Op = op === "times" ? "divide" : "times";
  out["powers-of-ten:wrong-op"] = keep([
    shiftDigits(n, other === "times" ? k : -k),
  ]);
  const read = separatorAsZero(n);
  out["powers-of-ten:separator-zero"] = keep([
    read === null ? null : shiftDigits(read, op === "times" ? k : -k),
    separatorAsZero(c),
  ]);
  out["powers-of-ten:zeros-in-front"] = keep(op === "times" ? [n] : []);
  out["powers-of-ten:wrong-zeros"] = keep(shifts(c));
  return out;
}

/** A wrong answer's mistake: the first in PRECEDENCE that gives it. */
export function diagnosePowersOfTen(
  p: PowersProblem,
  answer: number,
): PowersMistake {
  const f = faultyAnswers(p);
  return (
    PRECEDENCE.find((m) => f[m].includes(answer)) ?? "powers-of-ten:unknown"
  );
}

/** Place-value chart rows, one per number, `width` columns from the top place down to the units; blank above a number's top digit. */
export function chartRows(nums: number[], width: number): string[][] {
  return nums.map((x) =>
    String(x)
      .padStart(width, " ")
      .split("")
      .map((ch) => (ch === " " ? "" : ch)),
  );
}

/** The chart's column labels, units last. */
export const CHART_LABELS = ["CM", "DM", "UM", "C", "D", "U"];

/** A number to move: no 0 at its end, so every 0 in the answer comes from the shift. */
function base(r: () => number, lo: number, hi: number): number {
  for (;;) {
    const n = between(r, lo, hi);
    if (n % 10 !== 0) return n;
  }
}

/** The number to multiply by 10^k: two digits, or with `big` up to four so the product is 10 000 or more and has a space. */
function factor(r: () => number, k: number, big: boolean): number {
  const p = 10 ** k;
  if (big)
    return base(
      r,
      Math.max(11, Math.ceil(10000 / p)),
      Math.min(9999, Math.floor(MAX / p)),
    );
  return base(r, 11, 99);
}

export function generateTimes(
  seed: number,
  k: number,
  big = false,
): Extract<PowersProblem, { type: "times" }> {
  return { type: "times", n: factor(rng(seed), k, big), k };
}

/** n : 10^k with n ending in k zeros or more; `big` makes n 10 000 or more. */
export function generateDivide(
  seed: number,
  k: number,
  big = false,
): Extract<PowersProblem, { type: "divide" }> {
  return { type: "divide", n: factor(rng(seed), k, big) * 10 ** k, k };
}

/** b × whole tens (k 1: 3 × 40), hundreds (k 2: 6 × 300) or thousands (k 3). */
export function generateMultiple(
  seed: number,
  k: number,
): Extract<PowersProblem, { type: "multiple" }> {
  const r = rng(seed);
  return { type: "multiple", b: between(r, 2, 9), a: between(r, 2, 9), k };
}

export function generateShift(
  seed: number,
  op?: Op,
): Extract<PowersProblem, { type: "shift" }> {
  const r = rng(seed);
  return {
    type: "shift",
    op: op ?? (r() < 0.5 ? "times" : "divide"),
    k: between(r, 1, 3),
  };
}

const euros = (x: number) => `${formatNumber(x)}\u00a0€`;

/** Word problems: the operation, the powers it allows and the text. Every count is 2 or more, so plural. */
export const STORIES: {
  op: Op;
  ks: number[];
  text: (n: number, k: number) => string;
}[] = [
  {
    op: "divide",
    ks: [1, 2],
    text: (n, k) =>
      `Tienes ${euros(n)} en billetes de ${euros(10 ** k)}. ¿Cuántos billetes son?`,
  },
  {
    op: "times",
    ks: [1, 2, 3],
    text: (n, k) =>
      `En una caja caben ${formatNumber(10 ** k)} lápices. ¿Cuántos lápices hay en ${formatNumber(n)} cajas llenas?`,
  },
  {
    op: "times",
    ks: [1],
    text: (n) =>
      `Un billete de 10\u00a0€ vale lo mismo que 10 monedas de 1\u00a0€. ¿Cuántas monedas de 1\u00a0€ valen lo mismo que ${formatNumber(n)} billetes de 10\u00a0€?`,
  },
  {
    op: "divide",
    ks: [1, 2, 3],
    text: (n, k) =>
      `Repartimos ${formatNumber(n)} cromos en ${formatNumber(10 ** k)} sobres, los mismos en cada uno. ¿Cuántos cromos hay en cada sobre?`,
  },
  {
    op: "times",
    ks: [2],
    text: (n) =>
      `Un paquete de folios trae 100 hojas. ¿Cuántas hojas hay en ${formatNumber(n)} paquetes?`,
  },
  {
    op: "times",
    ks: [2],
    text: (n) =>
      `1 m = 100 cm. Una cuerda mide ${formatNumber(n)} m. ¿Cuántos cm mide?`,
  },
  {
    op: "divide",
    ks: [2],
    text: (n) =>
      `1 m = 100 cm. Un camino mide ${formatNumber(n)} cm. ¿Cuántos metros mide?`,
  },
];

/** The number a shift problem shows on the chart: 34, or 34 × 10^k to divide. */
export const shiftExample = (op: Op, k: number) =>
  op === "times" ? 34 : 34 * 10 ** k;

export const storyText = (p: Extract<PowersProblem, { type: "story" }>) =>
  STORIES[p.story].text(p.n, p.k);

export function generateStory(
  seed: number,
  story?: number,
): Extract<PowersProblem, { type: "story" }> {
  const r = rng(seed);
  const i = story ?? between(r, 0, STORIES.length - 1);
  const s = STORIES[i];
  const k = pick(r, s.ks);
  const n =
    s.op === "times" ? factor(r, k, false) : factor(r, k, false) * 10 ** k;
  return { type: "story", op: s.op, n, k, story: i };
}
