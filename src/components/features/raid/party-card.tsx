"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Youtube } from "@/components/ui/brand-icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import SingleParty from "./single-party";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface PartyCardProps {
  rank: number;
  /** Shown in the rank's place, for a party a video holds. */
  rankLabel?: string;
  value: number;
  valueSuffix: string;
  parties: number[][];
  skillOrders?: number[][];
  video_id?: string;
  raid_id?: string;
  /** 단일 파티 매칭된 sub-party 인덱스 (배경 틴트 강조) */
  matchedSubPartyIndexes?: number[];
  showModeBadge?: boolean;
  missingCodes?: ReadonlySet<number>;
  embedded?: boolean;
}

// The card's rank, or the label in its place, and how many students the pool lacks.
function StandingBadges({
  rank,
  rankLabel,
  missingCodes,
}: Pick<PartyCardProps, "rank" | "rankLabel" | "missingCodes">) {
  const { t } = useTranslations();
  const rankText =
    rankLabel ??
    (rank > 0 ? t("common.rank").replace("{n}", String(rank)) : "");
  return (
    <div className="flex items-center gap-2">
      {rankText && (
        <Badge variant="outline" className="font-medium">
          {rankText}
        </Badge>
      )}
      {missingCodes && missingCodes.size > 0 && (
        <Badge variant="destructive" className="font-medium">
          {t("party.party.missing").replace("{n}", String(missingCodes.size))}
        </Badge>
      )}
    </div>
  );
}

const PartyCard: React.FC<PartyCardProps> = ({
  rank,
  rankLabel,
  value,
  valueSuffix,
  parties,
  skillOrders,
  video_id,
  raid_id,
  matchedSubPartyIndexes,
  showModeBadge,
  missingCodes,
  embedded = false,
}) => {
  const { t } = useTranslations();
  const matchedSet = React.useMemo(
    () => new Set(matchedSubPartyIndexes ?? []),
    [matchedSubPartyIndexes],
  );
  const handleVideoClick = React.useCallback(() => {
    if (video_id && raid_id) {
      trackEvent("video_open", {
        video_source: "party_card",
        video_id,
        raid_id,
        score: value,
      });
      window.open(`/video-analysis/${video_id}?raid_id=${raid_id}`, "_blank");
    }
  }, [video_id, raid_id, value]);

  return (
    <Card
      className={cn(
        "relative w-full max-w-none",
        embedded
          ? "gap-3 border-0 bg-transparent py-0 shadow-none"
          : "mx-auto mb-4",
      )}
    >
      <CardContent className={embedded ? "px-0" : "px-2"}>
        <div className="flex items-center justify-between mb-3">
          <StandingBadges
            rank={rank}
            rankLabel={rankLabel}
            missingCodes={missingCodes}
          />
          <div className="text-right flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="text-lg font-bold text-sky-500">{value}</div>
              <div className="text-xs text-muted-foreground">{valueSuffix}</div>
            </div>
            {video_id && raid_id && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleVideoClick}
                className="h-7 gap-1 px-2 border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
              >
                <Youtube className="h-4 w-4" />
                <span className="text-xs">{t("party.party.video")}</span>
              </Button>
            )}
          </div>
        </div>

        {parties.slice(0, 4).map((party, partyIdx) => (
          <SingleParty
            party={party}
            skillOrders={skillOrders?.[partyIdx]}
            key={"party" + partyIdx}
            highlighted={matchedSet.has(partyIdx)}
            showModeBadge={showModeBadge}
            missingCodes={missingCodes}
          />
        ))}

        {parties.length > 4 && (
          <div className="mt-4">
            <Accordion type="single" collapsible>
              <AccordionItem value="more-parties">
                <AccordionTrigger className="text-sm">
                  {t("party.party.morePartys")}
                </AccordionTrigger>
                <AccordionContent>
                  {parties.slice(4).map((party, partyIdx) => (
                    <SingleParty
                      party={party}
                      skillOrders={skillOrders?.[partyIdx + 4]}
                      key={"party" + partyIdx}
                      highlighted={matchedSet.has(partyIdx + 4)}
                      showModeBadge={showModeBadge}
                      missingCodes={missingCodes}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default React.memo(PartyCard);
