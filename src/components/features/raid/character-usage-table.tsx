import React from "react";
import { CharacterImage } from "@/components/common/character-image";
import { CharTableType } from "@/types/raid";
import { useTranslations } from "@/lib/i18n";

interface CharacterUsageTableProps {
  title: string;
  data: CharTableType[];
}

export const CharacterUsageTable = React.memo(
  ({ title, data }: CharacterUsageTableProps) => {
    const { t } = useTranslations();
    return (
      <div className="min-w-0">
        <h4
          className={`mb-2 text-left ${title === "STRIKER" ? "ba-striker" : "ba-special"}`}
        >
          {title}
        </h4>
        <div className="max-h-80 overflow-y-auto">
          <table className="ba-table">
            <thead className="sticky top-0">
              <tr>
                <th>{t("party.summary.charUsage.colName")}</th>
                <th className="text-right">
                  {t("party.summary.charUsage.colRate")}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((char) => (
                <tr key={char.key} className="hover:bg-muted/50">
                  <td>
                    <div className="flex items-center gap-2">
                      <CharacterImage
                        studentId={char.studentId}
                        alt={char.name}
                        size={20}
                        className="rounded object-cover flex-shrink-0"
                      />
                      <span className="truncate">{char.name}</span>
                    </div>
                  </td>
                  <td
                    className={`text-right ${
                      char.percent > 90
                        ? "text-destructive font-bold"
                        : char.percent > 20
                          ? "text-primary font-bold"
                          : ""
                    }`}
                  >
                    {char.percent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  },
);

CharacterUsageTable.displayName = "CharacterUsageTable";
