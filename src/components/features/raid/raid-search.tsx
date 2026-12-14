"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { SlidersHorizontal, Users } from "lucide-react";
import { Youtube } from "@/design-system/components/ui/brand-icons";
import useBAStore from "@/store/useBAStore";
import useStudentPoolStore from "@/store/useStudentPoolStore";
import useSearchModeStore from "@/store/useSearchModeStore";
import {
  filteredPartys,
  getFilters,
  type FilteredPartyResult,
  type SearchModeContext,
} from "@/lib/party-filters";
import { getModeLabel } from "@/constants/student-aliases";
import { useSearchData } from "@/hooks/use-search-data";
import { useMediaQuery } from "@/hooks/use-media-query";
import PartyCard from "./party-card";
import GroupedPartyCard from "./grouped-party-card";
import {
  groupByComposition,
  type CompositionGroup,
} from "@/lib/composition-grouping";
import { FilterData, FilterOption, RaidComponentProps } from "@/types/raid";
import Loading from "../../common/loading";
import { SearchPanel, countActiveFilters } from "./search-panel";
import { PAGE_SIZES, ResultColumn } from "./result-column";
import { PartyFilterState } from "@/types/filter";
import PoolFilterToggle from "@/components/features/pool/pool-filter-toggle";
import ComboSelector from "@/components/features/combo/combo-selector";
import { useTranslations } from "@/lib/i18n";
import {
  isOwnLink,
  linkChoices,
  linkCodes,
  linkFlag,
  linkUnless,
  readCodes,
  writeLink,
} from "@/lib/search-link";
import { VideoResults } from "@/components/features/video/video-results";
import type { VideoListItem } from "@/types/video";
import { Badge } from "@/design-system/components/ui/badge";
import { Button } from "@/design-system/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/design-system/components/ui/dialog";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/design-system/components/ui/tabs";

export type ResultList = "party" | "video";

// Index of the entry whose score is nearest the target; the first on a tie.
function closestScoreIndex(scores: number[], target: number): number {
  let closestIndex = 0;
  scores.forEach((score, index) => {
    if (Math.abs(score - target) < Math.abs(scores[closestIndex] - target)) {
      closestIndex = index;
    }
  });
  return closestIndex;
}

function isIncludeAvailable(item: number[], filters: FilterData["filters"]) {
  const grades = filters[item[0]];
  if (!grades) return false;
  return item.length === 1 || grades[item[1].toString()] > 0;
}

function isAssistAvailable(
  assist: number[] | undefined,
  assistFilters: FilterData["assistFilters"],
) {
  if (!assist) return true;
  const grades = assistFilters[assist[0]];
  if (!grades) return false;
  return assist.length === 1 || grades[assist[1].toString()] > 0;
}

function useSearchModeContext(): SearchModeContext {
  const { IncludeList, ExcludeList, HardExclude } = useBAStore();
  const poolStudents = useStudentPoolStore((state) => state.pool.students);
  const poolPolicy = useStudentPoolStore((state) => state.filter.policy);
  const poolMaxMissing = useStudentPoolStore(
    (state) => state.filter.maxMissing,
  );
  const searchMode = useSearchModeStore((s) => s.mode);
  const comboCodes = useSearchModeStore((s) => s.comboCodes);

  return useMemo(() => {
    if (searchMode === "pool") {
      return {
        kind: "pool",
        pool: {
          pool: { students: poolStudents },
          policy: poolPolicy,
          maxMissing: poolMaxMissing,
        },
      };
    }
    if (searchMode === "single") {
      return { kind: "single", codes: new Set(comboCodes) };
    }
    return {
      kind: "filter",
      includeArray: IncludeList,
      excludeArray: ExcludeList,
      hardExclude: HardExclude,
    };
  }, [
    searchMode,
    poolStudents,
    poolPolicy,
    poolMaxMissing,
    comboCodes,
    IncludeList,
    ExcludeList,
    HardExclude,
  ]);
}

