"use client";

import { useMemo, useState } from "react";
import { Play } from "lucide-react";
import { Badge } from "@/design-system/components/ui/badge";
import PartyCard from "@/components/features/raid/party-card";
import { ResultColumn } from "@/components/features/raid/result-column";
import { PlatformIcon, VideoThumbnail } from "./video-list";
import { VideoModal } from "./video-modal";
import { VideoRequestButtons } from "./video-request-buttons";
import { VideoListItem } from "@/types/video";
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
 * One video as a search result. Its thumbnail and title play the video in a modal.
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
  const [open, setOpen] = useState(false);
  const openVideo = () => {
    trackEvent("video_open", {
      video_source: "video_list",
      video_id: video.video_id,
      raid_id: video.raid_id || "unknown",
      score: video.score,
    });
    setOpen(true);
  };

  return (
    <div className="ba-party" data-framed>
      <figure>
        <button
          type="button"
          onClick={openVideo}
          aria-label={`${t("party.video.watch")}: ${video.title}`}
          className="ba-frame group relative block aspect-video w-40 shrink-0 cursor-pointer"
        >
          <VideoThumbnail video={video} />
          <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
            <Play className="h-8 w-8 text-white" />
          </span>
        </button>
        <figcaption>
          <button
            type="button"
            onClick={openVideo}
            title={video.title}
            className="cursor-pointer text-left hover:underline"
          >
            {/* Two lines exactly, so a long title cannot push the card taller. */}
            <span className="line-clamp-2 h-[2lh]">{video.title}</span>
          </button>
          <div className="ba-row ba-small ba-dim">
            <PlatformIcon video={video} className="h-4 w-auto" />
            <span>
              {new Date(video.created_at).toLocaleDateString("ko-KR")}
            </span>
          </div>
        </figcaption>
      </figure>
      <VideoModal
        videoId={video.video_id}
        raidId={video.raid_id}
        title={video.title}
        platform={video.platform}
        open={open}
        onOpenChange={setOpen}
      />
      {video.party_data.length > 0 ? (
        <PartyCard
          embedded
          copyable
          rank={-1}
          rankLabel={standing}
          value={video.score}
          valueSuffix={scoreSuffix}
          parties={video.party_data}
        />
      ) : (
        <header>
          <div className="ba-row">
            <Badge variant="outline">
              {t("videoAnalysis.edit.unverified")}
            </Badge>
            {standing && <Badge variant="outline">{standing}</Badge>}
          </div>
          <p>
            <b>{video.score}</b>
            <span className="ba-dim ba-small">{scoreSuffix}</span>
          </p>
        </header>
      )}
    </div>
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
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

/** The raid's verified videos the search keeps, a page at a time. */
export function VideoResults({
  raidId,
  videos,
  ranking,
  heading,
  emptyMessage,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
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
  const start = (page - 1) * pageSize;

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
      page={page}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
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
