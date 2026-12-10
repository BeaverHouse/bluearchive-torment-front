"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/design-system/components/ui/badge";
import { Button } from "@/design-system/components/ui/button";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/design-system/components/ui/tabs";
import { ArrowLeft, BadgeCheck, Edit3, Copy, Check, Flag } from "lucide-react";
import Swal from "sweetalert2";
import { VideoEmbed } from "@/components/features/video/video-embed";
import { VideoAnalysisData, VideoPlatform } from "@/types/video";
import Link from "next/link";
import { useStudentMaps } from "@/hooks/use-student-maps";
import { VideoAnalysisContent } from "./VideoAnalysisContent";
import { generateHTML } from "./utils/generateHTML";
import { useTranslations } from "@/lib/i18n";
import { FeedbackPanel } from "@/components/shared/feedback-form";
import { submitVideoFeedback } from "@/lib/api";
import { LOCAL_EDIT_ENABLED } from "@/constants/video-edit";
import { VIDEO_LIST_URL } from "@/constants/video-list";

// The analysis's name over its commands on a narrow window, at the two ends of one line on a wide one.
const TOOLBAR = "ba-group sm:flex sm:items-center sm:justify-between";

interface VideoDetailProps {
  videos: VideoAnalysisData[];
  currentVideo: VideoAnalysisData;
  onVideoChange: (video: VideoAnalysisData) => void;
  raidId: string | null;
  platform?: VideoPlatform;
}

export function VideoDetail({
  videos,
  currentVideo,
  onVideoChange,
  raidId,
  platform,
}: VideoDetailProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState(currentVideo.id.toString());
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { studentsMap } = useStudentMaps();
  const { t } = useTranslations();

  const sortedVideos = [...videos].sort((a, b) => {
    if (a.analysis_type !== "ai" && b.analysis_type === "ai") return -1;
    if (a.analysis_type === "ai" && b.analysis_type !== "ai") return 1;
    return 0;
  });

  const router = useRouter();

  const handleStartEdit = () => {
    if (window.innerWidth < 1024) {
      Swal.fire({
        icon: "warning",
        title: t("videoAnalysis.detail.editPcOnlyTitle"),
        text: t("videoAnalysis.detail.editPcOnlyText"),
        confirmButtonText: t("videoAnalysis.detail.confirm"),
      });
      return;
    }

    const editPath = `/video-analysis/review?video_id=${currentVideo.video_id}`;
    router.push(raidId ? `${editPath}&raid_id=${raidId}` : editPath);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const selectedVideo = videos.find((v) => v.id.toString() === value);
    if (selectedVideo) {
      onVideoChange(selectedVideo);
    }
  };

  const copyToClipboard = async (video: VideoAnalysisData) => {
    try {
      const html = generateHTML(video, studentsMap, t, platform);
      await navigator.clipboard.writeText(html);
      setCopiedId(video.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error("복사 실패:", error);
      alert(t("videoAnalysis.detail.copyFailed"));
    }
  };

  const renderActionButtons = (video: VideoAnalysisData) => (
    <div className="ba-row">
      {raidId && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setFeedbackOpen((open) => !open)}
          aria-expanded={feedbackOpen}
        >
          <Flag />
          {t("videoAnalysis.detail.report")}
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => copyToClipboard(video)}
        disabled={copiedId === video.id}
      >
        {copiedId === video.id ? <Check /> : <Copy />}
        {copiedId === video.id
          ? t("common.copied")
          : t("videoAnalysis.detail.htmlCopy")}
      </Button>
      {LOCAL_EDIT_ENABLED && (
        <Button onClick={handleStartEdit} size="sm">
          <Edit3 />
          {t("videoAnalysis.detail.edit")}
        </Button>
      )}
    </div>
  );

  const analysisLabel = (video: VideoAnalysisData) =>
    t(
      video.analysis_type === "ai"
        ? "videoAnalysis.detail.tabAi"
        : "videoAnalysis.detail.tabUser",
    );

  const isVerified = (video: VideoAnalysisData) => video.is_verified ?? false;

  const verifiedIcon = (
    <BadgeCheck
      className="text-primary"
      aria-label={t("videoAnalysis.detail.verified")}
    />
  );

  const feedbackPanel = feedbackOpen && raidId && (
    <div className="ba-sheet ba-body">
      <FeedbackPanel
        placeholder={t("feedback.videoPlaceholder")}
        onSubmit={(input) =>
          submitVideoFeedback(currentVideo.video_id, raidId, input)
        }
        onCancel={() => setFeedbackOpen(false)}
      />
    </div>
  );

  return (
    <div className="ba-stack">
      <Link href={VIDEO_LIST_URL} className="justify-self-start">
        <Button variant="ghost">
          <ArrowLeft />
          {t("videoAnalysis.detail.back")}
        </Button>
      </Link>

      <VideoEmbed
        videoId={currentVideo.video_id}
        title={`Video ${currentVideo.id}`}
        platform={platform}
      />

      {videos.length > 1 ? (
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <div className={TOOLBAR}>
            <TabsList>
              {sortedVideos.map((video) => (
                <TabsTrigger key={video.id} value={video.id.toString()}>
                  {analysisLabel(video)}
                  {isVerified(video) && verifiedIcon}
                </TabsTrigger>
              ))}
            </TabsList>
            {renderActionButtons(currentVideo)}
          </div>
          {feedbackPanel}

          {sortedVideos.map((video) => (
            <TabsContent key={video.id} value={video.id.toString()}>
              <VideoAnalysisContent video={video} />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <div className="ba-list">
          <div className={TOOLBAR}>
            <Badge variant="secondary">
              {analysisLabel(currentVideo)}
              {isVerified(currentVideo) && (
                <>
                  {verifiedIcon}
                  <span className="text-primary">
                    {t("videoAnalysis.detail.verified")}
                  </span>
                </>
              )}
            </Badge>
            {renderActionButtons(currentVideo)}
          </div>
          {feedbackPanel}
          <VideoAnalysisContent video={currentVideo} />
        </div>
      )}
    </div>
  );
}
