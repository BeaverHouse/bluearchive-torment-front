"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { Button } from "@/design-system/components/ui/button";
import { Input } from "@/design-system/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/design-system/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/design-system/components/ui/select";
import { Plus } from "lucide-react";
import { addVideoToQueue } from "@/lib/api";
import { parseVideoReference } from "@/types/video";
import { RaidInfo } from "@/types/raid";
import { getRaidName, getRaidStatusText } from "@/hooks/use-raids";
import { Badge } from "@/design-system/components/ui/badge";
import { useTranslations } from "@/lib/i18n";
import { VideoModal } from "./video-modal";

interface AddVideoDialogProps {
  raids: RaidInfo[];
}

export function AddVideoDialog({ raids }: AddVideoDialogProps) {
  const { t, locale } = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  // The already analyzed video the visitor chose to watch.
  const [existing, setExisting] = useState<{
    videoId: string;
    raidId: string;
  } | null>(null);
  const [raidId, setRaidId] = useState<string>("");
  const [videoInput, setVideoInput] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [now] = useState(() => Date.now());

  const handleAddToQueue = async () => {
    if (!raidId || !videoInput) {
      await Swal.fire({
        title: t("video.add.error.input"),
        text: t("video.add.error.inputBody"),
        icon: "warning",
        confirmButtonText: t("common.confirm"),
      });
      return;
    }

    const videoReference = parseVideoReference(videoInput);
    if (!videoReference) {
      await Swal.fire({
        title: t("video.add.error.url"),
        text: t("video.add.error.urlBody"),
        icon: "warning",
        confirmButtonText: t("common.confirm"),
      });
      return;
    }

    try {
      setSubmitting(true);
      const result = await addVideoToQueue(
        raidId,
        videoReference.video_id,
        videoReference.platform,
      );

      if (result.existingVideo) {
        setIsOpen(false);
        setRaidId("");
        setVideoInput("");

        const swalResult = await Swal.fire({
          title: t("video.add.existing.title"),
          text: t("video.add.existing.body"),
          icon: "info",
          showCancelButton: true,
          confirmButtonText: t("video.add.existing.go"),
          cancelButtonText: t("common.cancel"),
        });
        if (swalResult.isConfirmed) setExisting(result.existingVideo);
        return;
      }

      setIsOpen(false);
      setRaidId("");
      setVideoInput("");

      await Swal.fire({
        title: t("video.add.success"),
        text: t("video.add.successBody"),
        icon: "success",
        confirmButtonText: t("common.confirm"),
      });
    } catch (error) {
      await Swal.fire({
        title: t("video.add.failure"),
        text: error instanceof Error ? error.message : t("video.add.failure"),
        icon: "error",
        confirmButtonText: t("common.confirm"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="secondary">
            <Plus />
            {t("video.add.button")}
          </Button>
        </DialogTrigger>
        <DialogContent width="narrow">
          <DialogHeader>
            <DialogTitle>{t("video.add.title")}</DialogTitle>
          </DialogHeader>
          <div className="ba-list">
            <div className="ba-group">
              <label className="ba-label">{t("video.add.raidLabel")}</label>
              <Select value={raidId} onValueChange={setRaidId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("video.add.raidPlaceholder")} />
                </SelectTrigger>
                <SelectContent className="max-h-[300px] overflow-y-auto">
                  {raids.map((raid) => {
                    const status = getRaidStatusText(raid, t, now);
                    return (
                      <SelectItem key={raid.id} value={raid.id}>
                        {getRaidName(raid, locale)}
                        {status && <Badge variant="secondary">{status}</Badge>}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="ba-group">
              <label className="ba-label">{t("video.add.urlLabel")}</label>
              <Input
                value={videoInput}
                onChange={(e) => setVideoInput(e.target.value)}
                placeholder={t("video.add.urlPlaceholder")}
              />
            </div>
            <div className="ba-row justify-end">
              <Button
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={submitting}
              >
                {t("common.cancel")}
              </Button>
              <Button
                onClick={handleAddToQueue}
                disabled={submitting || !raidId || !videoInput}
              >
                {submitting ? t("common.saving") : t("video.add.submit")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {existing && (
        <VideoModal {...existing} open onOpenChange={() => setExisting(null)} />
      )}
    </>
  );
}
