"use client";

import Link from "next/link";
import { useState } from "react";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import PartyCard from "@/components/features/raid/party-card";
import { ResultColumn } from "@/components/features/raid/result-column";
import { PlatformIcon, VideoThumbnail } from "./video-list";
import { VideoRequestButtons } from "./video-request-buttons";
import {
  VideoListItem,
  buildVideoUrl,
  platformFromVideoId,
} from "@/types/video";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";

/**
 * One video as a search result. Its thumbnail and title open the video itself.
 * A verified video's parties show as a ranking entry's do; one not verified
 * yet has no party, so it shows its score alone.
 */
function VideoCard({ video }: { video: VideoListItem }) {
  const { t } = useTranslations();
  const scoreSuffix = t("party.filter.score").replace("{n}", "").trim();
  const videoLink = {
    href: buildVideoUrl(
      video.platform ?? platformFromVideoId(video.video_id),
      video.video_id,
    ),
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: () =>
      trackEvent("video_open", {
        video_source: "video_list",
        video_id: video.video_id,
        raid_id: video.raid_id || "unknown",
        score: video.score,
      }),
  };

  return (
    <Card className="mb-4">
      <CardContent className="px-2">
        <div className="mb-3 flex gap-3">
          <a
            {...videoLink}
            aria-label={`${t("party.video.watch")}: ${video.title}`}
            className="group relative block aspect-video w-40 shrink-0 overflow-hidden rounded-md bg-gray-200"
          >
            <VideoThumbnail video={video} />
            <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
              <Play className="h-8 w-8 text-white" />
            </span>
          </a>
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Two lines exactly, so a long title cannot push the card taller. */}
            <a
              {...videoLink}
              title={video.title}
              className="line-clamp-2 h-10 text-sm font-semibold leading-5 hover:underline"
            >
              {video.title}
            </a>
            <div className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
              <PlatformIcon video={video} className="h-4 w-auto" />
              <span>
                {new Date(video.created_at).toLocaleDateString("ko-KR")}
              </span>
              <Link
                href={`/video-analysis/${video.video_id}?raid_id=${video.raid_id}`}
                className="ml-auto text-sky-600 hover:underline dark:text-sky-400"
              >
                {t("party.video.detail")}
              </Link>
            </div>
          </div>
        </div>
        {video.party_data.length > 0 ? (
          <PartyCard
            embedded
            rank={-1}
            value={video.score}
            valueSuffix={scoreSuffix}
            parties={video.party_data}
          />
        ) : (
          <div className="flex items-center justify-between">
            <Badge variant="outline">
              {t("videoAnalysis.edit.unverified")}
            </Badge>
            <span>
              <span className="text-lg font-bold text-sky-500">
                {video.score}
              </span>
              <span className="ml-1 text-xs text-muted-foreground">
                {scoreSuffix}
              </span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface VideoResultsProps {
  /** The videos the search keeps, verified ones first. */
  videos: VideoListItem[];
  /** The switch between parties and videos, or the title of a raid with videos alone. */
  heading: React.ReactNode;
  /** Message shown when no video is left. */
  emptyMessage: string;
}

/** The raid's verified videos the search keeps, a page at a time. */
export function VideoResults({
  videos,
  heading,
  emptyMessage,
}: VideoResultsProps) {
  const { t } = useTranslations();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  // A narrower search can leave fewer pages than the one being shown.
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(videos.length / pageSize)),
  );
  const start = (currentPage - 1) * pageSize;

  return (
    <ResultColumn
      heading={heading}
      note={
        <>
          {t("party.video.unverifiedNote")}
          <VideoRequestButtons />
        </>
      }
      emptyMessage={emptyMessage}
      total={videos.length}
      page={currentPage}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
    >
      {videos.slice(start, start + pageSize).map((video) => (
        <VideoCard key={video.video_id} video={video} />
      ))}
    </ResultColumn>
  );
}
