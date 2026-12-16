"use client";

import React from "react";
import { Badge } from "@/design-system/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/design-system/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import type { CompositionGroup } from "@/lib/composition-grouping";
import PartyCard from "./party-card";
import { useTranslations } from "@/lib/i18n";

interface GroupedPartyCardProps {
  group: CompositionGroup;
  season: string;
}

const MAX_VISIBLE = 10;

export default function GroupedPartyCard({
  group,
  season,
}: GroupedPartyCardProps) {
  const { t } = useTranslations();
  const { representative, members, count } = group;
  const party = representative.party;
  const valueSuffix = t("party.filter.score").replace("{n}", "").trim();

  if (count === 1) {
    return (
      <PartyCard
        rank={party.rank}
        value={party.score}
        valueSuffix={valueSuffix}
        parties={party.partyData}
        skillOrders={party.skillOrders}
        video_id={party.video_id}
        raid_id={party.video_id ? party.raid_id || season : undefined}
        missingCodes={representative.missingCodes}
        planRaid={season}
      />
    );
  }

  const rest = members.slice(1);
  const withVideo = rest.filter((m) => m.party.video_id);
  const withoutVideo = rest.filter((m) => !m.party.video_id);
  const visible = [...withVideo, ...withoutVideo].slice(0, MAX_VISIBLE);

  return (
    <div className="ba-item">
      <PartyCard
        rank={party.rank}
        value={party.score}
        valueSuffix={valueSuffix}
        parties={party.partyData}
        skillOrders={party.skillOrders}
        video_id={party.video_id}
        raid_id={party.video_id ? party.raid_id || season : undefined}
        missingCodes={representative.missingCodes}
        planRaid={season}
      />

      <Collapsible className="ba-group">
        <div className="ba-row ba-row-apart ba-box rounded-md bg-muted/40">
          {visible.length > 0 ? (
            <CollapsibleTrigger className="ba-row ba-dim hover:text-foreground transition-colors">
              <ChevronDown />
              {t("party.party.otherCompositions").replace(
                "{n}",
                String(visible.length),
              )}
            </CollapsibleTrigger>
          ) : (
            <span />
          )}
          <Badge variant="secondary">
            {t("party.party.uses").replace("{n}", String(count))}
          </Badge>
        </div>
        {visible.length > 0 && (
          <CollapsibleContent>
            <div className="ba-list ba-box border-l-2 border-muted">
              {visible.map((member, idx) => (
                <PartyCard
                  key={idx}
                  rank={member.party.rank}
                  value={member.party.score}
                  valueSuffix={valueSuffix}
                  parties={member.party.partyData}
                  skillOrders={member.party.skillOrders}
                  video_id={member.party.video_id}
                  raid_id={
                    member.party.video_id
                      ? member.party.raid_id || season
                      : undefined
                  }
                  missingCodes={member.missingCodes}
                  planRaid={season}
                />
              ))}
            </div>
          </CollapsibleContent>
        )}
      </Collapsible>
    </div>
  );
}
