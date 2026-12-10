"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import useBAStore from "@/store/useBAStore";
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

/**
 * Opens what a link asks for: a student's related records link
 * /party?season=S89-0 to that season's summary, and the video menu links the
 * video list. The query is cleared once read, so the same link works again
 * from this page.
 */
function DeepLinks({ onVideoList }: { onVideoList: () => void }) {
  const params = useSearchParams();
  const { setV3Season, setPartyTab } = useBAStore();
  useEffect(() => {
    if (params.size === 0) return;
    const season = params.get("season");
    if (season) {
      setV3Season(season);
      setPartyTab("summary");
    }
    if (params.get(RESULT_LIST_PARAM) === "video") {
      setPartyTab("search");
      onVideoList();
    }
    window.history.replaceState(null, "", window.location.pathname);
  }, [params, setV3Season, setPartyTab, onVideoList]);
  return null;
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

export default function PartyPage() {
  const { V3Season, setV3Season, PartyTab, setPartyTab } = useBAStore();
  const { studentsMap, studentSearchMap } = useStudentMaps();
  const { raids, isLoading } = useRaids();
  const [summaryLevel, setSummaryLevel] = useState<"T" | "L">("T");
  const { t, locale } = useTranslations();
  const [now] = useState(() => Date.now());
  const [resultList, setResultList] = useState<ResultList>("party");
  const showVideoList = useCallback(() => {
    setResultList("video");
    // The all-raid list has no video tab, so the menu opens the newest raid's.
    if (V3Season === RECENT_VIDEOS) setV3Season(selectedRaid(raids, "").id);
  }, [V3Season, setV3Season, raids]);

  const raidInfos = raids.map((raid) => ({
    value: raid.id,
    label: getRaidName(raid, locale),
    badge: getRaidStatusText(raid, t, now),
  }));

  // 로딩 중이거나 데이터가 없으면 로딩 화면 표시
  if (isLoading || raids.length === 0) {
    return (
      <Page>
        <p className="ba-empty">{t("common.loading")}</p>
      </Page>
    );
  }

  const currentRaid = selectedRaid(raids, V3Season);
  const view = viewOf(V3Season, currentRaid);
  const tab = shownTab(PartyTab);
  const isWide = usesFullWidth(view, tab);
  const season = currentRaid.id;
  const search = (
    <RaidSearch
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
        <Suspense>
          <DeepLinks onVideoList={showVideoList} />
        </Suspense>
        {/* The raid select stands over the conditions and the tabs over the
          results, so both rows of the page share their columns. */}
        <div className="ba-shell items-center">
          <SingleSelect
            options={[
              ...raidInfos,
              { value: RECENT_VIDEOS, label: t("party.recentVideos") },
            ]}
            value={view === "recent" ? RECENT_VIDEOS : season}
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
