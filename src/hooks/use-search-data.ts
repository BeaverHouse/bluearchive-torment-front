import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createCDNQueryOptions } from "@/lib/queries";
import { getRaidDataUrl } from "@/lib/cdn";
import { getVideoList } from "@/lib/api";
import { getCanonicalCode } from "@/constants/student-aliases";
import type { FilterData, PartyData, RaidData } from "@/types/raid";
import type { VideoListItem } from "@/types/video";

const CACHE = { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 10 };
const NO_FILTER: FilterData = { filters: {}, assistFilters: {} };

// A missing file means the raid has none of that data.
async function fetchOptionalJSON<T>(url: string): Promise<T | null> {
  const response = await fetch(url);
  if (!response.ok) return null;
  return response.json() as Promise<T>;
}

const VIDEO_PAGE_SIZE = 100;

// Every video of the raid, since the search judges each by its own party: the
// first page tells how many pages follow, and those load together.
async function fetchRaidVideos(season: string): Promise<VideoListItem[]> {
  const first = (await getVideoList(season, 1, VIDEO_PAGE_SIZE)).data;
  const rest = await Promise.all(
    Array.from({ length: first.pagination.total_pages - 1 }, (_, index) =>
      getVideoList(season, index + 2, VIDEO_PAGE_SIZE),
    ),
  );
  return [first, ...rest.map((page) => page.data)].flatMap((page) => page.data);
}

function addCounts(
  base: FilterData["filters"],
  extra: FilterData["filters"],
): FilterData["filters"] {
  const merged = structuredClone(base);
  for (const [code, grades] of Object.entries(extra)) {
    merged[code] ??= {};
    for (const [grade, count] of Object.entries(grades)) {
      merged[code][grade] = (merged[code][grade] ?? 0) + count;
    }
  }
  return merged;
}

function codesAtLeast(
  values: Record<number, number>,
  threshold: number,
): ReadonlySet<number> {
  return new Set(
    Object.entries(values)
      .filter(([, value]) => value >= threshold)
      .map(([code]) => Number(code)),
  );
}

// Parties that use each student, alias codes counted under their canonical code.
function partiesPerStudent(parties: PartyData[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const party of parties) {
    const codes = new Set(
      party.partyData
        .flat()
        .filter((num) => num % 10 !== 1)
        .map((num) => getCanonicalCode(Math.floor(num / 1000))),
    );
    for (const code of codes) counts[code] = (counts[code] || 0) + 1;
  }
  return counts;
}

// Each student's share of the clears, alias codes counted under their canonical code.
function clearSharePerStudent(
  filters: FilterData["filters"],
  clearCount: number,
): Record<number, number> {
  const totals: Record<number, number> = {};
  for (const [code, gradeCounts] of Object.entries(filters)) {
    const canonical = getCanonicalCode(Number(code));
    const total = Object.values(gradeCounts).reduce((a, b) => a + b, 0);
    totals[canonical] = (totals[canonical] || 0) + total;
  }
  return Object.fromEntries(
    Object.entries(totals).map(([code, total]) => [code, total / clearCount]),
  );
}

/**
 * Everything the search reads for one raid: its ranking, its videos, the
 * student choices of both, and the students used by at least a tenth of the
 * parties and of the lunatic clears. A raid whose ranking is not published
 * yet has only videos.
 */
export function useSearchData(season: string, rankingPublished: boolean) {
  const partyQuery = useQuery({
    ...createCDNQueryOptions<RaidData>("party", season),
    enabled: rankingPublished,
  });
  const filterQuery = useQuery({
    ...createCDNQueryOptions<FilterData>("filter", season),
    enabled: rankingPublished,
  });
  // Without the video list the search shows the ranking alone.
  const videoQuery = useQuery({
    queryKey: ["getVideoList", season],
    queryFn: () => fetchRaidVideos(season),
    retry: false,
    ...CACHE,
  });
  const videoFilterQuery = useQuery({
    queryKey: ["getVideoFilterData", season],
    queryFn: () =>
      fetchOptionalJSON<FilterData>(getRaidDataUrl("video-filter", season)),
    ...CACHE,
  });
  const summaryQuery = useQuery({
    queryKey: ["getSummaryData", season],
    queryFn: () =>
      fetchOptionalJSON<{ lunatic?: { clearCount?: number } }>(
        getRaidDataUrl("summary", season),
      ),
    ...CACHE,
  });
  const lunaticFilterQuery = useQuery({
    queryKey: ["getLunaticFilterData", season],
    queryFn: () =>
      fetchOptionalJSON<FilterData>(getRaidDataUrl("lunatic-filter", season)),
    ...CACHE,
  });

  const ranking = partyQuery.data;
  const videos = videoQuery.data;
  // The party count bounds cover the videos too, so the untouched range hides
  // none of them.
  const data: RaidData = useMemo(() => {
    const videoPartyCounts = (videos ?? [])
      .map((video) => video.party_data.length)
      .filter((count) => count > 0);
    return {
      parties: ranking?.parties || [],
      minPartys: Math.min(ranking?.minPartys || 1, ...videoPartyCounts),
      maxPartys: Math.max(ranking?.maxPartys || 10, ...videoPartyCounts),
    };
  }, [ranking, videos]);

  const rankingFilter = filterQuery.data ?? NO_FILTER;
  const videoFilter = videoFilterQuery.data ?? NO_FILTER;
  const filterData: FilterData = useMemo(
    () => ({
      filters: addCounts(rankingFilter.filters, videoFilter.filters),
      assistFilters: addCounts(
        rankingFilter.assistFilters,
        videoFilter.assistFilters,
      ),
    }),
    [rankingFilter, videoFilter],
  );

  const highUsageStudentIds = useMemo(
    () =>
      codesAtLeast(partiesPerStudent(data.parties), data.parties.length * 0.1),
    [data.parties],
  );

  const lunaticFilters = lunaticFilterQuery.data?.filters;
  const lunaticClearCount = summaryQuery.data?.lunatic?.clearCount ?? 0;
  const highUsageLunaticStudentIds = useMemo(() => {
    if (!lunaticFilters || lunaticClearCount === 0) return new Set<number>();
    return codesAtLeast(
      clearSharePerStudent(lunaticFilters, lunaticClearCount),
      0.1,
    );
  }, [lunaticFilters, lunaticClearCount]);

  return {
    data,
    videos,
    videosFailed: videoQuery.isError,
    filterData,
    isLoading: [partyQuery, filterQuery, videoQuery, videoFilterQuery].some(
      (query) => query.isLoading,
    ),
    highUsageStudentIds,
    highUsageLunaticStudentIds,
  };
}
