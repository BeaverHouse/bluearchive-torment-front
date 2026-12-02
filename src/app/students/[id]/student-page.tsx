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
} from "lucide-react";
import { useTotalAnalysis } from "@/hooks/use-total-analysis";
import { useStudentMaps } from "@/hooks/use-student-maps";
import { StudentImage } from "@/components/features/student/student-image";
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
    },
    {
      label: t(rankInRole),
      value: `${char.categoryRank}${t("students.rankUnit")}`,
    },
    {
      label: t("totalAnalysis.character.statUsage"),
      value: char.totalUsage.toLocaleString(),
    },
    {
      label: t("totalAnalysis.character.statAssist"),
      value: `${(char.assistStats.assistRatio * 100).toFixed(1)}%`,
    },
  ];
  return (
    <div className="mt-4 grid grid-cols-4 gap-2 border-t pt-4 text-center sm:mt-5">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-0.5">
          <span className="text-[11px] text-muted-foreground">{s.label}</span>
          <span className="font-heading text-base sm:text-lg">{s.value}</span>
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
    <div className="mt-6 space-y-6">
      <section className="space-y-1.5">
        <UsageHeatmap characterData={char} raidAnalyses={raidAnalyses} />
        <p className="px-1 text-xs text-muted-foreground">
          ⚠ {t("students.population")}
        </p>
      </section>

      {/* Synergy + star distribution — equal height */}
      <div className="grid items-stretch gap-4 md:grid-cols-2">
        {char.topSynergyChars.length > 0 && (
          <div className="ba-sheet flex flex-col p-4">
            <div className="font-heading mb-3 text-sm">
              {t("students.synergy.title")}
            </div>
            <div className="space-y-2.5">
              {char.topSynergyChars.slice(0, 3).map((s, idx) => (
                <Link
                  key={s.studentId}
                  href={`/students/${s.studentId}`}
                  className="flex items-center gap-3 rounded-lg p-1 transition-colors hover:bg-muted/60"
                >
                  <span className="w-4 shrink-0 text-center text-sm font-semibold text-muted-foreground">
                    {idx + 1}
                  </span>
                  <div className="overflow-hidden rounded-sm">
                    <StudentImage code={s.studentId} size={36} />
                  </div>
                  <span className="flex-1 truncate text-sm font-medium">
                    {studentsMap[s.studentId.toString()] || s.studentId}
                  </span>
                  <span className="font-heading text-sm text-primary">
                    {(s.coUsageRate * 100).toFixed(1)}%
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
        {/* StarDistChart renders its own empty-with-reason state */}
        <StarDistChart characterData={char} />
      </div>
    </div>
  );
}

/** The archive's records that mention the student, the first few until asked for more. */
function RelatedReports({ reports }: { reports: ReportRef[] }) {
  const { t } = useTranslations();
  const [showAll, setShowAll] = useState(false);
  if (reports.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="text-sm font-semibold">{t("students.related.title")}</h2>
      <p className="mb-3 mt-0.5 text-xs text-muted-foreground">
        {t("students.related.subtitle")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {(showAll ? reports : reports.slice(0, REPORT_CAP)).map((r) => (
          <div key={r.slug} className="ba-sheet flex flex-col p-4">
            <Link href={`/guide/${r.slug}`} className="group">
              <div className="flex items-start gap-2">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm font-semibold leading-snug group-hover:text-primary">
                  {r.title}
                </span>
              </div>
              {r.summary && (
                <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                  {r.summary}
                </p>
              )}
            </Link>
            {r.raidIds[0] && (
              <Link
                href={`/party?season=${encodeURIComponent(r.raidIds[0])}`}
                className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium transition-colors hover:bg-muted/70"
              >
                <Search className="h-3.5 w-3.5" />
                {t("students.related.party")}
              </Link>
            )}
          </div>
        ))}
      </div>
      {reports.length > REPORT_CAP && (
        <button
          onClick={() => setShowAll((v) => !v)}
          className="ba-key mx-auto mt-3 flex text-xs"
        >
          {showAll
            ? t("students.related.less")
            : t("students.related.more").replace(
                "{n}",
                String(reports.length - REPORT_CAP),
              )}
        </button>
      )}
    </section>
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
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-4 sm:px-4 sm:py-6">
      <Link
        href="/students"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("students.back")}
      </Link>

      {/* Header */}
      <div className="ba-sheet p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="ba-frame shrink-0">
              <StudentImage code={studentId} size={72} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-keep text-xl sm:text-2xl">{name}</h1>
                <span className={role.className}>{role.label}</span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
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
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 rounded-full border bg-card text-xs font-medium text-muted-foreground transition hover:text-foreground hover:ring-1 hover:ring-foreground/20 sm:w-auto sm:px-3"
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
              <ExternalLink className="hidden h-3 w-3 sm:block" />
            </a>
          </div>
        </div>

        {char && <StudentStats char={char} rankInRole={role.rankKey} />}
      </div>

      {/* Arona build note — always rendered once loaded; a student with no
          sample gets an explicit no-data state with a tip form instead of
          silently missing the card */}
      {build !== undefined && (
        <div className="mt-4">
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
        </div>
      )}

      {char ? (
        <UsageSection
          char={char}
          raidAnalyses={data.raidAnalyses}
          studentsMap={studentsMap}
        />
      ) : (
        <p className="ba-sheet mt-6 p-4 text-center text-sm text-muted-foreground">
          {t("students.noStats")}
        </p>
      )}

      <RelatedReports reports={reports} />
    </div>
  );
}
