"use client";

import { SeasonTrends } from "@/components/features/raid/season-trends";
import { Page } from "@/design-system/components/common/Page";
import { useTranslations } from "@/lib/i18n";

// The season trends, which the archive's record list links first.
export default function TotalAnalysisPage() {
  const { t } = useTranslations();
  return (
    <Page title={t("guide.trends")}>
      <SeasonTrends />
    </Page>
  );
}
