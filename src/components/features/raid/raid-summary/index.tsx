"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import useBAStore from "@/store/useBAStore";
import { Button } from "@/design-system/components/ui/button";
import { Copy, Check } from "lucide-react";
import { Youtube } from "@/design-system/components/ui/brand-icons";
import {
  CharTableType,
  EssentialCharacter,
  HighImpactCharacter,
  RaidComponentProps,
  RaidSummaryData,
} from "@/types/raid";
import PartyCard from "../party-card";
import Loading from "@/components/common/loading";
import { Section } from "@/design-system/components/common/Section";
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
import { shareWeight, type Weight } from "@/utils/weight";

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

// Where a section stands in the two columns of a wide window: the key
// characters over the party ratio, beside the top parties, so neither column
// ends far above the other.
const SECTION_PLACE: Partial<Record<SectionId, string>> = {
  platinum_stats: "lg:col-span-2",
  key_characters: "lg:col-start-1",
  top_5_party: "lg:col-start-2 lg:row-span-2",
  party_composition: "lg:col-start-1",
};

// The sections that open in place stand under the columns, one line apart.
const FOLDED: SectionId[] = ["special_clears", "character_details"];

function SummarySection({
  section,
  children,
}: {
  section: SectionId;
  children: React.ReactNode;
}) {
  const ref = useSectionView("summary_section_view", section);
  return (
    <div
      id={section}
      className={`ba-section ${SECTION_PLACE[section] ?? ""}`}
      ref={ref}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Collapsible card (Tier 3)                                          */
/* ------------------------------------------------------------------ */

function CollapsibleCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="ba-fold">
      <summary>
        <b>{title}</b>
      </summary>
      <div>{children}</div>
    </details>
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
  const navRef = useRef<HTMLElement>(null);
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
    <nav ref={navRef}>
      {sections.map((id) => (
        <button
          key={id}
          ref={(el) => {
            if (el) btnRefs.current.set(id, el);
          }}
          onClick={() => {
            const section = document.getElementById(id);
            // A folded section opens as the bar jumps to it.
            section?.querySelector("details")?.setAttribute("open", "");
            section?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className={`ba-tag cursor-pointer ${
            id === active ? "bg-slab text-mark" : ""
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
    <>
      <span className="ba-label">{t("party.summary.search")}</span>
      <input
        readOnly
        value={keyword}
        aria-label={t("party.summary.search")}
        onFocus={(event) => event.target.select()}
        className="ba-field min-w-[calc(100%-3.5rem)] flex-1 truncate sm:min-w-48"
      />
      <Button type="button" variant="secondary" onClick={handleCopyKeyword}>
        {copied ? <Check /> : <Copy />}
        {copied ? t("common.copied") : t("common.copy")}
      </Button>
      <Button asChild variant="secondary">
        <a href={youtubeSearchUrl} target="_blank" rel="noopener noreferrer">
          <Youtube className="text-destructive" />
          YouTube
        </a>
      </Button>
    </>
  );
}

// Opens the season's search, which lists its videos.
function VideoLinkButton() {
  const { t } = useTranslations();
  const { setPartyTab } = useBAStore();
  return (
    <Button type="button" onClick={() => setPartyTab("search")}>
      {t("party.summary.videoLink")}
    </Button>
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
  const { t } = useTranslations();
  const isTormentLevel = level === "T" || level === "I";
  return (
    <Section title={t("party.summary.platinum")}>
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
    </Section>
  );
}

// A key student as the game lists one: the portrait, the name, then its figure.
function KeyStudent({
  studentId,
  name,
  weight,
  children,
}: {
  studentId: number | string;
  name: string;
  weight: Weight;
  children: React.ReactNode;
}) {
  return (
    <div className="ba-portrait">
      <Link href={`/students/${studentId}`}>
        <CharacterAvatar studentId={studentId} name={name} size="sm" />
      </Link>
      {name}
      <span data-weight={weight}>{children}</span>
    </div>
  );
}

// The three kinds of key student share one grid, so their portraits stand in
// the same columns.
function KeyStudents({ children }: { children: React.ReactNode }) {
  return (
    <div className="ba-portraits" data-dense>
      {children}
    </div>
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
    <KeyStudents>
      {characters.map((char) => (
        <KeyStudent
          key={char.studentId}
          studentId={char.studentId}
          name={getCharacterName(char.studentId, studentsMap)}
          weight={shareWeight(char.ratio * 100)}
        >
          {(char.ratio * 100).toFixed(1)}%
        </KeyStudent>
      ))}
    </KeyStudents>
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
    <KeyStudents>
      {characters.map((char) => (
        <KeyStudent
          key={char.studentId}
          studentId={char.studentId}
          name={getCharacterName(char.studentId, studentsMap)}
          weight="high"
        >
          {t("party.summary.highImpact.best").replace(
            "{n}",
            String(char.topRank),
          )}
          <br />
          {t("party.summary.highImpact.without").replace(
            "{n}",
            char.withoutBestRank === 0
              ? "20000+"
              : String(char.withoutBestRank),
          )}
        </KeyStudent>
      ))}
    </KeyStudents>
  );
}

function AssistsList({ assists }: { assists: CharTableType[] }) {
  const { t } = useTranslations();
  const [showAll, setShowAll] = useState(false);
  return (
    <>
      <KeyStudents>
        {(showAll ? assists : assists.slice(0, 3)).map((char) => (
          <KeyStudent
            key={char.studentId}
            studentId={char.studentId}
            name={char.name}
            weight={shareWeight(char.percent)}
          >
            {char.percent.toFixed(1)}%
          </KeyStudent>
        ))}
      </KeyStudents>
      {assists.length > 3 && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="ba-link ba-small justify-self-start"
        >
          {showAll
            ? t("party.summary.showLess")
            : t("party.summary.showMore").replace(
                "{n}",
                String(assists.length - 3),
              )}
        </button>
      )}
    </>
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

  // One panel shows alone; more show together, each under its name and description.
  const body =
    panels.length === 1 ? (
      panels[0].content
    ) : (
      <div className="ba-list">
        {panels.map((panel) => (
          <div key={panel.value} className="ba-group">
            <h3 className="ba-label">
              <span className="text-foreground">{panel.label}</span>{" "}
              {t(panel.descKey)}
            </h3>
            {panel.content}
          </div>
        ))}
      </div>
    );

  return <Section title={t("party.summary.keyChars")}>{body}</Section>;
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
    <Section
      title={t("party.summary.top5")}
      description={t("party.summary.charNoteWeapon")}
    >
      <div className="ba-list">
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
    </Section>
  );
}

function SpecialClear({
  title,
  note,
  clear,
}: {
  title: string;
  note: string;
  clear: NonNullable<RaidSummaryData["maxPartyUser"]>;
}) {
  const { t } = useTranslations();
  return (
    <div className="ba-group">
      <h4 className="ba-row">
        {title}
        <span className="ba-dim ba-small">{note}</span>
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
    <CollapsibleCard title={t("party.summary.specialClears")}>
      <div className="ba-list">
        {minUEUser && (
          <SpecialClear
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
    <CollapsibleCard title={t("party.summary.charDetails")}>
      <div className="ba-stack">
        <div className="ba-columns">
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
      <PartyCompositionChart data={createPartyCountData(data.partyCounts)} />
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

  const render = (section: SectionId) => (
    <SummarySection key={section} section={section}>
      {content[section]}
      <AronaCardComment
        raidId={season}
        section={section}
        lunatic={level === "L"}
      />
    </SummarySection>
  );

  return (
    <div className="ba-file text-left">
      <span className="ba-tabmark">COMBAT REPORT</span>
      <SummaryNav sections={sections} t={t} />

      <div className="ba-row ba-row-wrap justify-end">
        {searchKeyword && <SearchKeywordCard keyword={searchKeyword} />}
        <VideoLinkButton />
      </div>

      <div className="ba-columns lg:grid-rows-[auto_auto_1fr]">
        {sections.filter((section) => !FOLDED.includes(section)).map(render)}
      </div>
      <div className="ba-folds">
        {sections.filter((section) => FOLDED.includes(section)).map(render)}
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
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-foreground" />
      </div>
    );
  }

  const data = levelSummary(summaryQuery.data, filterQuery.data, level);

  if (data.clearCount === 0) {
    return (
      <div className="ba-empty">
        <Image src="/empty.webp" alt="Empty" width={192} height={192} />
        <p>{t("party.summary.empty")}</p>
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
