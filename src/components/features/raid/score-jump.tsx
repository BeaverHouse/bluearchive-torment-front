"use client";

import { useState } from "react";
import { Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslations } from "@/lib/i18n";

/** Turns the party list to the page that holds the score typed in. */
export function ScoreJump({ onJump }: { onJump: (score: number) => void }) {
  const { t } = useTranslations();
  const [score, setScore] = useState("");
  const [open, setOpen] = useState(false);

  const jump = () => {
    const target = parseInt(score);
    if (isNaN(target)) return;
    onJump(target);
    setOpen(false);
    setScore("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm" className="h-8 w-full gap-1.5">
          <Crosshair className="h-4 w-4" />
          <span>{t("party.filter.scoreMove")}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64" align="end">
        <div className="space-y-3">
          <p className="text-sm font-medium">{t("party.filter.scoreMove")}</p>
          <Input
            type="number"
            placeholder={t("common.score")}
            value={score}
            onChange={(e) => setScore(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") jump();
            }}
          />
          <Button className="w-full" size="sm" onClick={jump} disabled={!score}>
            {t("video.add.existing.go")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
