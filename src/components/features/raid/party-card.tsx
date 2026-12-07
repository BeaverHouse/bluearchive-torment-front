"use client";

import React from "react";
import { Badge } from "@/design-system/components/ui/badge";
import { Button } from "@/design-system/components/ui/button";
import { Youtube } from "@/design-system/components/ui/brand-icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/design-system/components/ui/accordion";
import SingleParty from "./single-party";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";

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
    <div className="ba-row">
      {rankText && <Badge variant="outline">{rankText}</Badge>}
      {missingCodes && missingCodes.size > 0 && (
        <Badge variant="destructive">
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
    <div className="ba-party" data-framed={!embedded || undefined}>
      <header>
        <StandingBadges
          rank={rank}
          rankLabel={rankLabel}
          missingCodes={missingCodes}
        />
        <div className="ba-row">
          <b>{value}</b>
          <span className="ba-dim ba-small">{valueSuffix}</span>
          {video_id && raid_id && (
            <Button variant="secondary" size="sm" onClick={handleVideoClick}>
              <Youtube className="text-destructive" />
              {t("party.party.video")}
            </Button>
          )}
        </div>
      </header>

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
        <Accordion type="single" collapsible>
          <AccordionItem value="more-parties">
            <AccordionTrigger>{t("party.party.morePartys")}</AccordionTrigger>
            <AccordionContent className="ba-item">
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
      )}
    </div>
  );
};

export default React.memo(PartyCard);
