import {
  ANGLE_KINDS,
  ANGLE_OBJECTS,
  ANGLES_MISTAKES,
  answerOf,
  cornerAt,
  cornersOf,
  degOf,
  diagnoseAngles,
  isCorrectAngles,
  kindIn,
  kindOf,
  measure,
  randomAngle,
  type Ang,
  type AngleKind,
  type AngleObjectId,
  type AngleShape,
  type AnglesMistake,
  type AnglesProblem,
} from "$lib/math/angles";
import { rng } from "$lib/math/random";
import type { Activity, Step } from "$lib/engine/types";

/**
 * Demo Widgets: two equal angles with sides of different lengths, angles to tap and hear their
 * kind, one angle with its mark (the square corner, or its opening) named by its kind unless captioned, a shape with each corner
 * named, an everyday thing next to its angle.
 */
export type AnglesDemo =
  | { type: "same"; angles: [Ang, Ang] }
  | { type: "kinds"; angles: Ang[] }
  | { type: "angle"; angle: Ang; caption?: string }
  | { type: "shape"; shape: AngleShape }
  | { type: "object"; object: AngleObjectId };

export type AnglesStep = Step<AnglesProblem, AnglesDemo>;

/** «ángulo recto», «ángulos rectos»: every kind word is masculine and takes -s in the plural. */
export const angleName = (k: AngleKind, n = 1) =>
  n === 1 ? `ángulo ${k}` : `ángulos ${k}s`;
/** «el ángulo recto», «los ángulos agudos». */
export const theAngle = (k: AngleKind, n = 1) =>
  `${n === 1 ? "el" : "los"} ${angleName(k, n)}`;
/** «un ángulo recto», «dos ángulos agudos». */
export function countAngles(k: AngleKind, n: number): string {
  const words = ["", "un", "dos", "tres", "cuatro"];
  return `${words[n] ?? n} ${angleName(k, n)}`;
}

const SQUARE = "una esquina cuadrada, como la de una hoja de papel";

/** What each kind is, in a child's words. */
export const KIND_MEANS: Record<AngleKind, string> = {
  agudo: `más cerrado que ${SQUARE}`,
  recto: `${SQUARE}`,
  obtuso:
    "más abierto que una esquina cuadrada, pero sin llegar a ser una línea recta",
  llano: "tan abierto que sus dos lados forman una línea recta",
};

function hintFor(p: AnglesProblem, mistake: AnglesMistake): string {
  switch (mistake) {
    case "angles:arms":
      return "Fíjate en lo que se abren los lados, no en lo largos que son. Unos lados más largos no hacen más grande el ángulo.";
    case "angles:swap":
      return "Compáralo con la esquina de una hoja. Si es más cerrado, es agudo. Si es más abierto, es obtuso.";
    case "angles:upright":
      return `Un ángulo recto puede estar girado. No hace falta que un lado esté tumbado o de pie: lo que cuenta es que forme ${SQUARE}.`;
    case "angles:square":
      return `Pon encima la esquina de una hoja. Si encaja justo, es un ángulo recto. Si queda más cerrado o más abierto, no lo es.`;
    case "angles:llano":
      return "Si los dos lados forman una línea recta, el ángulo es llano. Si se doblan, aunque sea un poco, no es llano.";
    default:
      if (p.type === "compare")
        return "Imagina que los lados giran desde el vértice. Es mayor el ángulo que más se abre.";
      return "Mira cuánto se abren los lados desde el vértice y compáralo con la esquina de una hoja.";
  }
}

const ORD = ["El primero", "El segundo", "El tercero", "El cuarto"];

export function workedAngles(p: AnglesProblem): string {
  switch (p.type) {
    case "compare": {
      const i = answerOf(p);
      const arms =
        "Lo que cuenta es lo que se abren los lados, no lo largos que son.";
      if (i === 2)
        return `Son iguales: los dos se abren lo mismo, aunque los lados de uno sean más largos. ${arms}`;
      return `${ORD[i]} es mayor: sus lados se abren más. ${arms}`;
    }
    case "pick": {
      const i = answerOf(p);
      return `${ORD[i]}. Es ${countAngles(p.target, 1)}: es ${KIND_MEANS[p.target]}.`;
    }
    case "object": {
      const o = ANGLE_OBJECTS[p.object];
      const k = kindIn(p);
      return `En ${o.name}, ${o.parts} forman ${countAngles(k, 1)}: es ${KIND_MEANS[k]}.`;
    }
    default: {
      const k = kindIn(p);
      return `Es ${countAngles(k, 1)}: es ${KIND_MEANS[k]}.`;
    }
  }
}

/** How many corners of each kind a shape has, as words: «dos ángulos rectos, un ángulo agudo y un ángulo obtuso». */
export function shapeCount(s: AngleShape): string {
  const kinds = cornersOf(s).map((_, i) => {
    const { v, a, b } = cornerAt(s, i);
    return kindOf(measure(v, a, b));
  });
  const parts = ANGLE_KINDS.filter((k) => kinds.includes(k)).map((k) =>
    countAngles(k, kinds.filter((x) => x === k).length),
  );
  return parts.length === 1
    ? parts[0]
    : `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}`;
}

/** Angles (G7). Answers are kind indexes, a position, or 2 for «son iguales». No written work. */
export const angles: Activity<AnglesProblem, AnglesDemo, null> = {
  id: "angles",
  mistakes: ANGLES_MISTAKES,
  initialWork: () => null,
  key: (p) => JSON.stringify(p),
  isCorrect: isCorrectAngles,
  diagnose: (p, { answer }) => diagnoseAngles(p, answer),
  hint: (p, mistake) => hintFor(p, mistake as AnglesMistake),
  worked: workedAngles,
  demoNeedsDone: (w) => w.type === "kinds",
  refuerzo(p) {
    const r = rng(JSON.stringify(p).length);
    if (p.type === "compare") {
      const d = degOf(p.angles[0]);
      const deg = Math.abs(d - 90) < 0.5 || d > 170 ? 50 : d;
      const g = randomAngle(r, kindOf(deg), "long");
      return {
        kind: "explore",
        text: "Estos dos ángulos son iguales: se abren lo mismo. Los lados de uno son más largos, pero eso no hace más grande el ángulo.",
        widget: {
          type: "same",
          angles: [
            { ...g, deg },
            { ...g, deg, a: 45, b: 45, rot: (g.rot + 70) % 360 },
          ],
        },
      };
    }
    if (p.type === "shape")
      return {
        kind: "explore",
        text: `Este rectángulo tiene ${countAngles("recto", 4)}: sus cuatro esquinas son cuadradas.`,
        widget: {
          type: "shape",
          shape: { kind: "rectangulo", rot: p.shape.rot },
        },
      };
    if (p.type === "object")
      return {
        kind: "explore",
        text: `Mira ${ANGLE_OBJECTS[p.object].name} y su ángulo.`,
        widget: { type: "object", object: p.object },
      };
    return {
      kind: "explore",
      text: "Toca cada ángulo y escucha cómo se llama. Compáralos con la esquina cuadrada del ángulo recto.",
      widget: {
        type: "kinds",
        angles: ANGLE_KINDS.map((k) => randomAngle(r, k, "short")),
      },
    };
  },
  checkInText: "Mira bien los ángulos y responde.",
};
