"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import useBAStore from "@/store/useBAStore";
import { Button } from "@/components/ui/button";
import {
  Users,
  Target,
  TrendingUp,
  Search,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  Star,
  Award,
} from "lucide-react";
import { Youtube } from "@/components/ui/brand-icons";
import { VideoIcon } from "@radix-ui/react-icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CharTableType,
  EssentialCharacter,
  HighImpactCharacter,
  RaidComponentProps,
  RaidSummaryData,
} from "@/types/raid";
import PartyCard from "../party-card";
import Loading from "@/components/common/loading";
import CardWrapper from "@/components/common/card-wrapper";
import { CharacterUsageTable } from "../character-usage-table";
import { PlatinumStats } from "../platinum-cuts";
import { CharacterAvatar } from "@/components/common/character-image";
import { getCharacterName } from "@/utils/character";
import { PartyCompositionChart } from "./PartyCompositionChart";
import { CharacterGrowthStats } from "./CharacterGrowthStats";
import { AronaCardComment } from "@/components/features/wiki/arona-card-comment";
import {
  createCharTableData,
  createPartyCountData,
} from "./utils/raidDataTransform";
import { generateSearchKeyword } from "@/utils/raid";
import { useSectionView } from "@/hooks/use-section-view";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";
import { ContextHelp } from "@/components/common/context-help";

/* ------------------------------------------------------------------ */
/*  Types & helpers                                                    */
/* ------------------------------------------------------------------ */

type SectionId =
  | "platinum_stats"
  | "key_characters"
  | "top_5_party"
  | "party_composition"
  | "special_clears"
  | "character_details";

const SECTION_LABELS: Record<SectionId, string> = {
  platinum_stats: "party.summary.platinum",
  key_characters: "party.summary.keyChars",
  top_5_party: "party.summary.top5",
  party_composition: "party.summary.partyRatio.title",
  special_clears: "party.summary.specialClears",
  character_details: "party.summary.charDetails",
};

