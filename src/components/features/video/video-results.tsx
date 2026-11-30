"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
import type { PartyData } from "@/types/raid";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";

const PLACED_RANKS = 20000;

/**
 * Where a video stands in a published ranking, which runs highest score first:
 * the rank of the entry it is linked to, else the entry its score ties or the
 * entries it falls between. A video that would rank past 20,000 has no place
 * to give.
 */
function rankLabel(
  ranking: PartyData[],
  linkedRank: number | undefined,
  score: number,
  t: (key: string) => string,
): string | undefined {
  if (linkedRank) return t("common.rank").replace("{n}", String(linkedRank));
  // The first entry scoring no more than the video; the list stops early for
  // the high scores videos hold.
  const found = ranking.findIndex((entry) => entry.score <= score);
  const next = found === -1 ? ranking.length : found;
  const tie = ranking[next]?.score === score;
  const above = ranking[tie ? next : next - 1];
  if (!above) return t("party.video.aboveFirst");
  // The rank the video would take: the tied entry's, or the next one down.
  if (above.rank + (tie ? 0 : 1) > PLACED_RANKS) return undefined;
  if (tie) return t("party.video.tied").replace("{n}", String(above.rank));
  if (next === ranking.length) {
    return t("party.video.belowLast").replace("{n}", String(above.rank));
  }
  return t("party.video.between")
    .replace("{above}", String(above.rank))
    .replace("{below}", String(ranking[next].rank));
}

/**
 * One video as a search result. Its thumbnail and title open the video itself.
 * A verified video's parties show as a ranking entry's do; one not verified
 * yet has no party, so it shows its score alone. Either shows where it stands
 * in the ranking.
 */
function VideoCard({
  video,
  standing,
}: {
  video: VideoListItem;
  standing?: string;
}) {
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
            rankLabel={standing}
            value={video.score}
            valueSuffix={scoreSuffix}
            parties={video.party_data}
          />
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {t("videoAnalysis.edit.unverified")}
              </Badge>
              {standing && (
                <Badge variant="outline" className="font-medium">
                  {standing}
                </Badge>
              )}
            </div>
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
  /** The raid whose videos these are. */
  raidId: string;
  /** The videos the search keeps, highest score first. */
  videos: VideoListItem[];
  /** The raid's ranking, highest score first; empty before it is published. */
  ranking: PartyData[];
  /** The switch between parties and videos, or the title of a raid with videos alone. */
  heading: React.ReactNode;
  /** Message shown when no video is left. */
  emptyMessage: string;
}

/** The raid's verified videos the search keeps, a page at a time. */
export function VideoResults({
  raidId,
  videos,
  ranking,
  heading,
  emptyMessage,
}: VideoResultsProps) {
  const { t } = useTranslations();
  const rankByVideo = useMemo(
    () =>
      new Map(
        ranking.flatMap((party) =>
          party.video_id ? [[party.video_id, party.rank] as const] : [],
        ),
      ),
    [ranking],
  );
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
          <VideoRequestButtons raidId={raidId} />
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
        <VideoCard
          key={video.video_id}
          video={video}
          standing={
            ranking.length > 0
              ? rankLabel(
                  ranking,
                  rankByVideo.get(video.video_id),
                  video.score,
                  t,
                )
              : undefined
          }
        />
      ))}
    </ResultColumn>
  );
}
