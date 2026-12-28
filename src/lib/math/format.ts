/** A signed step for the UI: "+2", "−1" (with a true minus sign). */
export const signed = (step: number) => `${step > 0 ? '+' : '−'}${Math.abs(step)}`;