// The raid's videos the filter keeps, each judged by its own party, highest
// score first as the ranking is.
function filterVideos(
  videos: VideoListItem[],
  scoreRange: [number, number] | undefined,
  assist: number[] | undefined,
  partyCountRange: number[],
  allowDuplicate: boolean,
  searchMode: SearchModeContext,
): VideoListItem[] {
  const kept = (list: VideoListItem[], countRange: number[]) => {
    const ids = new Set(
      filteredPartys(
        {
          parties: list.map((video) => ({
            rank: 0,
            score: video.score,
            partyData: video.party_data,
            video_id: video.video_id,
          })),
          minPartys: 0,
          maxPartys: 0,
        },
        scoreRange,
        assist,
        countRange,
        allowDuplicate,
        false,
        searchMode,
      ).map(({ party }) => party.video_id),
    );
    return list.filter((video) => ids.has(video.video_id));
  };
  // Only a checked video has a party. One not checked yet has none to count or
  // to hold a student, so it shows only while no student is asked for.
  return [
    ...kept(
      videos.filter((video) => video.party_data.length > 0),
      partyCountRange,
    ),
    ...kept(
      videos.filter((video) => video.party_data.length === 0),
      [0, 99],
    ),
  ].sort((a, b) => b.score - a.score);
}

function ModeUI({
  highUsageStudentIds,
  highUsageLunaticStudentIds,
}: {
  highUsageStudentIds: ReadonlySet<number>;
  highUsageLunaticStudentIds: ReadonlySet<number>;
}) {
  const searchMode = useSearchModeStore((s) => s.mode);
  if (searchMode === "pool") {
    return (
      <PoolFilterToggle
        highUsageStudentIds={highUsageStudentIds}
        highUsageLunaticStudentIds={highUsageLunaticStudentIds}
      />
    );
  }
  if (searchMode === "single") {
    return <ComboSelector />;
  }
  return null;
}

function PartyPage({
  results,
  groupedResults,
  season,
  page,
  pageSize,
}: {
  results: FilteredPartyResult[];
  groupedResults: CompositionGroup[] | null;
  season: string;
  page: number;
  pageSize: number;
}) {
  const { t } = useTranslations();
  const start = (page - 1) * pageSize;
  if (groupedResults) {
    return groupedResults
      .slice(start, start + pageSize)
      .map((group, idx) => (
        <GroupedPartyCard key={idx} group={group} season={season} />
      ));
  }
  return results
    .slice(start, start + pageSize)
    .map(({ party, matchedSubPartyIndexes, missingCodes }) => (
      <PartyCard
        key={party.rank}
        rank={party.rank}
        value={party.score}
        valueSuffix={t("party.filter.score").replace("{n}", "").trim()}
        parties={party.partyData}
        skillOrders={party.skillOrders}
        video_id={party.video_id}
        raid_id={party.video_id ? party.raid_id || season : undefined}
        matchedSubPartyIndexes={matchedSubPartyIndexes}
        missingCodes={missingCodes}
        planRaid={season}
      />
    ));
}

