"use client";

import { Button } from "@/design-system/components/ui/button";
import { Youtube } from "@/design-system/components/ui/brand-icons";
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
    <div className="ba-row ml-auto">
      {raid && (
        <Button asChild size="sm" variant="secondary">
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
              generateSearchKeyword(raid.name_ko ?? raid.name, ""),
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            title={t("videoAnalysis.youtubeSearchTitle")}
          >
            <Youtube className="text-destructive" />
            YouTube
          </a>
        </Button>
      )}
      <VideoQueueDialog raids={raids} />
      <AddVideoDialog raids={raids} />
    </div>
  );
}
