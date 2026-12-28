import { numberWord } from "./place-value";
import { between, pick, rng } from "./random";

/**
 * Powers (X14 Potencias y cuadrados). A power bᵉ multiplies the base b by itself e times: 4² = 4 × 4 = 16. Scope:
 * squares up to 10², cubes up to 5³, 2⁴, 2⁵ and 3⁴, and the powers of 10 from 10² to 10⁴ (X11's place value). The
 * exponent is from 2 to 5, so there are always at least 2 factors. Every value is computed.
 */
export type PowerProblem =
  /** «4² = ?»: the value, typed on the Keypad. */
  | { type: "value"; b: number; e: number }
  /** «5 × 5 × 5 = 5^?»: n equal factors b written as a power; the exponent is typed. */
  | { type: "exponent"; b: number; n: number }
  /** «¿Cómo se lee 2³?»: one of the four READINGS (its value is the exponent). */
  | { type: "read"; b: number; e: number };

/** How an exponent is read, after the base: «cuatro al cuadrado», «tres a la cuarta». */
export const READING: Record<number, string> = {
  2: "al cuadrado",
  3: "al cubo",
  4: "a la cuarta",
  5: "a la quinta",
};
/** The same four options for every «¿Cómo se lee?» question. */
export const READINGS = [2, 3, 4, 5].map((e) => ({
  label: READING[e],
  value: e,
}));

/** «cuatro al cuadrado»: the aria label and spoken form of bᵉ. */
export const readPower = (b: number, e: number) =>
  `${numberWord(b)} ${READING[e]}`;
/** «4 al cuadrado»: bᵉ in a sentence, so TTS never meets a superscript. */
export const sayPower = (b: number, e: number) => `${b} ${READING[e]}`;

export const powerOf = (b: number, e: number) => b ** e;

/** Every power the Unit asks about, as [base, exponent]. */
export const SCOPE: readonly [number, number][] = [
  ...Array.from({ length: 9 }, (_, i) => [i + 2, 2] as [number, number]),
  ...[2, 3, 4, 5].map((b) => [b, 3] as [number, number]),
  [2, 4],
  [2, 5],
  [3, 4],
  [10, 3],
  [10, 4],
];

export const inScope = (b: number, e: number) =>
  SCOPE.some(([x, y]) => x === b && y === e);

export const POWER_MISTAKES = [
  /** The base times the exponent: 4² = 8, 5³ = 15. The same as adding the base exponent times (4 + 4), so it covers that too. */
  "powers:base-times-exponent",
  /** Base and exponent swapped: 2³ = 9 (3²); in «5 × 5 × 5 = 5^?», the base typed as the exponent. */
  "powers:swapped",
  /** One factor too many or too few: 4³ = 16 or 256; in «5 × 5 × 5 = 5^?», 2 or 4. */
  "powers:factor-off",
  /** The base plus the exponent: 4² = 6. */
  "powers:added",
  /** The wrong reading picked for an exponent. */
  "powers:misread",
  "powers:unknown",
] as const;

export type PowerMistake = (typeof POWER_MISTAKES)[number];
type Known = Exclude<PowerMistake, "powers:unknown">;

/** When an answer fits several mistakes, the first one here names it. */
export const PRECEDENCE = POWER_MISTAKES.filter(
  (m) => m !== "powers:unknown",
) as Known[];

export function answerOf(p: PowerProblem): number {
  switch (p.type) {
    case "value":
      return powerOf(p.b, p.e);
    case "exponent":
      return p.n;
    case "read":
      return p.e;
  }
}

export const isCorrect = (p: PowerProblem, answer: number) =>
  answer === answerOf(p);

/** Every mistake a wrong answer fits; diagnose names the first by PRECEDENCE. */
export function mistakesOf(p: PowerProblem, answer: number): Known[] {
  const out: Known[] = [];
  if (isCorrect(p, answer)) return out;
  switch (p.type) {
    case "value": {
      const { b, e } = p;
      if (answer === b * e) out.push("powers:base-times-exponent");
      if (answer === powerOf(e, b)) out.push("powers:swapped");
      if (answer === powerOf(b, e - 1) || answer === powerOf(b, e + 1))
        out.push("powers:factor-off");
      if (answer === b + e) out.push("powers:added");
      break;
    }
    case "exponent":
      if (answer === p.b) out.push("powers:swapped");
      if (Math.abs(answer - p.n) === 1) out.push("powers:factor-off");
      break;
    case "read":
      out.push("powers:misread");
      break;
  }
  return PRECEDENCE.filter((m) => out.includes(m));
}

export function diagnose(p: PowerProblem, answer: number): PowerMistake {
  return mistakesOf(p, answer)[0] ?? "powers:unknown";
}

// Generators: seeded, always in SCOPE.

export const generateSquare = (
  seed: number,
  lo = 2,
  hi = 10,
): PowerProblem => ({ type: "value", b: between(rng(seed), lo, hi), e: 2 });
export const generateCube = (seed: number): PowerProblem => ({
  type: "value",
  b: between(rng(seed), 2, 5),
  e: 3,
});

/** 2⁴, 2⁵ or 3⁴. */
export function generateHigher(seed: number): PowerProblem {
  const [b, e] = pick(rng(seed), [
    [2, 4],
    [2, 5],
    [3, 4],
  ] as const);
  return { type: "value", b, e };
}

/** 10², 10³ or 10⁴ (or the given exponent). */
export const generateTen = (seed: number, e?: number): PowerProblem => ({
  type: "value",
  b: 10,
  e: e ?? between(rng(seed), 2, 4),
});

/** n equal factors b, n ≠ b so the base can't pass for the exponent. */
export function generateExponent(seed: number, b?: number): PowerProblem {
  const pool = SCOPE.filter(
    ([x, y]) => x !== y && (b === undefined || x === b),
  );
  const [x, n] = pick(rng(seed), pool);
  return { type: "exponent", b: x, n };
}

/** «¿Cómo se lee bᵉ?», any power in SCOPE (or with the given exponent). */
export function generateRead(seed: number, e?: number): PowerProblem {
  const [b, x] = pick(
    rng(seed),
    SCOPE.filter(([, y]) => e === undefined || y === e),
  );
  return { type: "read", b, e: x };
}
