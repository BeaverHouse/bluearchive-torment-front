"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { Button } from "@/design-system/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/design-system/components/ui/dialog";
import { FeedbackPanel } from "@/components/shared/feedback-form";
import { getVideoDetail, submitVideoFeedback } from "@/lib/api";
import { useTranslations } from "@/lib/i18n";
import {
  buildVideoUrl,
  platformFromVideoId,
  type VideoPlatform,
} from "@/types/video";
import { VideoEmbed } from "./video-embed";

interface Video {
  videoId: string;
  /** A video filed under no raid takes no report. */
  raidId?: string | null;
  /** Known where a list opens the video; otherwise the fetched one shows. */
  title?: string;
  platform?: VideoPlatform;
}

// The modal's commands; the report form opens under them.
function VideoCommands({ videoId, raidId }: Pick<Video, "videoId" | "raidId">) {
  const { t } = useTranslations();
  const [reporting, setReporting] = useState(false);
  return (
    <div className="ba-section">
      <div className="ba-row justify-end">
        {raidId && (
          <Button
            variant="outline"
            aria-expanded={reporting}
            onClick={() => setReporting((on) => !on)}
          >
            <Flag />
            {t("videoAnalysis.detail.report")}
          </Button>
        )}
        <DialogClose asChild>
          <Button variant="outline">{t("common.close")}</Button>
        </DialogClose>
      </div>
      {reporting && raidId && (
        <FeedbackPanel
          placeholder={t("feedback.videoPlaceholder")}
          onSubmit={(input) => submitVideoFeedback(videoId, raidId, input)}
          onCancel={() => setReporting(false)}
        />
      )}
    </div>
  );
}

// Mounted while the modal is open, so the video's analyses are fetched when it opens.
function VideoModalBody({
  videoId,
  raidId,
  title,
  platform = platformFromVideoId(videoId),
}: Video) {
  const { data } = useQuery({
    queryKey: ["getVideoDetail", videoId, raidId],
    queryFn: async () =>
      (await getVideoDetail(videoId, raidId ?? undefined)).data,
  });
  const analyses = data?.data ?? [];
  // A person's analysis speaks before the AI's.
  const comment = (
    analyses.find((analysis) => analysis.analysis_type !== "ai") ?? analyses[0]
  )?.analysis_result.description;
  const shownTitle = title ?? data?.title;
  return (
    <>
      <VideoEmbed videoId={videoId} title={shownTitle} platform={platform} />
      <div className="ba-group">
        <DialogTitle>
          <a
            className="ba-link whitespace-normal"
            href={buildVideoUrl(platform, videoId)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {shownTitle}
          </a>
        </DialogTitle>
        {comment && <p className="ba-dim whitespace-pre-wrap">{comment}</p>}
      </div>
      <VideoCommands videoId={videoId} raidId={raidId} />
    </>
  );
}

/**
 * A video played in place: the player, its title linking out to the platform,
 * the analysis's comment when it has one, and the report form.
 */
export function VideoModal({
  open,
  onOpenChange,
  ...video
}: Video & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* The close mark would lie on the player's corner, so a close command stands with the report. */}
      <DialogContent showCloseButton={false} width="wide">
        <VideoModalBody {...video} />
      </DialogContent>
    </Dialog>
  );
}
