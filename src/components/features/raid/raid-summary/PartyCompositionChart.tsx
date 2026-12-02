"use client";

import { PartyTableType } from "@/types/raid";
import CardWrapper from "@/components/common/card-wrapper";
import { Target } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

interface PartyCompositionChartProps {
  data: PartyTableType[];
}

// The key of the legend, in the order the bar's parts take their colors.
const PARTS = [
  { name: "1PT", dot: "bg-primary", share: (row: PartyTableType) => row.one },
  { name: "2PT", dot: "bg-slab", share: (row: PartyTableType) => row.two },
  { name: "3PT", dot: "bg-mark", share: (row: PartyTableType) => row.three },
  {
    name: "4PT+",
    dot: "bg-destructive",
    share: (row: PartyTableType) => row.fourOrMore,
  },
];

export function PartyCompositionChart({ data }: PartyCompositionChartProps) {
  const { t } = useTranslations();
  if (data.length === 0) return null;

  return (
    <CardWrapper
      icon={<Target className="h-5 w-5 text-primary" />}
      title={t("party.summary.partyRatio.title")}
    >
      <div className="space-y-4 mx-1">
        {data.map((row) => (
          <div key={row.key} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium text-sm">
                {row.key.split("-")[0]}
              </span>
              <div className="flex gap-4 text-xs">
                {PARTS.map((part) => (
                  <span key={part.name} className="flex items-center gap-1">
                    <div className={`w-3 h-3 rounded-sm ${part.dot}`} />
                    {part.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="ba-bar h-6 leading-6">
              {PARTS.map(
                (part, index) =>
                  part.share(row) > 0 && (
                    <span
                      key={part.name}
                      data-part={index + 1}
                      className={part.share(row) > 5 ? "" : "min-w-0 px-0"}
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
    </CardWrapper>
  );
}
