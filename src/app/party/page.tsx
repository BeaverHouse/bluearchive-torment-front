"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import useBAStore from "@/store/useBAStore";
import useSearchModeStore from "@/store/useSearchModeStore";
import {
  isOwnLink,
  readChoices,
  readCodes,
  writeLink,
} from "@/lib/search-link";
import RaidSearch from "@/components/features/raid/raid-search";
import RaidSummary from "@/components/features/raid/raid-summary";
import { SeasonNoteCard } from "@/components/features/wiki/season-note-card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/design-system/components/ui/tabs";
import { Page } from "@/design-system/components/common/Page";
import { SingleSelect } from "@/design-system/components/ui/custom/single-select";
import { useStudentMaps } from "@/hooks/use-student-maps";
import {
  useRaids,
  getRaidName,
  getRaidStatus,
  getRaidStatusText,
} from "@/hooks/use-raids";
import { useTranslations } from "@/lib/i18n";
import { trackEvent } from "@/utils/analytics";
import type { RaidComponentProps, RaidInfo } from "@/types/raid";
import { RecentVideos } from "@/components/features/video/recent-videos";
import { RESULT_LIST_PARAM } from "@/constants/video-list";
import type { ResultList } from "@/components/features/raid/raid-search";

// The raid select's choice for every raid's newest videos instead of one raid.
const RECENT_VIDEOS = "all";

// The saved choice, or the newest raid with a ranking when nothing fits it.
function selectedRaid(raids: RaidInfo[], id: string): RaidInfo {
  return (
    raids.find((raid) => raid.id === id) ??
    raids.find((raid) => raid.party_updated) ??
    raids[0]
  );
}

// What the page shows: every raid's recent videos, one raid's videos alone
// while its ranking is not published, or the raid's search and summary.
function viewOf(choice: string, raid: RaidInfo): "recent" | "videos" | "tabs" {
  if (choice === RECENT_VIDEOS) return "recent";
  return raid.party_updated ? "tabs" : "videos";
}

// A browser that last saw the removed trends tab opens the search.
function shownTab(saved: string): "search" | "summary" {
  return saved === "summary" ? "summary" : "search";
}

// The search needs the full grid; the summary reads best in a column, so the
// header narrows with it and stays aligned.
function usesFullWidth(view: string, tab: string): boolean {
  return view !== "tabs" || tab === "search";
}

// Why a raid shows no video: it has not started, is still running, or none fits.
function videoEmptyKey(raid: RaidInfo, now: number): string {
  const status = getRaidStatus(raid, now);
  return status === "upcoming" || status === "ongoing"
    ? `videoAnalysis.empty.${status}`
    : "videoAnalysis.empty.default";
}

const codesOf = (text: string | null) => (text ? readCodes(text) : undefined);

// The search a link names. A condition the link leaves out is one it does not
// set, so the browser's saved search gives way to the link's whole.
function openSearch(params: URLSearchParams) {
  const mode = params.get("mode");
  useBAStore.setState({
    ScoreRange: codesOf(params.get("score")) as [number, number] | undefined,
    IncludeList: readChoices(params.get("in")),
    ExcludeList: codesOf(params.get("ex")) ?? [],
    Assist: codesOf(params.get("as")),
    HardExclude: params.has("hard"),
    AllowDuplicate: !params.has("dup"),
    YoutubeOnly: params.has("yt"),
  });
  useSearchModeStore.setState({
    mode: mode === "pool" || mode === "single" ? mode : "filter",
    comboCodes: codesOf(params.get("combo")) ?? [],
  });
}

/**
 * The page's state the address holds besides the search conditions: which list
 * shows and which level the summary is of. A link that names a season is a
 * whole view, opening that season's summary or its search as the link has it;
 * one without, as the video menu's, only switches the list. Nothing renders
 * the search before the link is read, so the search starts from the link.
 */
function useLinkedView() {
  const params = useSearchParams();
  // How many links were read, counting the address the page opened on.
  const [linksRead, setLinksRead] = useState(0);
  const [resultList, setResultList] = useState<ResultList>("party");
  const [summaryLevel, setSummaryLevel] = useState<"T" | "L">("T");
  useEffect(() => {
    const own = isOwnLink(params.toString());
    if (!own) {
      const season = params.get("season");
      const tab = params.get("tab") === "summary" ? "summary" : "search";
      const list = params.get(RESULT_LIST_PARAM) === "video";
      if (season) {
        useBAStore.setState({ V3Season: season, PartyTab: tab });
        setSummaryLevel(params.get("level") === "L" ? "L" : "T");
        setResultList(list ? "video" : "party");
        if (tab === "search") openSearch(params);
      } else if (list) {
        // The all-raid list has no video tab, so the menu opens the newest raid's.
        useBAStore.setState(({ V3Season }) => ({
          PartyTab: "search",
          V3Season: V3Season === RECENT_VIDEOS ? "" : V3Season,
        }));
        setResultList("video");
      }
      // The address as it stands is now the page's own.
      writeLink({});
    }
    setLinksRead((count) => (own ? count || 1 : count + 1));
  }, [params]);
  return {
    params,
    linksRead,
    resultList,
    setResultList,
    summaryLevel,
    setSummaryLevel,
  };
}

