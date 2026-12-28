import { describe, expect, it } from "vitest";
import { ICONS } from "$lib/widgets/icons";
import {
  ANGLE_KINDS,
  ANGLE_OBJECT_IDS,
  ANGLE_OBJECTS,
  ANGLE_SHAPES,
  anglePoints,
  answerOf,
  cornerAt,
  cornersOf,
  degOf,
  diagnoseAngles,
  generateClassify,
  generateCompare,
  generateObject,
  generatePick,
  generateShape,
  hasAxisSide,
  isClearAngle,
  isClearDeg,
  kindIn,
  kindOf,
  measure,
  shownAngle,
  type Ang,
  type AnglesProblem,
} from "./angles";

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7 + 1);

describe("measuring", () => {
  it("measures the opening between two rays, whatever their turn", () => {
    expect(measure([0, 0], [1, 0], [0, 1])).toBeCloseTo(90);
    expect(measure([0, 0], [1, 1], [-1, 1])).toBeCloseTo(90);
    expect(measure([0, 0], [1, 0], [-1, 0])).toBeCloseTo(180);
    expect(measure([5, 5], [6, 5], [6, 6])).toBeCloseTo(45);
  });

  it("classifies by the measured opening", () => {
    expect([30, 90, 135, 180].map(kindOf)).toEqual([
      "agudo",
      "recto",
      "obtuso",
      "llano",
    ]);
  });

  it("only calls clear the openings far from 90° and 180°", () => {
    for (const d of [85, 89, 95, 100, 170, 175, 179, 10])
      expect(isClearDeg(d)).toBe(false);
    for (const d of [20, 45, 70, 90, 110, 160, 180])
      expect(isClearDeg(d)).toBe(true);
  });

  it("keeps the opening when centring the picture", () => {
    for (const deg of [30, 90, 140, 180])
      expect(degOf({ deg, rot: 37, a: 60, b: 85 })).toBeCloseTo(deg);
  });
});

describe("the truth of every shown angle", () => {
  const problems: AnglesProblem[] = SEEDS.flatMap((s) => [
    generateClassify(s),
    generateCompare(s),
    generateCompare(s, "trap"),
    generateCompare(s, "equal"),
    generatePick(s),
    generatePick(s, "recto"),
    generateShape(s),
    generateObject(s),
  ]);
  const drawn = (p: AnglesProblem): Ang[] =>
    p.type === "classify"
      ? [p.angle]
      : p.type === "compare" || p.type === "pick"
        ? p.angles
        : [];

  it("draws only clear angles that fit the picture", () => {
    for (const p of problems)
      for (const g of drawn(p))
        expect(isClearAngle(g), JSON.stringify(g)).toBe(true);
  });

  it("measures shape corners and everyday things as clear angles too", () => {
    for (const kind of ANGLE_SHAPES)
      for (let i = 0; i < cornersOf({ kind, rot: 0 }).length; i++) {
        const { v, a, b } = cornerAt({ kind, rot: 23 }, i);
        expect(isClearDeg(measure(v, a, b)), `${kind} ${i}`).toBe(true);
      }
    for (const id of ANGLE_OBJECT_IDS) {
      const { v, a, b } = shownAngle({ type: "object", object: id });
      expect(isClearDeg(measure(v, a, b)), id).toBe(true);
    }
  });

  it("shows every kind of everyday angle, measured from the icon that draws it", () => {
    const kinds = ANGLE_OBJECT_IDS.map((id) =>
      kindIn({ type: "object", object: id }),
    );
    expect(new Set(kinds)).toEqual(new Set(ANGLE_KINDS));
    expect(kindIn({ type: "object", object: "tijeras" })).toBe("agudo");
    expect(kindIn({ type: "object", object: "reloj-cinco" })).toBe("obtuso");
    const f = (p: readonly number[]) => p.join(" ");
    for (const id of [
      "reloj",
      "reloj-cinco",
      "reloj-seis",
      "puerta",
    ] as const) {
      const o = ANGLE_OBJECTS[id];
      const ds = ICONS[id].map((x) => x.d).join(" ");
      expect(ds).toContain(f(o.v));
      expect(ds).toContain(f(o.b));
    }
  });

  it("gives the shapes their true corners", () => {
    const kinds = (kind: (typeof ANGLE_SHAPES)[number]) =>
      cornersOf({ kind, rot: 0 })
        .map((_, i) =>
          kindIn({ type: "shape", shape: { kind, rot: 51 }, corner: i }),
        )
        .sort();
    expect(kinds("rectangulo")).toEqual(["recto", "recto", "recto", "recto"]);
    expect(kinds("rombo")).toEqual(["agudo", "agudo", "obtuso", "obtuso"]);
    expect(kinds("trapecio")).toEqual(["agudo", "obtuso", "recto", "recto"]);
    expect(kinds("triangulo-recto")).toEqual(["agudo", "agudo", "recto"]);
    expect(kinds("triangulo-obtuso")).toEqual(["agudo", "agudo", "obtuso"]);
  });

  it("turns angles every way, not only with a level side", () => {
    const rots = new Set(
      SEEDS.map((s) => Math.floor(generateClassify(s).angle.rot / 45)),
    );
    expect(rots.size).toBe(8);
    const axis = SEEDS.filter((s) =>
      hasAxisSide(generateClassify(s).angle),
    ).length;
    expect(axis).toBeGreaterThan(0);
    expect(axis).toBeLessThan(SEEDS.length / 2);
  });

  it("turns the right angle to find, and gives a level or upright side to a wrong one", () => {
    for (const s of SEEDS) {
      const p = generatePick(s, "recto");
      const right = p.angles[answerOf(p)];
      expect(hasAxisSide(right)).toBe(false);
      expect(p.angles.some((g, i) => i !== answerOf(p) && hasAxisSide(g))).toBe(
        true,
      );
    }
  });

  it("has exactly one answer in every pick", () => {
    for (const s of SEEDS) {
      const p = generatePick(s);
      expect(
        p.angles.filter((g) => kindOf(degOf(g)) === p.target),
      ).toHaveLength(1);
    }
  });
});

