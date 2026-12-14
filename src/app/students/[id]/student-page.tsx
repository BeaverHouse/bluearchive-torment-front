"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathAfter } from "@/hooks/use-path-after";
import Link from "next/link";
import Image from "next/image";
import {
  Loader2,
  ArrowLeft,
  ExternalLink,
  BookOpen,
  MessageCircle,
  Search,
  TriangleAlert,
} from "lucide-react";
import { useTotalAnalysis } from "@/hooks/use-total-analysis";
import { useStudentMaps } from "@/hooks/use-student-maps";
import { StudentPortrait } from "@/components/features/student/student-image";
import { StarDistChart } from "@/components/features/total-analysis/StarDistChart";
import { UsageHeatmap } from "@/components/features/total-analysis/UsageHeatmap";
import { AronaNoteCard } from "@/components/features/wiki/arona-note-card";
import { BuildNote } from "@/components/features/wiki/build-note";
import { trackEvent } from "@/utils/analytics";
import {
  getStudentBuild,
  findReportsMentioning,
  schaleDbStudentUrl,
  type StudentBuild,
  type ReportRef,
} from "@/lib/wiki";
import { useTranslations } from "@/lib/i18n";
import { ContextHelp } from "@/components/common/context-help";
import { rankWeight, shareWeight } from "@/utils/weight";
import { Page } from "@/design-system/components/common/Page";
import { Section } from "@/design-system/components/common/Section";
import {
  Card,
  CardHeader,
  CardTitle,
} from "@/design-system/components/ui/card";
import type { CharacterAnalysis, RaidAnalysis } from "@/types/total-analysis";

const REPORT_CAP = 4;

const STRIKER = {
  label: "STRIKER",
  className: "ba-striker",
  rankKey: "totalAnalysis.character.statStrikerIn",
};
const SPECIAL = {
  label: "SPECIAL",
  className: "ba-special",
  rankKey: "totalAnalysis.character.statSpecialIn",
};

/** The student's build note and the records that mention her, once her name is known. */
function useStudentRecords(name: string, id: string) {
  // undefined = still loading, null = confirmed no sample (renders the tip form)
  const [build, setBuild] = useState<StudentBuild | undefined>(undefined);
  const [reports, setReports] = useState<ReportRef[]>([]);

  useEffect(() => {
    if (!name || name === id) return;
    let alive = true;
    getStudentBuild(name).then((b) => alive && setBuild(b));
    findReportsMentioning(name).then((r) => alive && setReports(r));
    return () => {
      alive = false;
    };
  }, [name, id]);

  return { build, reports };
}

/** The four numbers under the student's name. */
function StudentStats({
  char,
  rankInRole,
}: {
  char: CharacterAnalysis;
  rankInRole: string;
}) {
  const { t } = useTranslations();
  const stats = [
    {
      label: t("totalAnalysis.character.statOverall"),
      value: `${char.overallRank}${t("students.rankUnit")}`,
      weight: rankWeight(char.overallRank),
    },
    {
      label: t(rankInRole),
      value: `${char.categoryRank}${t("students.rankUnit")}`,
      weight: rankWeight(char.categoryRank),
    },
    {
      label: t("totalAnalysis.character.statUsage"),
      value: char.totalUsage.toLocaleString(),
    },
    {
      label: t("totalAnalysis.character.statAssist"),
      value: `${(char.assistStats.assistRatio * 100).toFixed(1)}%`,
      weight: shareWeight(char.assistStats.assistRatio * 100),
    },
  ];
  return (
    <div className="ba-figures">
      {stats.map((s) => (
        <div key={s.label}>
          {s.label}
          <b data-weight={s.weight}>{s.value}</b>
        </div>
      ))}
    </div>
  );
}

