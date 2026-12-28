import { describe, expect, it } from "vitest";
import {
  answerOf,
  chartRows,
  diagnosePowersOfTen,
  faultyAnswers,
  generateDivide,
  generateMultiple,
  generateShift,
  generateStory,
  generateTimes,
  MAX,
  POWERS_OF_TEN_MISTAKES,
  PRECEDENCE,
  SHIFT_OPTIONS,
  shiftDigits,
  type PowersProblem,
} from "./powers-of-ten";

describe("shiftDigits", () => {
  it("moves every digit k places left on × 10^k, and right on : 10^k", () => {
    expect(shiftDigits(34, 1)).toBe(340);
    expect(shiftDigits(34, 3)).toBe(34000);
    expect(shiftDigits(5600, -2)).toBe(56);
    expect(shiftDigits(5600, -3)).toBeNull();
  });

  it("draws a place-value chart row per number, units last, blank above the top digit", () => {
    expect(chartRows([34, 3400], 6)).toEqual([
      ["", "", "", "", "3", "4"],
      ["", "", "3", "4", "0", "0"],
    ]);
  });
});

describe("answerOf", () => {
  it("multiplies, divides, multiplies by whole tens and hundreds, and gives the shift", () => {
    expect(answerOf({ type: "times", n: 45, k: 2 })).toBe(4500);
    expect(answerOf({ type: "divide", n: 45000, k: 3 })).toBe(45);
    expect(answerOf({ type: "multiple", b: 3, a: 4, k: 1 })).toBe(120);
    expect(answerOf({ type: "shift", op: "times", k: 2 })).toBe(2);
    expect(answerOf({ type: "shift", op: "divide", k: 3 })).toBe(-3);
    expect(
      answerOf({ type: "story", op: "divide", n: 3500, k: 2, story: 0 }),
    ).toBe(35);
  });
});

describe("generators", () => {
  const all: PowersProblem[] = [];
  for (let s = 0; s < 300; s++)
    all.push(
      generateTimes(s, 1),
      generateTimes(s, 3, true),
      generateDivide(s, 2),
      generateDivide(s, 3, true),
      generateMultiple(s, 1),
      generateMultiple(s, 2),
      generateShift(s),
      generateStory(s),
    );

  it("stays within 999 999 and divides only whole numbers ending in enough zeros", () => {
    for (const p of all) {
      if (p.type === "shift") continue;
      const c = answerOf(p);
      expect(Number.isInteger(c)).toBe(true);
      expect(c).toBeGreaterThan(0);
      expect(c).toBeLessThanOrEqual(MAX);
      if (p.type !== "multiple") expect(p.n).toBeLessThanOrEqual(MAX);
      if (p.type === "divide" || (p.type === "story" && p.op === "divide"))
        expect(p.n % 10 ** p.k).toBe(0);
    }
  });

  it("`big` gives numbers with a thousands separator", () => {
    for (let s = 0; s < 50; s++) {
      expect(answerOf(generateTimes(s, 3, true))).toBeGreaterThanOrEqual(10000);
      expect(generateDivide(s, 3, true).n).toBeGreaterThanOrEqual(10000);
    }
  });
});

describe("SHIFT_OPTIONS", () => {
  it("is the same six options whatever the answer, one per value", () => {
    expect(SHIFT_OPTIONS.map((o) => o.value)).toEqual([1, 2, 3, -1, -2, -3]);
    expect(SHIFT_OPTIONS.map((o) => o.label)).toEqual([
      "1 lugar a la izquierda",
      "2 lugares a la izquierda",
      "3 lugares a la izquierda",
      "1 lugar a la derecha",
      "2 lugares a la derecha",
      "3 lugares a la derecha",
    ]);
  });
});