describe("comparing", () => {
  const total = (g: Ang) => g.a + g.b;

  it("gives the smaller angle the longer sides in a trap", () => {
    for (const s of SEEDS) {
      const p = generateCompare(s, "trap");
      const big = answerOf(p);
      expect(big).toBeLessThan(2);
      const small = p.angles[1 - big];
      expect(degOf(small)).toBeLessThan(degOf(p.angles[big]) - 25);
      expect(Math.min(small.a, small.b)).toBeGreaterThan(
        Math.max(p.angles[big].a, p.angles[big].b),
      );
      expect(diagnoseAngles(p, 1 - big)).toBe("angles:arms");
    }
  });

  it("draws equal angles with sides of different lengths", () => {
    for (const s of SEEDS) {
      const p = generateCompare(s, "equal");
      expect(answerOf(p)).toBe(2);
      expect(total(p.angles[0])).not.toBe(total(p.angles[1]));
      const longer = total(p.angles[0]) > total(p.angles[1]) ? 0 : 1;
      expect(diagnoseAngles(p, longer)).toBe("angles:arms");
    }
  });

  it("draws both pictures at the same scale", () => {
    for (const s of SEEDS)
      for (const g of generateCompare(s).angles) {
        const { v, a } = anglePoints(g);
        expect(Math.hypot(a[0] - v[0], a[1] - v[1])).toBeCloseTo(g.a);
      }
  });
});

describe("diagnosing", () => {
  const A = (k: (typeof ANGLE_KINDS)[number]) => ANGLE_KINDS.indexOf(k);

  it("swaps agudo and obtuso", () => {
    expect(
      diagnoseAngles(
        { type: "classify", angle: { deg: 40, rot: 30, a: 60, b: 60 } },
        A("obtuso"),
      ),
    ).toBe("angles:swap");
    expect(
      diagnoseAngles(
        { type: "classify", angle: { deg: 130, rot: 30, a: 60, b: 60 } },
        A("agudo"),
      ),
    ).toBe("angles:swap");
  });

  it("spots a turned right angle taken for something else", () => {
    expect(
      diagnoseAngles(
        { type: "classify", angle: { deg: 90, rot: 30, a: 60, b: 60 } },
        A("agudo"),
      ),
    ).toBe("angles:upright");
    expect(
      diagnoseAngles(
        { type: "classify", angle: { deg: 90, rot: 0, a: 60, b: 60 } },
        A("agudo"),
      ),
    ).toBe("angles:square");
    expect(
      diagnoseAngles(
        { type: "classify", angle: { deg: 60, rot: 0, a: 60, b: 60 } },
        A("recto"),
      ),
    ).toBe("angles:square");
  });

  it("explains the straight angle", () => {
    expect(
      diagnoseAngles(
        { type: "classify", angle: { deg: 180, rot: 30, a: 60, b: 60 } },
        A("obtuso"),
      ),
    ).toBe("angles:llano");
  });
});
