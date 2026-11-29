"use client";

import { Button } from "@/components/ui/button";
import { Youtube } from "@/components/ui/brand-icons";
import { useRaids } from "@/hooks/use-raids";
import { useTranslations } from "@/lib/i18n";
import { generateSearchKeyword } from "@/utils/raid";
import { VideoQueueDialog } from "./video-queue-dialog";
import { AddVideoDialog } from "./add-video-dialog";

/**
 * Where videos are listed: a YouTube search for the raid's videos when one
 * raid is listed, the analysis queue and the form that adds a video to it.
 */
export function VideoRequestButtons({ raidId }: { raidId?: string }) {
  const { raids } = useRaids();
  const { t } = useTranslations();
  const raid = raids.find((r) => r.id === raidId);
  return (
    <div className="ml-auto flex gap-2">
      {raid && (
        <Button
          asChild
          size="sm"
          className="gap-1.5 bg-red-500 hover:bg-red-600"
        >
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
              generateSearchKeyword(raid.name_ko ?? raid.name, ""),
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            title={t("videoAnalysis.youtubeSearchTitle")}
          >
            <Youtube className="h-4 w-4" />
            <span className="text-xs">YouTube</span>
          </a>
        </Button>
      )}
      <VideoQueueDialog raids={raids} />
      <AddVideoDialog raids={raids} />
    </div>
  );
}
