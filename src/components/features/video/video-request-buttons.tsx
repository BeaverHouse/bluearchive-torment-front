"use client";

import { useRaids } from "@/hooks/use-raids";
import { VideoQueueDialog } from "./video-queue-dialog";
import { AddVideoDialog } from "./add-video-dialog";

/** The analysis queue and the form that adds a video to it, where videos are listed. */
export function VideoRequestButtons() {
  const { raids } = useRaids();
  return (
    <div className="ml-auto flex gap-2">
      <VideoQueueDialog raids={raids} />
      <AddVideoDialog raids={raids} />
    </div>
  );
}
