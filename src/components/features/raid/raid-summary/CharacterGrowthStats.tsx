"use client";

import { useState } from "react";
import { Section } from "@/design-system/components/common/Section";
import { SearchableSelect } from "@/components/features/video/searchable-select";
import { categoryMap } from "@/constants/assault";
import { StudentSearchData } from "@/utils/search";
import { useTranslations } from "@/lib/i18n";

interface CharacterGrowthStatsProps {
  filters: Record<string, Record<string, number>>;
  studentsMap: Record<string, string>;
  studentSearchMap: StudentSearchData;
}

export function CharacterGrowthStats({
  filters,
  studentsMap,
  studentSearchMap,
}: CharacterGrowthStatsProps) {
  const { t } = useTranslations();
  const [selectedCharacter, setSelectedCharacter] = useState<number | null>(
    null,
  );

  const characterOptions = Object.keys(filters).map((key) => ({
    value: Number(key),
    label: studentsMap[key] || `Character ${key}`,
  }));

  const characterData =
    selectedCharacter !== null ? filters[selectedCharacter] : null;

  return (
    <Section title={t("party.summary.growth.title")}>
      <SearchableSelect
        options={characterOptions}
        value={selectedCharacter?.toString() || ""}
        onValueChange={(value) =>
          setSelectedCharacter(value ? Number(value) : null)
        }
        placeholder={t("party.summary.growth.placeholder")}
        className="max-w-sm"
        studentSearchMap={studentSearchMap}
      />

      {characterData && (
        <div className="ba-group">
          {Object.entries(characterData).map(([gradeKey, count], idx) => {
            const sum = Object.values(characterData).reduce((s, c) => s + c, 0);
            const percent = (count / sum) * 100;
            const maxPercent = Math.max(
              ...Object.values(characterData).map((c) => (c / sum) * 100),
            );

            return (
              <div key={idx} className="ba-item">
                <div
                  className={`ba-row ba-row-apart ${percent > 20 ? "text-destructive" : ""}`}
                >
                  {t(categoryMap[gradeKey])}
                  <span className={`ba-small ${percent > 20 ? "" : "ba-dim"}`}>
                    {count} ({percent.toFixed(2)}%)
                  </span>
                </div>
                <div className="ba-bar">
                  <span
                    data-part={percent > 20 ? 4 : 1}
                    style={{ flex: `0 0 ${(percent / maxPercent) * 100}%` }}
                  >
                    {percent > 5 ? `${percent.toFixed(1)}%` : ""}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Section>
  );
}
