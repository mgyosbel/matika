/** A small seeded random generator: the same seed always gives the same sequence in [0, 1). */
export function rng(seed: number) {
	let s = (seed * 2654435761 + 1) >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 2 ** 32;
	};
}

/** A whole number from lo to hi, both included. */
export const between = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

/** One of `xs`, chosen with `r`. */
export const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
