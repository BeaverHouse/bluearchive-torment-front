"use client";

import { VideoAnalysisData } from "@/types/video";
import PartyCard from "@/components/features/raid/party-card";
import { useTranslations } from "@/lib/i18n";

interface VideoAnalysisContentProps {
  video: VideoAnalysisData;
}

export function VideoAnalysisContent({ video }: VideoAnalysisContentProps) {
  const { t } = useTranslations();
  return (
    <div className="ba-section">
      <PartyCard
        rank={-1}
        value={video.analysis_result.score}
        valueSuffix={t("common.points")}
        parties={video.analysis_result.partyData}
        showModeBadge={false}
      />

      {video.analysis_result.description && (
        <div className="ba-note ba-group">
          <h4>{t("common.description")}</h4>
          <p className="ba-dim whitespace-pre-wrap">
            {video.analysis_result.description}
          </p>
        </div>
      )}
    </div>
  );
}