describe("diagnosePowersOfTen", () => {
  const d = diagnosePowersOfTen;

  it("wrong number of zeros", () => {
    expect(d({ type: "times", n: 45, k: 2 }, 450)).toBe(
      "powers-of-ten:wrong-zeros",
    );
    expect(d({ type: "times", n: 45, k: 2 }, 45000)).toBe(
      "powers-of-ten:wrong-zeros",
    );
    expect(d({ type: "divide", n: 4500, k: 2 }, 450)).toBe(
      "powers-of-ten:wrong-zeros",
    );
    expect(d({ type: "multiple", b: 3, a: 4, k: 1 }, 12)).toBe(
      "powers-of-ten:wrong-zeros",
    );
    expect(d({ type: "multiple", b: 6, a: 3, k: 2 }, 180)).toBe(
      "powers-of-ten:wrong-zeros",
    );
    expect(d({ type: "shift", op: "times", k: 2 }, 3)).toBe(
      "powers-of-ten:wrong-zeros",
    );
  });

  it("multiplying when dividing, or dividing when multiplying", () => {
    expect(d({ type: "divide", n: 4500, k: 2 }, 450000)).toBe(
      "powers-of-ten:wrong-op",
    );
    expect(d({ type: "times", n: 4500, k: 2 }, 45)).toBe(
      "powers-of-ten:wrong-op",
    );
    expect(d({ type: "shift", op: "divide", k: 2 }, 2)).toBe(
      "powers-of-ten:wrong-op",
    );
    expect(d({ type: "shift", op: "times", k: 1 }, -3)).toBe(
      "powers-of-ten:wrong-op",
    );
  });

  it("zeros added at the front: 0045 is still 45", () => {
    expect(d({ type: "times", n: 45, k: 2 }, 45)).toBe(
      "powers-of-ten:zeros-in-front",
    );
    expect(d({ type: "multiple", b: 3, a: 4, k: 1 }, 34)).toBe(
      "powers-of-ten:unknown",
    );
  });

  it("the thousands separator read as a zero", () => {
    // 45 000 read as 450 000: 450 000 : 1000 = 450.
    expect(d({ type: "divide", n: 45000, k: 3 }, 450)).toBe(
      "powers-of-ten:separator-zero",
    );
    // 12 300 read as 120 300: : 100 = 1203.
    expect(d({ type: "divide", n: 12300, k: 2 }, 1203)).toBe(
      "powers-of-ten:separator-zero",
    );
    // The answer 12 000 written with its space as a 0.
    expect(d({ type: "times", n: 12, k: 3 }, 120000)).toBe(
      "powers-of-ten:separator-zero",
    );
    // No space under five digits.
    expect(d({ type: "divide", n: 4500, k: 2 }, 450)).toBe(
      "powers-of-ten:wrong-zeros",
    );
  });

  it("a table fact one row off in whole tens and hundreds", () => {
    expect(d({ type: "multiple", b: 3, a: 4, k: 1 }, 150)).toBe(
      "powers-of-ten:table-fact",
    );
    expect(d({ type: "multiple", b: 6, a: 3, k: 2 }, 2100)).toBe(
      "powers-of-ten:table-fact",
    );
  });

  it("names an answer two mistakes explain by PRECEDENCE: the operation, then the separator, then the zeros", () => {
    expect(PRECEDENCE).toEqual([
      "powers-of-ten:wrong-op",
      "powers-of-ten:separator-zero",
      "powers-of-ten:zeros-in-front",
      "powers-of-ten:wrong-zeros",
      "powers-of-ten:table-fact",
    ]);
    // 45 000 : 1000 → 450 is both a separator slip and one zero too many: the separator wins.
    const p: PowersProblem = { type: "divide", n: 45000, k: 3 };
    expect(faultyAnswers(p)["powers-of-ten:separator-zero"]).toContain(450);
    expect(faultyAnswers(p)["powers-of-ten:wrong-zeros"]).toContain(450);
    // 4500 : 10 → 45 000 is two places too far left, but it multiplied: the operation wins.
    const q: PowersProblem = { type: "divide", n: 4500, k: 1 };
    expect(faultyAnswers(q)["powers-of-ten:wrong-op"]).toContain(45000);
    expect(faultyAnswers(q)["powers-of-ten:wrong-zeros"]).toContain(45000);
    expect(d(q, 45000)).toBe("powers-of-ten:wrong-op");
    // 45 × 100 → 45 is two places too few, but the zeros went in front: zeros-in-front wins over wrong-zeros.
    const t: PowersProblem = { type: "times", n: 45, k: 2 };
    expect(faultyAnswers(t)["powers-of-ten:wrong-zeros"]).toContain(45);
  });

  it("never names the right answer as a mistake", () => {
    for (let s = 0; s < 100; s++)
      for (const p of [
        generateTimes(s, 2),
        generateDivide(s, 3, true),
        generateMultiple(s, 2),
        generateShift(s),
      ])
        for (const xs of Object.values(faultyAnswers(p)))
          expect(xs).not.toContain(answerOf(p));
    expect(POWERS_OF_TEN_MISTAKES.at(-1)).toBe("powers-of-ten:unknown");
  });
});
