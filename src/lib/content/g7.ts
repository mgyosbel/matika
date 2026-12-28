import {
  angles,
  type AnglesDemo,
  type AnglesStep,
} from "$lib/activities/angles/activity";
import { checkInProblems } from "$lib/engine/check-in";
import type { Support, Unit } from "$lib/engine/types";
import {
  generateClassify,
  generateCompare,
  generateObject,
  generatePick,
  generateShape,
  type Ang,
  type AngleKind,
  type AnglesProblem,
} from "$lib/math/angles";
import { defineUnit } from "./unit";

const step = (
  text: string,
  support: Support,
  problem: AnglesProblem,
): AnglesStep => ({ kind: "practice", text, support, problem });
const explore = (text: string, widget?: AnglesDemo): AnglesStep => ({
  kind: "explore",
  text,
  widget,
});

const COMPARE_TEXT: Record<Support, string> = {
  guided:
    "No mires lo largos que son los lados: mira cuánto se abren desde el vértice. ¿Qué ángulo es mayor?",
  independent: "¿Qué ángulo es mayor?",
  paper: "¿Qué ángulo es mayor?",
};
const compare = (
  seed: number,
  support: Support,
  mode: "trap" | "equal" | "any" = "any",
) => step(COMPARE_TEXT[support], support, generateCompare(seed, mode));

const CLASSIFY_TEXT: Record<Support, string> = {
  guided:
    "Compáralo con una esquina cuadrada: ¿es igual, más cerrado o más abierto? ¿Forman sus lados una línea recta?",
  independent: "¿Qué ángulo es?",
  paper: "¿Qué ángulo es?",
};
const classify = (
  seed: number,
  support: Support,
  kinds?: readonly AngleKind[],
) => step(CLASSIFY_TEXT[support], support, generateClassify(seed, kinds));

const PICK_TEXT: Record<Support, string> = {
  guided:
    "Mira los tres ángulos. Compáralos con una esquina cuadrada, estén como estén girados.",
  independent: "Busca el ángulo que te piden.",
  paper:
    "Con la esquina de una hoja, dibuja en tu cuaderno un ángulo recto y marca la esquina con un cuadradito. Luego pon la esquina de la hoja sobre cada ángulo de la pantalla: ¿cuál encaja justo?",
};
const pick = (seed: number, support: Support, target?: AngleKind) =>
  step(PICK_TEXT[support], support, generatePick(seed, target));

const SHAPE_TEXT: Record<Support, string> = {
  guided: "Mira la esquina marcada. ¿Es cuadrada, más cerrada o más abierta?",
  independent: "¿Qué ángulo es el marcado?",
  paper: "¿Qué ángulo es el marcado?",
};
const shape = (seed: number, support: Support) =>
  step(SHAPE_TEXT[support], support, generateShape(seed));

const OBJECT_TEXT: Record<Support, string> = {
  guided: "Busca el vértice, donde se juntan las dos partes. ¿Cuánto se abren?",
  independent: "Mira bien el dibujo. ¿Qué ángulo es?",
  paper: "Mira bien el dibujo. ¿Qué ángulo es?",
};
const object = (seed: number, support: Support) =>
  step(OBJECT_TEXT[support], support, generateObject(seed));

/** Hand-picked demo angles, turned so that no side is level or upright. */
const SAME: [Ang, Ang] = [
  { deg: 50, rot: 200, a: 90, b: 90 },
  { deg: 50, rot: 330, a: 45, b: 45 },
];
const RIGHT: Ang = { deg: 90, rot: 30, a: 75, b: 75 };
const KINDS: Ang[] = [
  { deg: 45, rot: 340, a: 55, b: 55 },
  { deg: 90, rot: 290, a: 55, b: 55 },
  { deg: 135, rot: 200, a: 55, b: 55 },
  { deg: 180, rot: 20, a: 55, b: 55 },
];
const ACUTE: Ang = { deg: 40, rot: 160, a: 75, b: 75 };
const OBTUSE: Ang = { deg: 130, rot: 120, a: 70, b: 70 };
const STRAIGHT: Ang = { deg: 180, rot: 25, a: 75, b: 75 };

export const DEMO_ANGLES = [...SAME, RIGHT, ...KINDS, ACUTE, OBTUSE, STRAIGHT];