function LoadingPage() {
  const { t } = useTranslations();
  return (
    <Page>
      <p className="ba-empty">{t("common.loading")}</p>
    </Page>
  );
}

function SummaryTab({
  raid,
  label,
  summaryLevel,
  onSummaryLevelChange,
  studentsMap,
  studentSearchMap,
}: Pick<RaidComponentProps, "studentsMap" | "studentSearchMap"> & {
  raid: RaidInfo;
  label: string;
  summaryLevel: "T" | "L";
  onSummaryLevelChange: (level: "T" | "L") => void;
}) {
  // Only a season with Lunatic offers the choice between the two levels.
  const hasLunatic = raid.top_level === "L";
  const summary = (
    <RaidSummary
      season={raid.id}
      seasonDescription={label}
      seasonNameKo={raid.name_ko ?? raid.name}
      studentsMap={studentsMap}
      studentSearchMap={studentSearchMap}
      level={hasLunatic ? summaryLevel : raid.top_level}
    />
  );
  return (
    <>
      <SeasonNoteCard raidId={raid.id} />
      {hasLunatic ? (
        <Tabs
          value={summaryLevel}
          onValueChange={(v) => onSummaryLevelChange(v as "T" | "L")}
        >
          <TabsList>
            <TabsTrigger value="T">Torment</TabsTrigger>
            <TabsTrigger value="L">Lunatic</TabsTrigger>
          </TabsList>
          {summary}
        </Tabs>
      ) : (
        summary
      )}
    </>
  );
}

function PartyView({ raids }: { raids: RaidInfo[] }) {
  const { V3Season, setV3Season, PartyTab, setPartyTab } = useBAStore();
  const { studentsMap, studentSearchMap } = useStudentMaps();
  const { t, locale } = useTranslations();
  const [now] = useState(() => Date.now());
  const {
    params,
    linksRead,
    resultList,
    setResultList,
    summaryLevel,
    setSummaryLevel,
  } = useLinkedView();

  const raidInfos = raids.map((raid) => ({
    value: raid.id,
    label: getRaidName(raid, locale),
    badge: getRaidStatusText(raid, t, now),
  }));

  const currentRaid = selectedRaid(raids, V3Season);
  const view = viewOf(V3Season, currentRaid);
  const tab = shownTab(PartyTab);
  const isWide = usesFullWidth(view, tab);
  const season = currentRaid.id;
  const choice = view === "recent" ? RECENT_VIDEOS : season;

  useEffect(() => {
    if (linksRead === 0) return;
    writeLink({
      season: choice,
      tab: tab === "summary" ? tab : undefined,
      [RESULT_LIST_PARAM]: resultList === "video" ? resultList : undefined,
      level: summaryLevel === "L" ? summaryLevel : undefined,
    });
  }, [linksRead, params, choice, tab, resultList, summaryLevel]);

  if (linksRead === 0) return <LoadingPage />;

  const search = (
    <RaidSearch
      // A link read while the search shows opens the search anew, on its page.
      key={linksRead}
      season={season}
      studentsMap={studentsMap}
      studentSearchMap={studentSearchMap}
      level="NOUSE"
      rankingPublished={currentRaid.party_updated}
      videoEmptyKey={videoEmptyKey(currentRaid, now)}
      resultList={resultList}
      onResultListChange={setResultList}
    />
  );

  return (
    <Page width={isWide ? "wide" : "read"}>
      <Tabs
        value={tab}
        onValueChange={(v) => setPartyTab(v as "search" | "summary")}
      >
        {/* The raid select stands over the conditions and the tabs over the
          results, so both rows of the page share their columns. */}
        <div className="ba-shell items-center">
          <SingleSelect
            options={[
              ...raidInfos,
              { value: RECENT_VIDEOS, label: t("party.recentVideos") },
            ]}
            value={choice}
            onChange={(value) => {
              setV3Season(value);
              trackEvent("party_search_raid", { raid_filter: value });
            }}
            placeholder={t("common.raidSelectPlaceholder")}
          />
          {view === "tabs" && (
            <TabsList className={isWide ? "lg:w-80" : ""}>
              <TabsTrigger value="search">{t("party.tab.search")}</TabsTrigger>
              <TabsTrigger value="summary">
                {t("party.tab.summary")}
              </TabsTrigger>
            </TabsList>
          )}
        </div>
        {view === "recent" && <RecentVideos />}
        {view === "videos" && search}
        {view === "tabs" && (
          <>
            <TabsContent value="search">{search}</TabsContent>
            <TabsContent value="summary" className="ba-list">
              <SummaryTab
                raid={currentRaid}
                label={getRaidName(currentRaid, locale)}
                summaryLevel={summaryLevel}
                onSummaryLevelChange={setSummaryLevel}
                studentsMap={studentsMap}
                studentSearchMap={studentSearchMap}
              />
            </TabsContent>
          </>
        )}
      </Tabs>
    </Page>
  );
}

export default function PartyPage() {
  const { raids, isLoading } = useRaids();
  if (isLoading || raids.length === 0) return <LoadingPage />;
  return (
    <Suspense>
      <PartyView raids={raids} />
    </Suspense>
  );
}
