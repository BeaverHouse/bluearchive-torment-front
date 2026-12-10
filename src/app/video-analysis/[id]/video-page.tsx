"use client";

import { VideoDetail } from "../_components/video-detail";
import { getVideoDetail } from "@/lib/api";
import { VideoAnalysisData, VideoDetailResponse } from "@/types/video";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePathAfter } from "@/hooks/use-path-after";
import {
  useRaids,
  getRaidName as getLocalizedRaidName,
} from "@/hooks/use-raids";
import ErrorPage from "@/components/common/error-page";
import Loading from "@/components/common/loading";
import { Page } from "@/design-system/components/common/Page";
import { useTranslations } from "@/lib/i18n";

export default function VideoDetailPage() {
  const searchParams = useSearchParams();
  const [videoId = ""] = usePathAfter("/video-analysis");
  const raidId = searchParams.get("raid_id");
  const { raids } = useRaids();
  const { t, locale } = useTranslations();
  const [videoDetail, setVideoDetail] = useState<
    VideoDetailResponse["data"] | null
  >(null);
  const [currentVideo, setCurrentVideo] = useState<VideoAnalysisData | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getRaidName = (raidIdParam: string | null): string | null => {
    if (!raidIdParam) return null;
    const raid = raids.find((r) => r.id === raidIdParam);
    return raid ? getLocalizedRaidName(raid, locale) : null;
  };

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        setError(null);

        // 일반적인 API 호출
        const response = await getVideoDetail(videoId, raidId || undefined);
        if (response.data.data && response.data.data.length > 0) {
          setVideoDetail(response.data);
          // 사용자 분석이 있으면 우선 선택, 없으면 첫 번째 선택
          const userAnalysis = response.data.data.find(
            (video) => video.analysis_type !== "ai",
          );
          setCurrentVideo(userAnalysis || response.data.data[0]);
        } else {
          setError(t("videoAnalysis.detail.notFound"));
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : t("videoAnalysis.detail.fetchError"),
        );
      } finally {
        setLoading(false);
      }
    };

    if (videoId) {
      fetchVideo();
    }
  }, [videoId, raidId, t]);

  if (loading) {
    return (
      <Page width="wide">
        <Loading />
      </Page>
    );
  }

  if (error) {
    return (
      <Page width="wide">
        <ErrorPage />
      </Page>
    );
  }

  if (!currentVideo) {
    return (
      <Page width="wide">
        <ErrorPage />
      </Page>
    );
  }

  return (
    <Page width="wide">
      {videoDetail && (
        <header className="ba-item">
          <h1 className="ba-heading">{videoDetail.title}</h1>
          {videoDetail.raid_id && (
            <p className="ba-dim">
              {t("common.raidLabel")} {getRaidName(videoDetail.raid_id)}
            </p>
          )}
        </header>
      )}
      <VideoDetail
        videos={videoDetail?.data || []}
        currentVideo={currentVideo}
        onVideoChange={setCurrentVideo}
        raidId={raidId}
        platform={videoDetail?.platform}
      />
    </Page>
  );
}
