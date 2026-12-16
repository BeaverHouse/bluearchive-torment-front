import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createCDNQueryOptions } from "@/lib/queries";
import type { RaidData } from "@/types/raid";

/**
 * The scores of a season's recorded clears, highest first. The ranking is
 * loaded only once a season is chosen, from the cache the party search fills.
 */
export function useSeasonScores(season: string) {
  const { data, isLoading, isError } = useQuery({
    ...createCDNQueryOptions<RaidData>("party", season),
    enabled: season !== "",
  });
  const scores = useMemo(
    () =>
      (data?.parties ?? []).map((party) => party.score).sort((a, b) => b - a),
    [data],
  );
  return { scores, isLoading, isError };
}

/** One more than the number of `scores`, sorted highest first, above `score`. */
export function rankOfScore(scores: number[], score: number): number {
  let low = 0;
  let high = scores.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (scores[middle] > score) low = middle + 1;
    else high = middle;
  }
  return low + 1;
}