// Picks which list the results show; each tab carries its own count.
function ResultListSwitch({
  shown,
  onChange,
  partyLabel,
  videoLabel,
}: {
  shown: ResultList;
  onChange: (list: ResultList) => void;
  partyLabel: string;
  videoLabel: string;
}) {
  return (
    <Tabs
      value={shown}
      onValueChange={(value) => onChange(value as ResultList)}
    >
      <TabsList>
        <TabsTrigger value="party">
          <Users />
          {partyLabel}
        </TabsTrigger>
        <TabsTrigger value="video">
          <Youtube />
          {videoLabel}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

const CONDITIONS_OPEN_STATE = "partySearchConditionsOpen";

// The search conditions behind a button, for a screen without room for the rail.
function FilterDialog({
  activeCount,
  children,
}: {
  activeCount: number;
  children: React.ReactNode;
}) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);
  // Back closes the conditions instead of leaving the page, and forward opens
  // them again: opening adds a history entry, and every close goes back over it.
  useEffect(() => {
    const sync = () =>
      setOpen(window.history.state?.[CONDITIONS_OPEN_STATE] === true);
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const changeOpen = (next: boolean) => {
    if (!next) return window.history.back();
    window.history.pushState(
      { ...window.history.state, [CONDITIONS_OPEN_STATE]: true },
      "",
      window.location.href,
    );
    setOpen(true);
  };
  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={t("party.search.filter")}>
          <SlidersHorizontal />
          <span className="max-sm:hidden">{t("party.search.filter")}</span>
          {activeCount > 0 && <Badge variant="secondary">{activeCount}</Badge>}
        </Button>
      </DialogTrigger>
      <DialogContent fillsPhone>
        {/* An empty first row, so the conditions start under the close mark. */}
        <DialogHeader>
          <DialogTitle className="sr-only">
            {t("party.search.filter")}
          </DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

type RenderList = (heading: React.ReactNode) => React.ReactNode;

/**
 * The search screen: the conditions on the left and one results area beside
 * them, whose tabs switch between parties and videos. A screen without room
 * for the conditions opens them from a button. A raid without a ranking has
 * no party list, so its results are its videos alone.
 */
function SearchLayout({
  panel,
  activeCount,
  partyLabel,
  videoLabel,
  renderParties,
  renderVideos,
  shownList,
  setShownList,
}: {
  panel: React.ReactNode;
  activeCount: number;
  partyLabel: string;
  videoLabel: string;
  renderParties: RenderList | null;
  renderVideos: RenderList;
  shownList: ResultList;
  setShownList: (list: ResultList) => void;
}) {
  // Tailwind's lg: room for the conditions beside the results.
  const hasRail = useMediaQuery("(min-width: 1024px)");
  const listTitle = renderParties ? (
    <ResultListSwitch
      shown={shownList}
      onChange={setShownList}
      partyLabel={partyLabel}
      videoLabel={videoLabel}
    />
  ) : (
    <h2 className="ba-heading">{videoLabel}</h2>
  );
  // Without the rail, the conditions button shares the row with the list tabs.
  const heading = (
    <>
      {!hasRail && (
        <FilterDialog activeCount={activeCount}>{panel}</FilterDialog>
      )}
      {listTitle}
    </>
  );

  return (
    <div className="ba-shell">
      {hasRail && (
        <aside className="sticky top-16 max-h-[calc(100vh-5rem)] overflow-y-auto">
          {panel}
        </aside>
      )}
      <div className="min-w-0">
        {renderParties && shownList === "party"
          ? renderParties(heading)
          : renderVideos(heading)}
      </div>
    </div>
  );
}

const DEFAULT_PAGE_SIZE = PAGE_SIZES[0];

/**
 * The page the list shows, opened on the one the address names. A change of
 * what the list holds starts it from its first page again.
 */
function useListPage(link: URLSearchParams, holds: unknown[]) {
  const [pageSize, setPageSize] = useState(() => {
    const size = Number(link.get("size"));
    return PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE;
  });
  const listed = [...holds, pageSize];
  const [shown, setShown] = useState(() => {
    const page = Number(link.get("page"));
    return { page: Number.isInteger(page) && page > 0 ? page : 1, listed };
  });
  const unchanged = shown.listed.every((held, i) => held === listed[i]);
  return {
    page: unchanged ? shown.page : 1,
    setPage: (page: number) => setShown({ page, listed }),
    pageSize,
    setPageSize,
  };
}

const SEARCH_KEYS = [
  "score",
  "in",
  "ex",
  "as",
  "n",
  "hard",
  "dup",
  "yt",
  "mode",
  "combo",
  "page",
  "size",
] as const;

/**
 * Keeps the search in the address, so a copied address opens the same search.
 * A link the page has not read yet is left as it came. The address drops the
 * search when the search leaves the screen.
 */
function useSearchAddress(
  search: Record<(typeof SEARCH_KEYS)[number], string | undefined>,
) {
  useEffect(() => {
    if (isOwnLink(window.location.search.slice(1))) writeLink(search);
  });
  useEffect(
    () => () =>
      writeLink(Object.fromEntries(SEARCH_KEYS.map((key) => [key, undefined]))),
    [],
  );
}

const RaidSearch = ({
  season,
  studentsMap,
  studentSearchMap,
  rankingPublished,
  videoEmptyKey,
  resultList,
  onResultListChange,
}: RaidComponentProps & {
  /** False for a raid that has videos but no ranking yet. */
  rankingPublished: boolean;
  /** Message key for a raid that has no video the search keeps. */
  videoEmptyKey: string;
  /** Which list the results show, parties or videos. */
  resultList: ResultList;
  onResultListChange: (list: ResultList) => void;
}) => {
  const { t } = useTranslations();
  // The search opens as its address has it.
  const [link] = useState(() => new URLSearchParams(window.location.search));
  // Untouched, the range is the raid's own bounds.
  const [pickedCountRange, setPartyCountRange] = useState(() => {
    const range = link.get("n");
    return range ? readCodes(range) : undefined;
  });

  const {
    ScoreRange,
    IncludeList,
    ExcludeList,
    Assist,
    HardExclude,
    AllowDuplicate,
    YoutubeOnly,
    setScoreRange,
    setIncludeList,
    setExcludeList,
    setAssist,
    setHardExclude,
    setAllowDuplicate,
    setYoutubeOnly,
    removeFilters,
  } = useBAStore();
  const searchMode = useSearchModeStore((s) => s.mode);
  const comboCodes = useSearchModeStore((s) => s.comboCodes);
  const searchModeContext = useSearchModeContext();

  const {
    page: Page,
    setPage,
    pageSize: PageSize,
    setPageSize,
  } = useListPage(link, [
    ScoreRange,
    Assist,
    pickedCountRange,
    AllowDuplicate,
    YoutubeOnly,
    season,
    resultList,
    searchModeContext,
  ]);

  const {
    data,
    videos,
    videosFailed,
    filterData,
    isLoading,
    highUsageStudentIds,
    highUsageLunaticStudentIds,
  } = useSearchData(season, rankingPublished);
  const PartyCountRange = useMemo(
    () => pickedCountRange ?? [data.minPartys, data.maxPartys],
    [pickedCountRange, data],
  );

  useSearchAddress({
    score: linkCodes(ScoreRange),
    in: linkChoices(IncludeList),
    ex: linkCodes(ExcludeList),
    as: linkCodes(Assist),
    n: linkCodes(pickedCountRange),
    hard: linkFlag(HardExclude),
    dup: linkFlag(!AllowDuplicate),
    yt: linkFlag(YoutubeOnly),
    mode: linkUnless(searchMode, "filter"),
    combo: linkCodes(comboCodes),
    page: linkUnless(Page, 1),
    size: linkUnless(PageSize, DEFAULT_PAGE_SIZE),
  });

  // Drop selections the loaded raid cannot satisfy.
  useEffect(() => {
    if (isLoading) return;

    const validIncludeList = IncludeList.filter((item) =>
      isIncludeAvailable(item, filterData.filters),
    );
    if (validIncludeList.length !== IncludeList.length) {
      setIncludeList(validIncludeList);
    }
    const validExcludeList = ExcludeList.filter(
      (code) => filterData.filters[code],
    );
    if (validExcludeList.length !== ExcludeList.length) {
      setExcludeList(validExcludeList);
    }
    if (!isAssistAvailable(Assist, filterData.assistFilters)) {
      setAssist(undefined);
    }
  }, [
    isLoading,
    filterData,
    IncludeList,
    ExcludeList,
    Assist,
    setIncludeList,
    setExcludeList,
    setAssist,
  ]);

  const filterOptions = useMemo(
    () => getFilters(filterData.filters, studentsMap, t) as FilterOption[],
    [filterData.filters, studentsMap, t],
  );

  const excludeOptions = useMemo(
    () =>
      Object.keys(filterData.filters).map((key) => {
        const code = parseInt(key);
        const mode = getModeLabel(code, t);
        return {
          value: code,
          label: mode ? `${studentsMap[key]} (${mode})` : studentsMap[key],
        };
      }),
    [filterData.filters, studentsMap, t],
  );

  const assistOptions = useMemo(
    () =>
      getFilters(filterData.assistFilters, studentsMap, t) as FilterOption[],
    [filterData.assistFilters, studentsMap, t],
  );

  const handleFilterChange = useCallback(
    (updates: Partial<PartyFilterState>) => {
      if ("scoreRange" in updates) setScoreRange(updates.scoreRange);
      if ("assist" in updates) setAssist(updates.assist);
      if (updates.includeList !== undefined)
        setIncludeList(updates.includeList);
      if (updates.excludeList !== undefined)
        setExcludeList(updates.excludeList);
      if (updates.hardExclude !== undefined)
        setHardExclude(updates.hardExclude);
      if (updates.allowDuplicate !== undefined)
        setAllowDuplicate(updates.allowDuplicate);
      if (updates.youtubeOnly !== undefined)
        setYoutubeOnly(updates.youtubeOnly);
      if (updates.partyCountRange !== undefined)
        setPartyCountRange(updates.partyCountRange);
    },
    [
      setScoreRange,
      setIncludeList,
      setExcludeList,
      setAssist,
      setHardExclude,
      setAllowDuplicate,
      setYoutubeOnly,
    ],
  );

  const results = useMemo(
    () =>
      filteredPartys(
        data,
        ScoreRange,
        Assist,
        PartyCountRange,
        AllowDuplicate,
        YoutubeOnly,
        searchModeContext,
      ),
    [
      data,
      ScoreRange,
      Assist,
      PartyCountRange,
      AllowDuplicate,
      YoutubeOnly,
      searchModeContext,
    ],
  );

  const videoResults = useMemo(
    () =>
      filterVideos(
        videos ?? [],
        ScoreRange,
        Assist,
        PartyCountRange,
        AllowDuplicate,
        searchModeContext,
      ),
    [
      videos,
      ScoreRange,
      Assist,
      PartyCountRange,
      AllowDuplicate,
      searchModeContext,
    ],
  );

  const groupedResults = useMemo(() => {
    if (searchModeContext.kind !== "pool") return null;
    return groupByComposition(results);
  }, [results, searchModeContext.kind]);

  const displayCount = groupedResults?.length ?? results.length;
  const listLength = {
    party: displayCount,
    video: videoResults.length,
  }[rankingPublished ? resultList : "video"];
  // A narrower search can leave fewer pages than the one being shown.
  const shownPage = Math.min(
    Page,
    Math.max(1, Math.ceil(listLength / PageSize)),
  );

  const handleScoreJump = (targetScore: number) => {
    const scores = groupedResults
      ? groupedResults.map((group) => group.representative.party.score)
      : results.map(({ party }) => party.score);
    if (scores.length === 0) return;
    setPage(Math.floor(closestScoreIndex(scores, targetScore) / PageSize) + 1);
  };

  const currentFilters: PartyFilterState = useMemo(
    () => ({
      scoreRange: ScoreRange,
      includeList: IncludeList,
      excludeList: ExcludeList,
      assist: Assist,
      partyCountRange: PartyCountRange as [number, number],
      hardExclude: HardExclude,
      allowDuplicate: AllowDuplicate,
      youtubeOnly: YoutubeOnly,
    }),
    [
      ScoreRange,
      IncludeList,
      ExcludeList,
      Assist,
      PartyCountRange,
      HardExclude,
      AllowDuplicate,
      YoutubeOnly,
    ],
  );

  if (isLoading || !studentSearchMap) return <Loading />;

  const usesStudentLists = searchMode === "filter";
  const activeCount = countActiveFilters(
    currentFilters,
    data.minPartys,
    data.maxPartys,
    usesStudentLists,
  );
  const panel = (
    <SearchPanel
      filters={currentFilters}
      onFilterChange={handleFilterChange}
      onReset={removeFilters}
      filterOptions={filterOptions}
      excludeOptions={excludeOptions}
      assistOptions={assistOptions}
      minPartys={data.minPartys}
      maxPartys={data.maxPartys}
      studentSearchMap={studentSearchMap}
      usesStudentLists={usesStudentLists}
      activeCount={activeCount}
      onScoreJump={handleScoreJump}
    >
      <ModeUI
        highUsageStudentIds={highUsageStudentIds}
        highUsageLunaticStudentIds={highUsageLunaticStudentIds}
      />
    </SearchPanel>
  );
  const renderVideos = (heading: React.ReactNode) => (
    <VideoResults
      raidId={season}
      videos={videoResults}
      ranking={data.parties}
      heading={heading}
      emptyMessage={t(videosFailed ? "ui.errorPage.title" : videoEmptyKey)}
      page={shownPage}
      pageSize={PageSize}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
    />
  );
  const renderParties = (heading: React.ReactNode) => (
    <ResultColumn
      heading={heading}
      emptyMessage={t("party.filter.noResults")}
      total={displayCount}
      page={shownPage}
      pageSize={PageSize}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
    >
      <PartyPage
        results={results}
        groupedResults={groupedResults}
        season={season}
        page={shownPage}
        pageSize={PageSize}
      />
    </ResultColumn>
  );

  return (
    <SearchLayout
      panel={panel}
      activeCount={activeCount}
      partyLabel={
        t("party.partyResults").replace("{n}", displayCount.toLocaleString()) +
        (groupedResults ? ` (${results.length.toLocaleString()})` : "")
      }
      // A list that failed to load has no count to give.
      videoLabel={
        videosFailed
          ? t("common.videos")
          : t("party.videoResults").replace(
              "{n}",
              videoResults.length.toLocaleString(),
            )
      }
      renderParties={rankingPublished ? renderParties : null}
      renderVideos={renderVideos}
      shownList={resultList}
      setShownList={onResultListChange}
    />
  );
};

export default RaidSearch;
