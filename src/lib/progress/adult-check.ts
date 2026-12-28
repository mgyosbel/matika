/**
 * Adult check: a two-digit multiplication a 7-year-old is unlikely to solve.
 * TEMPORARY stand-in for the Zona de mayores PIN; replace it when the Parent zone exists.
 */
export function adultChallenge(random: () => number = Math.random) {
	const n = () => 10 + Math.floor(random() * 90);
	const a = n();
	const b = n();
	return {
		question: `${a} × ${b}`,
		accepts: (answer: string) => answer.trim() !== '' && Number(answer.trim()) === a * b
	};
}