function SummarySection({
  section,
  children,
}: {
  section: SectionId;
  children: React.ReactNode;
}) {
  const ref = useSectionView("summary_section_view", section);
  return (
    <div id={section} className="scroll-mt-28" ref={ref}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Collapsible card (Tier 3)                                          */
/* ------------------------------------------------------------------ */

function CollapsibleCard({
  icon,
  title,
  children,
  defaultOpen = false,
}: {
  icon?: React.ReactNode;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="mx-0 my-2 gap-3">
      <CardHeader className="px-3 sm:px-6">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex w-full items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <CardTitle className="flex items-center gap-2">
            {icon}
            {title}
          </CardTitle>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </CardHeader>
      {open && (
        <CardContent className="px-3 py-1 sm:px-6">{children}</CardContent>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Sticky section nav                                                 */
/* ------------------------------------------------------------------ */

function SummaryNav({
  sections,
  t,
}: {
  sections: SectionId[];
  t: (k: string) => string;
}) {
  const [active, setActive] = useState<SectionId>(sections[0]);
  const navRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const els = sections
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          ratios.set(entry.target.id, entry.intersectionRatio);
        let best = sections[0];
        let bestRatio = 0;
        for (const id of sections) {
          const r = ratios.get(id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            best = id;
          }
        }
        if (bestRatio > 0) setActive(best);
      },
      { threshold: [0, 0.1, 0.5, 1] },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    const btn = btnRefs.current.get(active);
    const nav = navRef.current;
    if (!btn || !nav) return;
    const left = btn.offsetLeft - nav.offsetWidth / 2 + btn.offsetWidth / 2;
    nav.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <nav className="sticky top-14 z-30 -mx-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
      <div className="max-w-[800px] mx-auto px-4">
        <div
          ref={navRef}
          className="flex gap-1.5 overflow-x-auto py-2"
          style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}
        >
          {sections.map((id) => (
            <button
              key={id}
              ref={(el) => {
                if (el) btnRefs.current.set(id, el);
              }}
              onClick={() =>
                document
                  .getElementById(id)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                id === active
                  ? "bg-sky-500 text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {t(SECTION_LABELS[id])}
            </button>
          ))}
          <ContextHelp
            label={t("common.contextHelp")}
            title={t("party.help.summary.title")}
            items={[
              t("party.help.summary.sample"),
              t("party.help.summary.essential"),
              t("party.help.summary.impact"),
              t("party.help.summary.partyCount"),
              t("party.help.summary.top5"),
            ]}
            align="start"
          />
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

type StudentsMap = RaidComponentProps["studentsMap"];

// The share of the 20,000 ranked clears a level's clear count reaches.
const clearPercent = (clearCount: number) =>
  (Math.min(clearCount, 20000) / 20000) * 100;

function SearchKeywordCard({ keyword }: { keyword: string }) {
  const { t } = useTranslations();
  const [copied, setCopied] = useState(false);
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(keyword)}`;

  const handleCopyKeyword = async () => {
    try {
      await navigator.clipboard.writeText(keyword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mb-4 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
      <div className="flex items-center gap-2 mb-2">
        <Search className="h-4 w-4 text-sky-500" />
        <span className="text-sm font-medium">{t("party.summary.search")}</span>
      </div>
      <code
        className="block w-full rounded bg-muted px-2 py-1.5 text-sm truncate mb-2"
        title={keyword}
      >
        {keyword}
      </code>
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCopyKeyword}
          className="flex-1 gap-1"
        >
          {copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{copied ? t("common.copied") : t("common.copy")}</span>
        </Button>
        <a
          href={youtubeSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1"
        >
          <Button
            type="button"
            size="sm"
            className="w-full gap-1 border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/45 dark:text-rose-200 dark:hover:bg-rose-950/70"
          >
            <Youtube className="h-4 w-4" />
            <span>YouTube</span>
          </Button>
        </a>
      </div>
    </div>
  );
}

// Opens the season's search, which lists its videos.
function VideoLinkButton() {
  const { t } = useTranslations();
  const { setPartyTab } = useBAStore();
  return (
    <button
      type="button"
      onClick={() => setPartyTab("search")}
      className="group w-full rounded-lg border-2 border-sky-500 bg-sky-500/5 hover:bg-sky-500/10 transition-colors p-4 text-left flex items-center gap-3"
    >
      <div className="rounded-full bg-sky-500 p-2 shrink-0">
        <VideoIcon className="h-5 w-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-base font-semibold text-sky-700 dark:text-sky-300">
          {t("party.summary.videoLink")}
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {t("party.summary.videoLinkDesc")}
        </div>
      </div>
      <ChevronRight className="h-5 w-5 text-sky-500 shrink-0 group-hover:translate-x-1 transition-transform" />
    </button>
  );
}

function PlatinumSection({
  data,
  level,
  tormentClearCount,
  lunaticClearCount,
}: {
  data: RaidSummaryData;
  level: string;
  tormentClearCount: number;
  lunaticClearCount: number;
}) {
  const isTormentLevel = level === "T" || level === "I";
  return (
    <PlatinumStats
      clearCount={data.clearCount || 0}
      clearPercent={clearPercent(
        isTormentLevel ? tormentClearCount : lunaticClearCount,
      )}
      platinumCuts={data.platinumCuts || []}
      partPlatinumCuts={data.partPlatinumCuts}
      lunaticClearPercent={
        isTormentLevel && lunaticClearCount > 0
          ? clearPercent(lunaticClearCount)
          : undefined
      }
    />
  );
}

function EssentialGrid({
  characters,
  studentsMap,
}: {
  characters: EssentialCharacter[];
  studentsMap: StudentsMap;
}) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
      {characters.map((char) => (
        <div
          key={char.studentId}
          className="flex flex-col items-center gap-1 p-1"
        >
          <Link href={`/students/${char.studentId}`}>
            <CharacterAvatar
              studentId={char.studentId}
              name={getCharacterName(char.studentId, studentsMap)}
            />
          </Link>
          <span className="text-xs font-medium truncate w-full text-center">
            {getCharacterName(char.studentId, studentsMap)}
          </span>
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
            {(char.ratio * 100).toFixed(1)}%
          </span>
        </div>
      ))}
    </div>
  );
}

function HighImpactList({
  characters,
  studentsMap,
}: {
  characters: HighImpactCharacter[];
  studentsMap: StudentsMap;
}) {
  const { t } = useTranslations();
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {characters.map((char) => (
        <div
          key={char.studentId}
          className="flex items-center gap-3 p-2 rounded-lg"
        >
          <Link href={`/students/${char.studentId}`}>
            <CharacterAvatar
              studentId={char.studentId}
              name={getCharacterName(char.studentId, studentsMap)}
            />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm truncate">
              {getCharacterName(char.studentId, studentsMap)}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {t("party.summary.highImpact.best").replace(
                "{n}",
                String(char.topRank),
              )}
              {" / "}
              {t("party.summary.highImpact.without").replace(
                "{n}",
                char.withoutBestRank === 0
                  ? "20000+"
                  : String(char.withoutBestRank),
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CharRow({ char }: { char: CharTableType }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg">
      <Link href={`/students/${char.studentId}`}>
        <CharacterAvatar studentId={char.studentId} name={char.name} />
      </Link>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm truncate">{char.name}</div>
        <div className="text-sm font-bold text-sky-600 dark:text-sky-400">
          {char.percent.toFixed(1)}%
        </div>
      </div>
    </div>
  );
}

function AssistsList({ assists }: { assists: CharTableType[] }) {
  const { t } = useTranslations();
  const [showAll, setShowAll] = useState(false);
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {assists.slice(0, 3).map((char) => (
          <CharRow key={char.studentId} char={char} />
        ))}
      </div>
      {assists.length > 3 && (
        <>
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 mt-3 hover:underline"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform ${showAll ? "rotate-180" : ""}`}
            />
            {showAll
              ? t("party.summary.showLess")
              : t("party.summary.showMore").replace(
                  "{n}",
                  String(assists.length - 3),
                )}
          </button>
          {showAll && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
              {assists.slice(3).map((char) => (
                <CharRow key={char.studentId} char={char} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

interface KeyCharacterPanel {
  value: string;
  label: string;
  descKey: string;
  content: React.ReactNode;
}

function KeyCharacters({
  essential,
  highImpact,
  assists,
  studentsMap,
}: {
  essential: EssentialCharacter[];
  highImpact: HighImpactCharacter[];
  assists: CharTableType[];
  studentsMap: StudentsMap;
}) {
  const { t } = useTranslations();
  const panels: KeyCharacterPanel[] = [];
  if (essential.length > 0) {
    panels.push({
      value: "essential",
      label: "Must-Have",
      descKey: "party.summary.essential.desc",
      content: (
        <EssentialGrid characters={essential} studentsMap={studentsMap} />
      ),
    });
  }
  if (highImpact.length > 0) {
    panels.push({
      value: "high_impact",
      label: "High Impact",
      descKey: "party.summary.highImpact.desc",
      content: (
        <HighImpactList characters={highImpact} studentsMap={studentsMap} />
      ),
    });
  }
  if (assists.length > 0) {
    panels.push({
      value: "assistants",
      label: "Assist",
      descKey: "party.summary.topAssist.desc",
      content: <AssistsList assists={assists} />,
    });
  }

  // One panel shows alone; more become tabs, each with its description.
  const body =
    panels.length === 1 ? (
      panels[0].content
    ) : (
      <Tabs defaultValue={panels[0].value} className="w-full">
        <TabsList
          className={`grid w-full ${panels.length === 3 ? "grid-cols-3" : "grid-cols-2"} mb-3`}
        >
          {panels.map((panel) => (
            <TabsTrigger
              key={panel.value}
              value={panel.value}
              className="text-xs sm:text-sm"
            >
              {panel.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {panels.map((panel) => (
          <TabsContent key={panel.value} value={panel.value}>
            <p className="text-xs text-muted-foreground mb-3">
              {t(panel.descKey)}
            </p>
            {panel.content}
          </TabsContent>
        ))}
      </Tabs>
    );

  return (
    <CardWrapper
      icon={<Star className="h-5 w-5 text-sky-500" />}
      title={t("party.summary.keyChars")}
    >
      {body}
    </CardWrapper>
  );
}

// Each party is six slots in a row of the underscore-joined student list.
function partiesOf(partyString: string): number[][] {
  const students = partyString.split("_").map(Number);
  const parties = [];
  for (let i = 0; i < students.length; i += 6)
    parties.push(students.slice(i, i + 6));
  return parties;
}

function TopParties({ top5Partys = [] }: { top5Partys?: [string, number][] }) {
  const { t } = useTranslations();
  return (
    <CardWrapper
      icon={<Users className="h-5 w-5 text-sky-500" />}
      title={t("party.summary.top5")}
      description={t("party.summary.charNoteWeapon")}
    >
      <div className="space-y-3">
        {top5Partys.map(([partyString, count], idx) => (
          <PartyCard
            key={idx}
            embedded
            rank={idx + 1}
            value={count}
            valueSuffix={t("party.summary.users")}
            parties={partiesOf(partyString)}
          />
        ))}
      </div>
    </CardWrapper>
  );
}

function SpecialClear({
  icon,
  title,
  note,
  clear,
}: {
  icon: React.ReactNode;
  title: string;
  note: string;
  clear: NonNullable<RaidSummaryData["maxPartyUser"]>;
}) {
  const { t } = useTranslations();
  return (
    <div>
      <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
        {icon}
        {title}
        <span className="text-xs text-muted-foreground font-normal">
          {note}
        </span>
      </h4>
      <PartyCard
        embedded
        rank={clear.rank}
        value={clear.score}
        valueSuffix={t("common.points")}
        parties={clear.partyData}
        skillOrders={clear.skillOrders}
      />
    </div>
  );
}

function SpecialClears({
  minUEUser,
  maxPartyUser,
}: Pick<RaidSummaryData, "minUEUser" | "maxPartyUser">) {
  const { t } = useTranslations();
  return (
    <CollapsibleCard
      icon={<Award className="h-5 w-5 text-sky-500" />}
      title={t("party.summary.specialClears")}
    >
      <div className="space-y-4">
        {minUEUser && (
          <SpecialClear
            icon={<Target className="h-4 w-4 text-sky-500" />}
            title={t("party.summary.minUe.title")}
            note={t("party.summary.minUe.desc").replace(
              "{n}",
              String(minUEUser.ueCount),
            )}
            clear={minUEUser}
          />
        )}
        {maxPartyUser && (
          <SpecialClear
            icon={<Users className="h-4 w-4 text-sky-500" />}
            title={t("party.summary.maxParty.title")}
            note={t("party.summary.maxParty.desc").replace(
              "{n}",
              String(maxPartyUser.partyData.length),
            )}
            clear={maxPartyUser}
          />
        )}
      </div>
    </CollapsibleCard>
  );
}

function CharacterDetails({
  data,
  studentsMap,
  studentSearchMap = {},
}: Pick<RaidComponentProps, "studentsMap" | "studentSearchMap"> & {
  data: RaidSummaryData;
}) {
  const { t } = useTranslations();
  const clearCount = data.clearCount || 0;
  return (
    <CollapsibleCard
      icon={<TrendingUp className="h-5 w-5 text-sky-500" />}
      title={t("party.summary.charDetails")}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CharacterUsageTable
            title="STRIKER"
            data={createCharTableData(
              data.filters,
              clearCount,
              studentsMap,
              "1",
            )}
          />
          <CharacterUsageTable
            title="SPECIAL"
            data={createCharTableData(
              data.filters,
              clearCount,
              studentsMap,
              "2",
            )}
          />
        </div>
        <CharacterGrowthStats
          filters={data.filters}
          studentsMap={studentsMap}
          studentSearchMap={studentSearchMap}
        />
      </div>
    </CollapsibleCard>
  );
}

function SummaryBody({
  season,
  level,
  data,
  tormentClearCount,
  lunaticClearCount,
  searchKeyword,
  studentsMap,
  studentSearchMap,
}: Pick<RaidComponentProps, "studentsMap" | "studentSearchMap"> & {
  season: string;
  level: string;
  data: RaidSummaryData;
  tormentClearCount: number;
  lunaticClearCount: number;
  searchKeyword: string;
}) {
  const { t } = useTranslations();
  const essential = data.essentialCharacters ?? [];
  const highImpact = data.highImpactCharacters ?? [];
  const assists = createCharTableData(
    data.assistFilters,
    data.clearCount || 0,
    studentsMap,
  ).filter((item) => item.percent >= 1);

  const shown: Record<SectionId, boolean> = {
    platinum_stats: (data.platinumCuts?.length ?? 0) > 0,
    key_characters: essential.length + highImpact.length + assists.length > 0,
    top_5_party: true,
    party_composition: true,
    special_clears: Boolean(data.minUEUser || data.maxPartyUser),
    character_details: true,
  };
  const sections = (Object.keys(SECTION_LABELS) as SectionId[]).filter(
    (section) => shown[section],
  );

  const content: Record<SectionId, React.ReactNode> = {
    platinum_stats: (
      <PlatinumSection
        data={data}
        level={level}
        tormentClearCount={tormentClearCount}
        lunaticClearCount={lunaticClearCount}
      />
    ),
    key_characters: (
      <KeyCharacters
        essential={essential}
        highImpact={highImpact}
        assists={assists}
        studentsMap={studentsMap}
      />
    ),
    top_5_party: <TopParties top5Partys={data.top5Partys} />,
    party_composition: (
      <PartyCompositionChart
        data={createPartyCountData(data.partyCounts, data.clearCount || 0)}
      />
    ),
    special_clears: (
      <SpecialClears
        minUEUser={data.minUEUser}
        maxPartyUser={data.maxPartyUser}
      />
    ),
    character_details: (
      <CharacterDetails
        data={data}
        studentsMap={studentsMap}
        studentSearchMap={studentSearchMap}
      />
    ),
  };

  return (
    <div className="container mx-auto py-4 sm:py-8 max-w-7xl">
      <SummaryNav sections={sections} t={t} />

      <div className="mb-4">
        {searchKeyword && <SearchKeywordCard keyword={searchKeyword} />}
        <VideoLinkButton />
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <SummarySection key={section} section={section}>
            {content[section]}
            <AronaCardComment
              raidId={season}
              section={section}
              lunatic={level === "L"}
            />
          </SummarySection>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

async function fetchSummaryFile(path: string) {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_CDN_URL}/batorment/v3/${path}`,
  );
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return await response.json();
}

// The chosen level's summary, with the filter file of that level.
function levelSummary(
  summary: {
    torment: RaidSummaryData;
    lunatic: RaidSummaryData;
    platinumCuts?: RaidSummaryData["platinumCuts"];
    partPlatinumCuts?: RaidSummaryData["partPlatinumCuts"];
  },
  filter: Partial<Pick<RaidSummaryData, "filters" | "assistFilters">>,
  level: string,
): RaidSummaryData {
  return {
    ...(level === "L" ? summary.lunatic : summary.torment),
    filters: filter.filters || {},
    assistFilters: filter.assistFilters || {},
    platinumCuts: summary.platinumCuts,
    partPlatinumCuts: summary.partPlatinumCuts,
  };
}

const RaidSummary = ({
  season,
  seasonDescription,
  seasonNameKo,
  studentsMap,
  studentSearchMap,
  level,
}: RaidComponentProps) => {
  const { t } = useTranslations();

  // 탭 클릭이 아니라 요약 노출 기준으로 발화 — localStorage로 복원된 진입과
  // 요약을 보는 중의 시즌/난이도 변경까지 모두 집계된다.
  useEffect(() => {
    trackEvent("summary_view", {
      season,
      difficulty: level === "L" ? "lunatic" : "torment",
    });
  }, [season, level]);

  const summaryQuery = useQuery({
    queryKey: ["getSummaryData", season],
    queryFn: () => fetchSummaryFile(`summary/${season}.json`),
    throwOnError: true,
  });
  const filterQuery = useQuery({
    queryKey: ["getFilterData", season, level],
    queryFn: () =>
      fetchSummaryFile(
        `${level === "L" ? "lunatic-filter" : "nonlunatic-filter"}/${season}.json`,
      ),
    throwOnError: true,
  });

  if (summaryQuery.isLoading || filterQuery.isLoading) return <Loading />;

  if (!summaryQuery.data || !filterQuery.data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900" />
      </div>
    );
  }

  const data = levelSummary(summaryQuery.data, filterQuery.data, level);

  if (data.clearCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Image
          src="/empty.webp"
          alt="Empty"
          width={192}
          height={192}
          className="mb-4"
        />
        <p className="text-muted-foreground text-lg">
          {t("party.summary.empty")}
        </p>
      </div>
    );
  }

  return (
    <SummaryBody
      season={season}
      level={level}
      data={data}
      tormentClearCount={summaryQuery.data.torment.clearCount}
      lunaticClearCount={summaryQuery.data.lunatic.clearCount}
      searchKeyword={generateSearchKeyword(
        seasonNameKo ?? seasonDescription ?? "",
        level === "L" || level === "T" ? level : "",
      )}
      studentsMap={studentsMap}
      studentSearchMap={studentSearchMap}
    />
  );
};

export default RaidSummary;