/** Unit G7 · Ángulos. What an angle is, its kinds, comparing angles, and angles in shapes and things. Measuring with a protractor is left for G8 and M13. */
export function unitG7(seed = Date.now()): Unit<AnglesProblem, AnglesDemo> {
  return {
    id: "g7",
    title: "Ángulos",
    lessons: [
      {
        id: "g7-l1",
        title: "¿Qué es un ángulo?",
        steps: [
          explore(
            "Un ángulo son dos lados que salen de un mismo punto, el vértice. El arquito muestra cuánto se abren.",
            {
              type: "angle",
              angle: ACUTE,
              caption: "El punto gordo es el vértice",
            },
          ),
          explore(
            "Imagina una puerta que se abre: cuanto más gira, mayor es el ángulo. El tamaño del ángulo es lo que se abren sus lados.",
            { type: "object", object: "puerta" },
          ),
          explore(
            "Estos dos ángulos son iguales: se abren lo mismo. Unos lados más largos no hacen más grande el ángulo.",
            { type: "same", angles: SAME },
          ),
          step(COMPARE_TEXT.guided, "guided", {
            type: "compare",
            angles: SAME,
          }),
          compare(seed + 1, "guided", "trap"),
          compare(seed + 2, "guided"),
          compare(seed + 3, "independent", "trap"),
          compare(seed + 4, "independent", "equal"),
          compare(seed + 5, "independent"),
          compare(seed + 6, "independent", "trap"),
        ],
      },
      {
        id: "g7-l2",
        title: "Recto, agudo y obtuso",
        steps: [
          explore(
            "Este es un ángulo recto: forma una esquina cuadrada, como la de una hoja. El cuadradito marca el ángulo recto.",
            { type: "angle", angle: RIGHT },
          ),
          explore(
            "Un ángulo recto puede estar girado: lo que cuenta es la esquina cuadrada, no que un lado esté tumbado o de pie.",
          ),
          explore("Si es más cerrado que el recto, es un ángulo agudo.", {
            type: "angle",
            angle: ACUTE,
          }),
          explore("Si es más abierto que el recto, es un ángulo obtuso.", {
            type: "angle",
            angle: OBTUSE,
          }),
          classify(seed + 10, "guided", ["agudo", "recto", "obtuso"]),
          classify(seed + 11, "guided", ["agudo", "recto", "obtuso"]),
          pick(seed + 12, "guided", "recto"),
          classify(seed + 13, "independent", ["agudo", "recto", "obtuso"]),
          classify(seed + 14, "independent", ["agudo", "recto", "obtuso"]),
          pick(seed + 15, "independent", "agudo"),
          classify(seed + 16, "independent", ["agudo", "recto", "obtuso"]),
          pick(seed + 17, "independent", "recto"),
        ],
      },
      {
        id: "g7-l3",
        title: "El ángulo llano",
        steps: [
          explore(
            "Si abres tanto que los dos lados forman una línea recta, es un ángulo llano. Es como dos ángulos rectos juntos.",
            { type: "angle", angle: STRAIGHT },
          ),
          explore(
            "Ya conoces cuatro ángulos. Toca cada uno para oír su nombre.",
            { type: "kinds", angles: KINDS },
          ),
          classify(seed + 20, "guided"),
          classify(seed + 21, "guided"),
          pick(seed + 22, "guided", "llano"),
          classify(seed + 23, "independent"),
          compare(seed + 24, "independent", "trap"),
          classify(seed + 25, "independent"),
          pick(seed + 26, "independent", "obtuso"),
          classify(seed + 27, "independent"),
        ],
      },
      {
        id: "g7-l4",
        title: "Ángulos en las figuras y a nuestro alrededor",
        steps: [
          explore(
            "Las esquinas de las figuras son ángulos. Este rectángulo tiene cuatro ángulos rectos.",
            { type: "shape", shape: { kind: "rectangulo", rot: 25 } },
          ),
          explore(
            "Este rombo no tiene ángulos rectos: tiene dos ángulos agudos y dos ángulos obtusos.",
            { type: "shape", shape: { kind: "rombo", rot: 160 } },
          ),
          explore(
            "Hay ángulos por todas partes. Las hojas de unas tijeras abiertas forman un ángulo agudo.",
            { type: "object", object: "tijeras" },
          ),
          shape(seed + 30, "guided"),
          object(seed + 31, "guided"),
          shape(seed + 32, "independent"),
          object(seed + 33, "independent"),
          shape(seed + 34, "independent"),
          object(seed + 35, "independent"),
          step(PICK_TEXT.paper, "paper", generatePick(seed + 36, "recto")),
        ],
      },
    ],
  };
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => AnglesProblem)[] = [
  (s) => generateClassify(s),
  (s) => generateCompare(s, "trap"),
  (s) => generateShape(s),
  (s) => generatePick(s, "recto"),
  (s) => generateObject(s),
  (s) => generateClassify(s),
  (s) => generateCompare(s),
  (s) => generatePick(s),
];

/** Fresh problems for the G7 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInG7(seed = Date.now()): AnglesProblem[] {
  return checkInProblems(
    angles,
    (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s),
    seed,
    CHECK_IN_SIZE,
  );
}

export const g7 = defineUnit({
  activity: angles,
  unit: unitG7,
  checkIn: checkInG7,
});
