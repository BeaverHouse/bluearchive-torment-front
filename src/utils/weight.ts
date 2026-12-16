/** How far a figure stands out from its kind; the design system colors each. */
export type Weight = "peak" | "high" | "low" | undefined;

/** A share in percent: nearly everyone, many, or next to no one. */
export function shareWeight(percent: number): Weight {
  if (percent > 90) return "peak";
  if (percent > 20) return "high";
  return percent < 1 ? "low" : undefined;
}

/** A rank: the top ten, or the top thirty. */
export function rankWeight(rank: number): Weight {
  if (rank <= 10) return "peak";
  return rank <= 30 ? "high" : undefined;
}
