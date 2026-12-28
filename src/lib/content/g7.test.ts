import { describe, expect, it } from "vitest";
import {
  angleName,
  angles,
  countAngles,
  shapeCount,
  theAngle,
  workedAngles,
} from "$lib/activities/angles/activity";
import { prerequisites } from "$lib/curriculum/catalogue";
import { unitStatuses } from "$lib/curriculum/status";
import type { UnitMastery } from "$lib/progress/mastery";
import {
  ANGLE_KINDS,
  ANGLES_MISTAKES,
  degOf,
  hasAxisSide,
  isClearAngle,
  kindOf,
  type AnglesProblem,
} from "$lib/math/angles";
import { BUILT } from "./built";
import { checkInG7, CHECK_IN_SIZE, DEMO_ANGLES, unitG7 } from "./g7";

const EMOJI = /\p{Extended_Pictographic}/u;
const SUPPORTS = ["guided", "independent", "paper"] as const;

/** Every answer the Practice Widget offers for a problem. */
const offered = (p: AnglesProblem): number[] =>
  p.type === "compare"
    ? [0, 1, 2]
    : p.type === "pick"
      ? p.angles.map((_, i) => i)
      : ANGLE_KINDS.map((_, i) => i);

describe("unitG7", () => {
  const unit = unitG7(42);
  const steps = unit.lessons.flatMap((l) => l.steps);
  const practice = steps.flatMap((s) => (s.kind === "practice" ? [s] : []));
  const problems = [
    ...practice.map((s) => s.problem),
    ...[1, 7, 100, 555].flatMap(checkInG7),
  ];

  it("has 4 Lessons of 8–15 Steps", () => {
    expect(unit.lessons).toHaveLength(4);
    for (const l of unit.lessons) {
      expect(l.steps.length).toBeGreaterThanOrEqual(8);
      expect(l.steps.length).toBeLessThanOrEqual(15);
    }
  });

  it("fades support within each Lesson, from explore on, and ends drawing a right angle with a sheet", () => {
    const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
    for (const l of unit.lessons) {
      const ranks = l.steps.map((s) =>
        s.kind === "explore" ? 0 : rank[s.support],
      );
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
      expect(ranks[0]).toBe(0);
      expect(ranks).toContain(1);
      expect(ranks).toContain(2);
    }
    const paper = practice.filter((s) => s.support === "paper");
    expect(paper).toHaveLength(1);
    expect(paper[0].text).toMatch(
      /esquina de una hoja, dibuja en tu cuaderno un ángulo recto/,
    );
    expect(paper[0].problem).toMatchObject({ type: "pick", target: "recto" });
  });

  it("asks every problem type", () => {
    expect(new Set(practice.map((s) => s.problem.type))).toEqual(
      new Set(["classify", "compare", "pick", "shape", "object"]),
    );
  });

  it("draws only clear angles, demo ones turned away from level and upright", () => {
    for (const p of problems) {
      if (p.type === "classify") expect(isClearAngle(p.angle)).toBe(true);
      if (p.type === "compare" || p.type === "pick")
        for (const g of p.angles) expect(isClearAngle(g)).toBe(true);
    }
    for (const g of DEMO_ANGLES) {
      expect(isClearAngle(g)).toBe(true);
      expect(hasAxisSide(g)).toBe(false);
    }
  });

  it("names each demo angle by its measured kind", () => {
    for (const s of steps)
      if (
        s.kind === "explore" &&
        s.widget?.type === "angle" &&
        !s.widget.caption
      )
        expect(s.text).toContain(angleName(kindOf(degOf(s.widget.angle))));
  });

  it("offers exactly one correct answer, so a true answer is never a wrong option", () => {
    for (const p of problems)
      expect(offered(p).filter((a) => angles.isCorrect(p, a))).toHaveLength(1);
  });

  it("has a true, emoji-free hint for every wrong answer at every support level", () => {
    for (const p of problems)
      for (const a of offered(p).filter((x) => !angles.isCorrect(p, x)))
        for (const support of SUPPORTS) {
          const m = angles.diagnose(p, { answer: a, support, work: null });
          expect(ANGLES_MISTAKES).toContain(m);
          const h = angles.hint(p, m, support);
          expect(h.length).toBeGreaterThan(20);
          expect(h).not.toMatch(EMOJI);
        }
  });

  it("only blames arm length when the picked angle has the longer sides", () => {
    for (const p of problems)
      if (p.type === "compare")
        for (const a of [0, 1].filter((x) => !angles.isCorrect(p, x)))
          if (
            angles.diagnose(p, {
              answer: a,
              support: "independent",
              work: null,
            }) === "angles:arms"
          ) {
            const [x, y] = [p.angles[a], p.angles[1 - a]];
            expect(x.a + x.b).toBeGreaterThan(y.a + y.b);
          }
  });

  it("never uses emoji in Step texts, worked explanations or Refuerzos", () => {
    const texts = [
      ...steps.map((s) => s.text),
      ...problems.map(workedAngles),
      ...problems.map((p) => angles.refuerzo?.(p)?.text ?? ""),
    ];
    expect(texts.join("\n")).not.toMatch(EMOJI);
  });

  it("offers a clear Refuerzo for every problem", () => {
    for (const p of problems) {
      const r = angles.refuerzo?.(p);
      expect(r).toMatchObject({ kind: "explore" });
      const w = r?.kind === "explore" ? r.widget : undefined;
      if (w?.type === "same") {
        for (const g of w.angles) expect(isClearAngle(g)).toBe(true);
        expect(degOf(w.angles[0])).toBeCloseTo(degOf(w.angles[1]));
      }
      if (w?.type === "kinds")
        for (const g of w.angles) expect(isClearAngle(g)).toBe(true);
    }
  });

  it("agrees in number: el ángulo recto, los ángulos agudos", () => {
    expect(theAngle("recto")).toBe("el ángulo recto");
    expect(theAngle("agudo", 2)).toBe("los ángulos agudos");
    expect(countAngles("obtuso", 1)).toBe("un ángulo obtuso");
    expect(shapeCount({ kind: "rectangulo", rot: 10 })).toBe(
      "cuatro ángulos rectos",
    );
    expect(shapeCount({ kind: "trapecio", rot: 10 })).toBe(
      "un ángulo agudo, dos ángulos rectos y un ángulo obtuso",
    );
    const texts = [
      ...steps.map((s) => s.text),
      ...problems.map(workedAngles),
    ].join("\n");
    expect(texts).not.toMatch(
      /\b(un|el) ángulos|\b(dos|tres|cuatro|los) ángulo\b|ángulos (agudo|recto|obtuso|llano)\b/,
    );
  });
});

describe("G7 in the curriculum", () => {
  const m = (status: UnitMastery["status"]): UnitMastery => ({
    status,
    checkInReady: false,
    checkInAt: null,
  });

  it("needs G4 Completed", () => {
    expect(prerequisites("g7")).toEqual([{ unit: "g4", mastered: false }]);
    const built = new Set(["g4", "g7"]);
    expect(unitStatuses(built, { g4: m("in-progress") }).g7).toBe("locked");
    expect(unitStatuses(built, { g4: m("completed") }).g7).toBe("available");
  });

  it("is built and tracked with a Reto", () => {
    expect(BUILT.g7.activity).toBe(angles);
    expect(BUILT.g7.unit(1).id).toBe("g7");
    expect(BUILT.g7.checkIn).toBeTypeOf("function");
  });
});

describe("checkInG7", () => {
  it("mixes the problem types without repeats", () => {
    for (const seed of [1, 7, 100]) {
      const ps = checkInG7(seed);
      expect(ps).toHaveLength(CHECK_IN_SIZE);
      expect(new Set(ps.map(angles.key)).size).toBe(CHECK_IN_SIZE);
      expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(4);
    }
  });
});
