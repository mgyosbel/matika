import type { Activity, Step } from "$lib/engine/types";
import { formatNumber } from "$lib/math/format";
import {
  answerOf,
  diagnose,
  isCorrect,
  POWER_MISTAKES,
  powerOf,
  READING,
  readPower,
  sayPower,
  type PowerMistake,
  type PowerProblem,
} from "$lib/math/powers";

/**
 * Demo Widgets: a square of b × b dots, a stack of b layers of b × b cubes, or bᵉ written out as its factors and
 * multiplied step by step.
 */
export type PowerDemo =
  | { type: "square"; b: number }
  | { type: "cube"; b: number }
  | { type: "expand"; b: number; e: number };

export type PowerStep = Step<PowerProblem, PowerDemo>;

const f = formatNumber;

/** «4 × 4 × 4». */
export const factorsText = (b: number, n: number) =>
  Array.from({ length: n }, () => b).join(" × ");

/** «4 × 4 = 16, 16 × 4 = 64»: the factors multiplied two at a time. */
export const chainText = (b: number, e: number) =>
  Array.from(
    { length: e - 1 },
    (_, i) => `${f(powerOf(b, i + 1))} × ${b} = ${f(powerOf(b, i + 2))}`,
  ).join(", ");

/** The question in words for the Step text, so TTS reads «al cuadrado» and never a superscript. */
export function sayQuestion(p: PowerProblem): string {
  switch (p.type) {
    case "value":
      return `¿Cuánto es ${sayPower(p.b, p.e)}?`;
    case "exponent":
      return `Escribe ${factorsText(p.b, p.n)} como una potencia de base ${p.b}. ¿Cuál es el exponente?`;
    case "read":
      return "¿Cómo se lee esta potencia?";
  }
}

const METHOD =
  "El exponente, el número pequeño de arriba, dice cuántas veces se multiplica la base por sí misma.";
const READ_RULE =
  "El exponente es el número pequeño de arriba. Con un 2 se lee «al cuadrado»; con un 3, «al cubo»; con un 4, «a la cuarta»; y con un 5, «a la quinta».";

function valueHint(b: number, e: number, mistake: PowerMistake): string {
  const how = `${METHOD} ${sayPower(b, e)} es ${factorsText(b, e)}.`;
  switch (mistake) {
    case "powers:base-times-exponent":
      return `Cuidado: ${sayPower(b, e)} no es ${b} × ${e}. ${how}`;
    case "powers:swapped":
      return `Cuidado con el orden: la base es el número grande y el exponente, el pequeño de arriba. ${sayPower(b, e)} no es ${sayPower(e, b)}. ${how}`;
    case "powers:factor-off":
      return `Cuenta los factores: tiene que haber ${e}, tantos como dice el exponente. ${how}`;
    case "powers:added":
      return `En una potencia no se suma: se multiplica. ${how}`;
    default:
      return `${how} Multiplica de dos en dos.`;
  }
}

/** Hints never refer to a picture, so they hold at every support level, and never give the answer. */
export function hintFor(p: PowerProblem, mistake: PowerMistake): string {
  switch (p.type) {
    case "value":
      return valueHint(p.b, p.e, mistake);
    case "exponent": {
      const count = `Cuenta cuántas veces aparece el ${p.b} en la multiplicación: ese número es el exponente.`;
      if (mistake === "powers:swapped")
        return `La base, el número que se multiplica, ya está escrita. Falta el exponente. ${count}`;
      if (mistake === "powers:factor-off")
        return `Casi. Cuenta otra vez los factores, uno a uno. ${count}`;
      return count;
    }
    case "read":
      return READ_RULE;
  }
}

export function workedPower(p: PowerProblem): string {
  switch (p.type) {
    case "value": {
      const { b, e } = p;
      const v = f(powerOf(b, e));
      const end = `¡${sayPower(b, e)} es ${v}!`;
      if (e === 2) return `${sayPower(b, e)} es ${b} × ${b} = ${v}. ${end}`;
      const zeros = b === 10 ? ` Es un 1 seguido de ${e} ceros.` : "";
      return `${sayPower(b, e)} es ${factorsText(b, e)}. Multiplica de dos en dos: ${chainText(b, e)}.${zeros} ${end}`;
    }
    case "exponent":
      return `El ${p.b} se multiplica ${p.n} veces, así que ${factorsText(p.b, p.n)} es ${sayPower(p.b, p.n)}. ¡El exponente es ${p.n}!`;
    case "read":
      return `El exponente es ${p.e}, así que se lee «${readPower(p.b, p.e)}». ¡${READING[p.e][0].toUpperCase()}${READING[p.e].slice(1)}!`;
  }
}

/** The concrete Refuerzo: dots for a square, a stack of cubes for a cube, otherwise the factors multiplied step by step. */
export function refuerzoOf(p: PowerProblem): PowerStep {
  const b = p.b;
  const e = p.type === "exponent" ? p.n : p.e;
  if (p.type === "value" && e === 2)
    return {
      kind: "explore",
      text: `Vamos a verlo con puntos: ${b} filas de ${b} puntos hacen un cuadrado. ${sayPower(b, 2)} es ${b} × ${b}: los puntos del cuadrado.`,
      widget: { type: "square", b },
    };
  if (p.type === "value" && e === 3 && b <= 5)
    return {
      kind: "explore",
      text: `Vamos a verlo con cubos: ${b} capas, y en cada capa ${b} filas de ${b} cubos. ${sayPower(b, 3)} es ${factorsText(b, 3)}: todos los cubos.`,
      widget: { type: "cube", b },
    };
  return {
    kind: "explore",
    text: `Vamos a verlo paso a paso. ${sayPower(b, e)} es ${factorsText(b, e)}: el ${b} se multiplica ${e} veces.`,
    widget: { type: "expand", b, e },
  };
}

/** Squares, cubes and other powers: value, exponent and reading (X14). */
export const powers: Activity<PowerProblem, PowerDemo, null> = {
  id: "powers",
  mistakes: POWER_MISTAKES,
  initialWork: () => null,
  key: (p) => `${p.type}:${p.b}:${p.type === "exponent" ? p.n : p.e}`,
  isCorrect,
  diagnose: (p, { answer }) => diagnose(p, answer),
  hint: (p, mistake) => hintFor(p, mistake as PowerMistake),
  worked: workedPower,
  refuerzo: refuerzoOf,
  checkInText: "Calcula, escribe el exponente o elige cómo se lee.",
};

export { answerOf };
