"use client";

import { PartyTableType } from "@/types/raid";
import { Section } from "@/design-system/components/common/Section";
import { useTranslations } from "@/lib/i18n";

interface PartyCompositionChartProps {
  data: PartyTableType[];
}

// The bar's parts, in the order they take their colors.
const PARTS = [
  { name: "1PT", share: (row: PartyTableType) => row.one },
  { name: "2PT", share: (row: PartyTableType) => row.two },
  { name: "3PT", share: (row: PartyTableType) => row.three },
  { name: "4PT+", share: (row: PartyTableType) => row.fourOrMore },
];

export function PartyCompositionChart({ data }: PartyCompositionChartProps) {
  const { t } = useTranslations();
  if (data.length === 0) return null;

  return (
    <Section title={t("party.summary.partyRatio.title")}>
      <div className="ba-bar justify-self-end">
        {PARTS.map((part, index) => (
          <span key={part.name} data-part={index + 1}>
            {part.name}
          </span>
        ))}
      </div>
      <div className="ba-group">
        {data.map((row) => (
          <div
            key={row.key}
            className="ba-dim ba-small grid grid-cols-[4.5rem_1fr] items-center"
          >
            {row.key.split("-")[0]}
            <div className="ba-bar">
              {PARTS.map(
                (part, index) =>
                  part.share(row) > 0 && (
                    <span
                      key={part.name}
                      data-part={index + 1}
                      style={{ flex: part.share(row) }}
                    >
                      {part.share(row) > 5 ? `${part.share(row)}%` : ""}
                    </span>
                  ),
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
