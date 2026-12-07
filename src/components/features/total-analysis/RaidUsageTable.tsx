"use client";

import { useMemo } from "react";
import { TotalAnalysisData } from "@/types/total-analysis";
import { StudentImage } from "@/components/features/student/student-image";
import { useRaids, getRaidName } from "@/hooks/use-raids";
import { useTranslations } from "@/lib/i18n";

interface RaidUsageTableProps {
  data: TotalAnalysisData;
  type: "striker" | "special" | "assist";
  limit?: number;
}

export function RaidUsageTable({ data, type, limit = 5 }: RaidUsageTableProps) {
  const { t, locale } = useTranslations();
  const { raids } = useRaids();

  const processedData = useMemo(() => {
    // 최신 시즌이 위로 오도록 역순 정렬
    const reversedAnalyses = [...data.raidAnalyses].reverse();

    return reversedAnalyses.map((raid) => {
      const raidInfo = raids.find((r) => r.id === raid.raidId);
      const fullName = raidInfo ? getRaidName(raidInfo, locale) : raid.raidId;
      // 총력전/대결전 SXX 접두사 제거
      const displayName = fullName.replace(/^(총력전|대결전)\s+S\d+\s+/, "");

      // 대결전: "시가지 예로니무스 (경장갑,토먼트)" → 본문 + 괄호(2줄)
      const bracketMatch = displayName.match(/^(.+?)\s*(\(.+\))$/);
      const nameParts = bracketMatch
        ? { main: bracketMatch[1], sub: bracketMatch[2] }
        : { main: displayName, sub: null };

      const students =
        type === "striker"
          ? raid.topStrikers
          : type === "special"
            ? raid.topSpecials
            : raid.topAssists;

      const topItems = Array.from({ length: limit }).map(
        (_, i) => students[i] || null,
      );

      return { id: raid.raidId, nameParts, students: topItems };
    });
  }, [data, raids, type, limit, locale]);

  return (
    <div className="h-[480px] overflow-auto sm:h-[620px]">
      <table className="ba-table" data-dense>
        <thead className="sticky top-0 z-10">
          <tr>
            <th />
            {Array.from({ length: limit }).map((_, i) => (
              <th key={i} className="text-center">
                {t("common.rank").replace("{n}", String(i + 1))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {processedData.map((row) => (
            <tr key={row.id}>
              <td className="w-[76px] sm:w-[136px]">
                {row.nameParts.main}
                {row.nameParts.sub && (
                  <div className="ba-dim ba-small">{row.nameParts.sub}</div>
                )}
              </td>
              {row.students.map((student, index) => (
                <td key={index} className="text-center align-top">
                  {student ? (
                    <div className="ba-item justify-items-center">
                      <StudentImage code={student.studentId} size={40} />
                      <span className="ba-dim ba-small">
                        {student.usageCount.toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <span className="ba-dim">–</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
