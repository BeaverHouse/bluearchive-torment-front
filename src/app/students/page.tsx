"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useTotalAnalysis } from "@/hooks/use-total-analysis";
import { useStudentMaps } from "@/hooks/use-student-maps";
import { StudentImage } from "@/components/features/student/student-image";
import { Page } from "@/design-system/components/common/Page";
import { Input } from "@/design-system/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/design-system/components/ui/select";
import { useTranslations } from "@/lib/i18n";

type SortKey = "rank" | "name";

export default function StudentsPage() {
  const { t } = useTranslations();
  const { data, isLoading } = useTotalAnalysis();
  const { studentsMap } = useStudentMaps();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("rank");

  const students = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    const list = data.characterAnalyses
      .map((c) => ({
        id: c.studentId,
        name: studentsMap[c.studentId.toString()] || String(c.studentId),
        rank: c.overallRank,
      }))
      .filter((s) => !q || s.name.toLowerCase().includes(q));
    list.sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name, "ko") : a.rank - b.rank,
    );
    return list;
  }, [data, studentsMap, query, sort]);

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
    <Page title={t("common.students")} description={t("students.subtitle")}>
      <div className="ba-row ba-row-wrap">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("students.searchPlaceholder")}
          className="max-w-56"
        />
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rank">{t("students.sort.rank")}</SelectItem>
            <SelectItem value="name">{t("students.sort.name")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {students.length === 0 ? (
        <p className="ba-empty">{t("common.noResults")}</p>
      ) : (
        <div className="ba-sheet ba-body ba-portraits">
          {students.map((s) => (
            <Link
              key={s.id}
              href={`/students/${s.id}`}
              className="ba-portrait hover:text-primary"
            >
              <StudentImage code={s.id} size={72} />
              <span className="w-full truncate">{s.name}</span>
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}
