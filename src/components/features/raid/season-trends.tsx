"use client";

import { useState } from "react";
import { useTotalAnalysis } from "@/hooks/use-total-analysis";
import { LunaticClearChart } from "@/components/features/total-analysis/LunaticClearChart";
import { RaidUsageTable } from "@/components/features/total-analysis/RaidUsageTable";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/design-system/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

// The trends lead with the season-over-season lunatic clear chart — that is
// the actual trend story. The raw per-season top-picks table is an archive
// some players do want, so it stays, but folded instead of dominating the page.
export function SeasonTrends() {
  const { t } = useTranslations();
  const { data, isLoading } = useTotalAnalysis();
  const [showTable, setShowTable] = useState(false);
  const [type, setType] = useState<"striker" | "special" | "assist">("striker");

  if (isLoading || !data) {
    return (
      <div className="ba-empty">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <LunaticClearChart data={data} />
      <details
        className="ba-sheet ba-fold"
        onToggle={(event) => setShowTable(event.currentTarget.open)}
      >
        <summary>
          <b>{t("totalAnalysis.raidUsage.show")}</b>
        </summary>
        {/* Every season's row is drawn only once the table is opened. */}
        {showTable && (
          <div className="ba-section">
            <Tabs value={type} onValueChange={(v) => setType(v as typeof type)}>
              <TabsList>
                <TabsTrigger value="striker">
                  {t("totalAnalysis.raidUsage.strikerTitle")}
                </TabsTrigger>
                <TabsTrigger value="special">
                  {t("totalAnalysis.raidUsage.specialTitle")}
                </TabsTrigger>
                <TabsTrigger value="assist">
                  {t("totalAnalysis.raidUsage.assistTitle")}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <RaidUsageTable
              data={data}
              type={type}
              limit={type === "assist" ? 3 : 5}
            />
          </div>
        )}
      </details>
    </>
  );
}
