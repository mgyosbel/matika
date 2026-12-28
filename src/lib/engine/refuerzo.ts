/**
 * Maps a runner index to its index in lesson.steps, given the runner positions of inserted Refuerzo Steps.
 * A Refuerzo Step maps to the Practice Step it reinforces (the one just before it).
 */
export function lessonStepAt(index: number, inserted: number[]): number {
	if (inserted.includes(index)) return lessonStepAt(index - 1, inserted);
	return index - inserted.filter((p) => p < index).length;
}
