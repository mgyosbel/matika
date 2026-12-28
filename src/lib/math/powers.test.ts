import { describe, expect, it } from "vitest";
import {
  answerOf,
  diagnose,
  generateCube,
  generateExponent,
  generateHigher,
  generateRead,
  generateSquare,
  generateTen,
  inScope,
  isCorrect,
  mistakesOf,
  PRECEDENCE,
  powerOf,
  READINGS,
  readPower,
  SCOPE,
  type PowerProblem,
} from "./powers";

const value = (b: number, e: number): PowerProblem => ({ type: "value", b, e });

describe("powerOf and scope", () => {
  it("multiplies the base by itself exponent times", () => {
    expect(powerOf(4, 2)).toBe(16);
    expect(powerOf(2, 3)).toBe(8);
    expect(powerOf(3, 4)).toBe(81);
    expect(powerOf(2, 5)).toBe(32);
    expect(powerOf(10, 4)).toBe(10000);
  });

  it("covers squares to 10², cubes to 5³, 2⁴, 2⁵, 3⁴ and 10² to 10⁴, nothing else", () => {
    for (let b = 2; b <= 10; b++) expect(inScope(b, 2)).toBe(true);
    for (let b = 2; b <= 5; b++) expect(inScope(b, 3)).toBe(true);
    expect(inScope(6, 3)).toBe(false);
    expect(inScope(10, 3)).toBe(true);
    expect(inScope(10, 4)).toBe(true);
    expect(inScope(2, 4) && inScope(2, 5) && inScope(3, 4)).toBe(true);
    expect(inScope(3, 5)).toBe(false);
    expect(inScope(1, 2)).toBe(false);
    for (const [b, e] of SCOPE)
      expect(powerOf(b, e)).toBeLessThanOrEqual(10000);
  });
});

describe("readPower", () => {
  it("reads squares, cubes, fourths and fifths in Spanish", () => {
    expect(readPower(4, 2)).toBe("cuatro al cuadrado");
    expect(readPower(2, 3)).toBe("dos al cubo");
    expect(readPower(3, 4)).toBe("tres a la cuarta");
    expect(readPower(2, 5)).toBe("dos a la quinta");
    expect(readPower(10, 3)).toBe("diez al cubo");
  });

  it("offers the same four readings whatever the power, each once", () => {
    expect(READINGS.map((o) => o.label)).toEqual([
      "al cuadrado",
      "al cubo",
      "a la cuarta",
      "a la quinta",
    ]);
    expect(new Set(READINGS.map((o) => o.value)).size).toBe(4);
  });
});

describe("answers", () => {
  it("computes each answer", () => {
    expect(answerOf(value(7, 2))).toBe(49);
    expect(answerOf({ type: "exponent", b: 5, n: 3 })).toBe(3);
    expect(answerOf({ type: "read", b: 3, e: 4 })).toBe(4);
    expect(isCorrect(value(5, 3), 125)).toBe(true);
    expect(isCorrect(value(5, 3), 15)).toBe(false);
  });
});

describe("diagnose", () => {
  it("names each mistake from the answer", () => {
    expect(diagnose(value(4, 2), 6)).toBe("powers:added");
    expect(diagnose(value(5, 2), 10)).toBe("powers:base-times-exponent");
    expect(diagnose(value(2, 3), 9)).toBe("powers:swapped");
    expect(diagnose(value(3, 2), 8)).toBe("powers:swapped");
    expect(diagnose(value(4, 3), 16)).toBe("powers:factor-off");
    expect(diagnose(value(4, 3), 256)).toBe("powers:factor-off");
    expect(diagnose(value(7, 2), 7)).toBe("powers:factor-off");
    expect(diagnose(value(7, 2), 50)).toBe("powers:unknown");
  });

  it("calls 4² = 8 base × exponent (it is also 4 + 4: the same repeated addition)", () => {
    expect(mistakesOf(value(4, 2), 8)).toEqual(["powers:base-times-exponent"]);
    expect(diagnose(value(4, 2), 8)).toBe("powers:base-times-exponent");
  });

  it("follows a fixed precedence when an answer fits several mistakes", () => {
    expect(PRECEDENCE).toEqual([
      "powers:base-times-exponent",
      "powers:swapped",
      "powers:factor-off",
      "powers:added",
      "powers:misread",
    ]);
    // 2⁴ = 8 is both 2 × 4 and 2³.
    expect(mistakesOf(value(2, 4), 8)).toEqual([
      "powers:base-times-exponent",
      "powers:factor-off",
    ]);
    expect(diagnose(value(2, 4), 8)).toBe("powers:base-times-exponent");
    // 2⁴ = 16 = 4²: swapped gives the right answer, so it is never a mistake there.
    expect(isCorrect(value(2, 4), 16)).toBe(true);
  });

  it("diagnoses a wrong exponent count and the base typed as the exponent", () => {
    const p: PowerProblem = { type: "exponent", b: 5, n: 3 };
    expect(diagnose(p, 2)).toBe("powers:factor-off");
    expect(diagnose(p, 4)).toBe("powers:factor-off");
    expect(diagnose(p, 5)).toBe("powers:swapped");
    expect(diagnose(p, 125)).toBe("powers:unknown");
  });

  it("calls a wrong reading misread", () => {
    expect(diagnose({ type: "read", b: 2, e: 3 }, 2)).toBe("powers:misread");
  });
});

describe("generators", () => {
  it("stay in scope and never make the exponent equal the base in «write it as a power»", () => {
    for (let s = 0; s < 200; s++) {
      const sq = generateSquare(s);
      expect(sq.type === "value" && sq.e === 2 && sq.b >= 2 && sq.b <= 10).toBe(
        true,
      );
      const cu = generateCube(s);
      expect(cu.type === "value" && cu.e === 3 && cu.b <= 5).toBe(true);
      const hi = generateHigher(s);
      expect(hi.type === "value" && hi.e >= 4).toBe(true);
      const t = generateTen(s);
      expect(t.type === "value" && t.b === 10).toBe(true);
      for (const p of [sq, cu, hi, t, generateRead(s)])
        if (p.type !== "exponent") expect(inScope(p.b, p.e)).toBe(true);
      const x = generateExponent(s);
      expect(x.type === "exponent" && x.b !== x.n && inScope(x.b, x.n)).toBe(
        true,
      );
    }
  });

  it("never leaves a wrong answer that is also right (swapped only when it differs)", () => {
    for (const [b, e] of SCOPE) {
      const p = value(b, e);
      for (const a of [
        b * e,
        b + e,
        powerOf(e, b),
        powerOf(b, e - 1),
        powerOf(b, e + 1),
      ])
        if (a === answerOf(p)) expect(diagnose(p, a)).toBe("powers:unknown");
        else expect(mistakesOf(p, a).length).toBeGreaterThan(0);
    }
  });
});