/** Where the student was used, who she was used with and at what star rank. */
function UsageSection({
  char,
  raidAnalyses,
  studentsMap,
}: {
  char: CharacterAnalysis;
  raidAnalyses: RaidAnalysis[];
  studentsMap: Record<string, string>;
}) {
  const { t } = useTranslations();
  return (
    <>
      <section className="ba-group">
        <UsageHeatmap characterData={char} raidAnalyses={raidAnalyses} />
        <p className="ba-row ba-dim ba-small">
          <TriangleAlert />
          {t("students.population")}
        </p>
      </section>

      {/* Synergy + star distribution — equal height */}
      <div className="ba-list items-stretch md:grid-cols-2">
        {char.topSynergyChars.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("students.synergy.title")}</CardTitle>
            </CardHeader>
            <div className="ba-rows">
              {char.topSynergyChars.slice(0, 3).map((s, idx) => (
                <Link
                  key={s.studentId}
                  href={`/students/${s.studentId}`}
                  className="ba-row hover:text-primary"
                >
                  <span className="ba-dim w-4 shrink-0 text-center">
                    {idx + 1}
                  </span>
                  <StudentPortrait code={s.studentId} size={36} />
                  <span className="flex-1 truncate">
                    {studentsMap[s.studentId.toString()] || s.studentId}
                  </span>
                  <span data-weight={shareWeight(s.coUsageRate * 100)}>
                    {(s.coUsageRate * 100).toFixed(1)}%
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        )}
        {/* StarDistChart renders its own empty-with-reason state */}
        <StarDistChart characterData={char} />
      </div>
    </>
  );
}

/** The archive's records that mention the student, the first few until asked for more. */
function RelatedReports({ reports }: { reports: ReportRef[] }) {
  const { t } = useTranslations();
  const [showAll, setShowAll] = useState(false);
  if (reports.length === 0) return null;
  return (
    <Section
      title={t("students.related.title")}
      description={t("students.related.subtitle")}
    >
      <div className="ba-list sm:grid-cols-2">
        {(showAll ? reports : reports.slice(0, REPORT_CAP)).map((r) => (
          <div key={r.slug} className="ba-sheet ba-body ba-group">
            <Link href={`/guide/${r.slug}`} className="group ba-item">
              <span className="ba-row items-start group-hover:text-primary">
                <BookOpen className="shrink-0 text-primary" />
                {r.title}
              </span>
              {r.summary && (
                <p className="ba-dim ba-small line-clamp-2">{r.summary}</p>
              )}
            </Link>
            {r.raidIds[0] && (
              <Link
                href={`/party?season=${encodeURIComponent(r.raidIds[0])}&tab=summary`}
                className="ba-link ba-small ba-row justify-self-start"
              >
                <Search />
                {t("students.related.party")}
              </Link>
            )}
          </div>
        ))}
      </div>
      {reports.length > REPORT_CAP && (
        <button
          onClick={() => setShowAll((v) => !v)}
          className="ba-key justify-self-center"
        >
          {showAll
            ? t("students.related.less")
            : t("students.related.more").replace(
                "{n}",
                String(reports.length - REPORT_CAP),
              )}
        </button>
      )}
    </Section>
  );
}

export default function StudentDetailPage() {
  const [id = ""] = usePathAfter("/students");
  const studentId = Number(id);
  const { t } = useTranslations();
  const { data, isLoading } = useTotalAnalysis();
  const { studentsMap } = useStudentMaps();

  const name = studentsMap[id] || id;
  const role = studentId < 20000 ? STRIKER : SPECIAL;
  const char = useMemo(
    () =>
      data?.characterAnalyses.find((c) => c.studentId === studentId) ?? null,
    [data, studentId],
  );
  const { build, reports } = useStudentRecords(name, id);

  useEffect(() => {
    if (Number.isFinite(studentId))
      trackEvent("student_page_view", { student_id: studentId });
  }, [studentId]);

  if (isLoading || !data) {
    return (
      <Page>
        <div className="ba-empty">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <Link href="/students" className="ba-flat justify-self-start">
        <ArrowLeft />
        {t("students.back")}
      </Link>

      {/* Header */}
      <div className="ba-sheet ba-body ba-list">
        <div className="ba-row ba-row-apart items-start">
          <div className="ba-row">
            <div className="ba-frame shrink-0">
              <StudentPortrait code={studentId} size={72} />
            </div>
            <div className="ba-row ba-row-wrap">
              <h1 className="ba-heading break-keep">{name}</h1>
              <span className={role.className}>{role.label}</span>
            </div>
          </div>
          <div className="ba-row shrink-0">
            <ContextHelp
              label={t("common.contextHelp")}
              title={t("students.help.stats.title")}
              items={[
                t("students.help.stats.rank"),
                t("students.help.stats.synergy"),
                t("students.help.stats.heatmap"),
                t("students.help.stats.star"),
                t("students.help.stats.build"),
              ]}
            />
            <a
              href={schaleDbStudentUrl(studentId)}
              target="_blank"
              rel="noopener noreferrer"
              className="ba-flat ba-small"
              aria-label="SchaleDB"
              title="SchaleDB"
            >
              <Image
                src="/schaledb_icon.png"
                alt=""
                width={18}
                height={18}
                className="rounded-[3px]"
              />
              <span className="hidden sm:inline">SchaleDB</span>
              <ExternalLink className="hidden sm:block" />
            </a>
          </div>
        </div>

        {char && <StudentStats char={char} rankInRole={role.rankKey} />}
      </div>

      {/* Arona build note — always rendered once loaded; a student with no
          sample gets an explicit no-data state with a tip form instead of
          silently missing the card */}
      {build !== undefined && (
        <AronaNoteCard
          context="student"
          slug="notes/skill_build_trends"
          subtitle={t("students.build.subtitle")}
          defaultOpen
          links={[
            {
              label: t("students.buildReport"),
              href: "/guide/notes/skill_build_trends",
              icon: BookOpen,
            },
            {
              label: t("common.askArona"),
              href: "/guide",
              icon: MessageCircle,
            },
          ]}
        >
          <BuildNote build={build} studentName={name} />
        </AronaNoteCard>
      )}

      {char ? (
        <UsageSection
          char={char}
          raidAnalyses={data.raidAnalyses}
          studentsMap={studentsMap}
        />
      ) : (
        <p className="ba-sheet ba-body ba-dim text-center">
          {t("students.noStats")}
        </p>
      )}

      <RelatedReports reports={reports} />
    </Page>
  );
}
