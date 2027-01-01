"use client";

import Image from "next/image";
import { useState } from "react";
import { Card, CardContent } from "@/design-system/components/ui/card";
import { Badge } from "@/design-system/components/ui/badge";
import { Play, Calendar, Star, Award } from "lucide-react";
import { VideoListItem, platformFromVideoId } from "@/types/video";
import {
  useRaids,
  getRaidName as getLocalizedRaidName,
} from "@/hooks/use-raids";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";
import { VideoModal } from "./video-modal";

interface VideoListProps {
  videos: VideoListItem[];
}

// YouTube 썸네일 품질 fallback
const YOUTUBE_THUMBNAIL_QUALITIES = [
  "maxresdefault", // 1280x720 - 일부 영상에 없을 수 있음
  "sddefault", // 640x480 - 대부분 존재
  "hqdefault", // 480x360 - 거의 항상 존재
] as const;

function ThumbnailFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-muted">
      <Play className="h-16 w-16 text-muted-foreground" />
    </div>
  );
}

function YouTubeThumbnail({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const [qualityIndex, setQualityIndex] = useState(0);
  const [error, setError] = useState(false);

  const currentQuality = YOUTUBE_THUMBNAIL_QUALITIES[qualityIndex];

  const handleError = () => {
    if (qualityIndex < YOUTUBE_THUMBNAIL_QUALITIES.length - 1) {
      // 다음 품질로 fallback
      setQualityIndex(qualityIndex + 1);
    } else {
      // 모든 품질 실패 시
      setError(true);
    }
  };

  if (error) {
    return <ThumbnailFallback />;
  }

  return (
    <Image
      src={`https://img.youtube.com/vi/${videoId}/${currentQuality}.jpg`}
      alt={title}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className="object-cover"
      onError={handleError}
    />
  );
}

// Bilibili thumbnails live on i0.hdslb.com behind referer-based hotlink
// protection, so we load them with a plain <img referrerPolicy="no-referrer">
// (next/image can't set that) and fall back to a placeholder on error.
function BilibiliThumbnail({ url, title }: { url: string; title: string }) {
  const [error, setError] = useState(false);

  if (error || !url) {
    return <ThumbnailFallback />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={title}
      referrerPolicy="no-referrer"
      className="absolute inset-0 w-full h-full object-cover"
      onError={() => setError(true)}
    />
  );
}

// Prefer the backend platform field, but fall back to the id shape (BV-prefixed
// = Bilibili) so a missing/legacy platform field can't make a Bilibili video try
// to load a YouTube thumbnail.
export function VideoThumbnail({ video }: { video: VideoListItem }) {
  const platform = video.platform ?? platformFromVideoId(video.video_id);
  if (platform === "bilibili") {
    return (
      <BilibiliThumbnail url={video.thumbnail_url ?? ""} title={video.title} />
    );
  }
  return <YouTubeThumbnail videoId={video.video_id} title={video.title} />;
}

// PlatformIcon marks a video as YouTube or Bilibili using the brand icons in
// /public.
export function PlatformIcon({
  video,
  className,
}: {
  video: VideoListItem;
  className: string;
}) {
  const isBilibili =
    (video.platform ?? platformFromVideoId(video.video_id)) === "bilibili";
  const src = isBilibili ? "/bilibili_icon.png" : "/youtube_icon.png";
  const label = isBilibili ? "Bilibili" : "YouTube";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={label} title={label} className={className} />
  );
}

// VerifyMark shows how far a video's party is checked: a star once it is
// verified, an award at the level above. An unverified video has no mark.
export function VerifyMark({
  level,
  className,
}: {
  level: number;
  className?: string;
}) {
  if (level <= 0) return null;
  const Icon = level === 1 ? Star : Award;
  return (
    <div
      aria-hidden="true"
      className={`ba-tag ${level === 1 ? "bg-slab text-mark" : "bg-mark text-mark-foreground"} ${className ?? ""}`}
    >
      <Icon />
    </div>
  );
}

export function VideoList({ videos }: VideoListProps) {
  const { raids } = useRaids();
  const { t, locale } = useTranslations();
  const [opened, setOpened] = useState<VideoListItem | null>(null);

  const getRaidName = (raidId: string | null): string | null => {
    if (!raidId) return null;
    const raid = raids.find((r) => r.id === raidId);
    return raid ? getLocalizedRaidName(raid, locale) : null;
  };

  return (
    <div className="ba-list sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <button
          key={video.video_id}
          type="button"
          className="cursor-pointer text-left"
          onClick={() => {
            trackEvent("video_open", {
              video_source: "video_list",
              video_id: video.video_id,
              raid_id: video.raid_id || "unknown",
              ...(video.score !== undefined ? { score: video.score } : {}),
            });
            setOpened(video);
          }}
        >
          <Card className="h-full overflow-hidden">
            <div className="relative aspect-video bg-muted overflow-hidden">
              <VideoThumbnail video={video} />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <Play className="h-10 w-10 text-white" />
              </div>
            </div>
            <CardContent className="ba-item relative flex-1">
              <div className="ba-row ba-row-apart">
                <h3 className="line-clamp-1">{video.title}</h3>
                <PlatformIcon video={video} className="h-6 w-auto shrink-0" />
              </div>
              <div className="ba-row ba-row-apart">
                <Badge>{video.score.toLocaleString()}</Badge>
                <div className="ba-row ba-small ba-dim">
                  <Calendar />
                  {new Date(video.created_at).toLocaleDateString("ko-KR")}
                </div>
              </div>
              {video.raid_id && (
                <div className="ba-row ba-small">
                  <span>{t("common.raidLabel")}</span>
                  <span className="ba-dim">{getRaidName(video.raid_id)}</span>
                </div>
              )}
              <VerifyMark
                level={video.verify_level}
                className="absolute right-1 bottom-1"
              />
            </CardContent>
          </Card>
        </button>
      ))}
      {opened && (
        <VideoModal
          videoId={opened.video_id}
          raidId={opened.raid_id}
          title={opened.title}
          platform={opened.platform}
          open
          onOpenChange={() => setOpened(null)}
        />
      )}
    </div>
  );
}
