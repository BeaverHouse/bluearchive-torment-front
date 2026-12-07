"use client";

import { useEffect } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/design-system/components/ui/tabs";
import { Page } from "@/design-system/components/common/Page";
import { RaidScoreCalculator } from "@/components/features/calculator/raid-score-calculator";
import { TacticalChallengeCalculator } from "@/components/features/calculator/tactical-challenge-calculator";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";

export default function ScoreCalculatorPage() {
  const { t } = useTranslations();

  useEffect(() => {
    trackEvent("calculator_use", { type: "raid_score" });
  }, []);

  return (
    <Page title={t("common.scoreCalculator")} description={t("calc.subtitle")}>
      <Tabs defaultValue="raid">
        <TabsList className="max-w-md">
          <TabsTrigger
            value="raid"
            onClick={() => trackEvent("calculator_use", { type: "raid_score" })}
          >
            {t("calc.tab.raid")}
          </TabsTrigger>
          <TabsTrigger
            value="tactical"
            onClick={() =>
              trackEvent("calculator_use", { type: "tactical_challenge" })
            }
          >
            {t("calc.tab.tactical")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="raid">
          <RaidScoreCalculator />
        </TabsContent>

        <TabsContent value="tactical">
          <TacticalChallengeCalculator />
        </TabsContent>
      </Tabs>
    </Page>
  );
}
