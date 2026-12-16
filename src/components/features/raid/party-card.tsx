"use client";

import React from "react";
import { Check, Copy, ListChecks, ListPlus } from "lucide-react";
import usePlanStore, { type PlannedParty } from "@/store/usePlanStore";
import { Badge } from "@/design-system/components/ui/badge";
import { Button, IconButton } from "@/design-system/components/ui/button";
import { Youtube } from "@/design-system/components/ui/brand-icons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/design-system/components/ui/accordion";
import SingleParty from "./single-party";
import { partyClipboard, type CopiedParty } from "./party-html";
import { VideoModal } from "@/components/features/video/video-modal";
import { useStudentMaps } from "@/hooks/use-student-maps";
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
  /** Offers the party's copy; a card set inside another shows none unless asked. */
  copyable?: boolean;
  /** The raid whose plan the card's party can be picked for. */
  planRaid?: string;
}

// The card's rank, or the label in its place.
function standingText(
  { rank, rankLabel }: Pick<PartyCardProps, "rank" | "rankLabel">,
  t: (key: string) => string,
) {
  return (
    rankLabel ?? (rank > 0 ? t("common.rank").replace("{n}", String(rank)) : "")
  );
}

// The card's standing and how many students the pool lacks.
function StandingBadges({
  missingCodes,
  ...standing
}: Pick<PartyCardProps, "rank" | "rankLabel" | "missingCodes">) {
  const { t } = useTranslations();
  const rankText = standingText(standing, t);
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

// The party's video, played in a modal over the card.
function VideoCommand({
  videoId,
  raidId,
  score,
}: {
  videoId: string;
  raidId: string;
  score: number;
}) {
  const { t } = useTranslations();
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          trackEvent("video_open", {
            video_source: "party_card",
            video_id: videoId,
            raid_id: raidId,
            score,
          });
          setOpen(true);
        }}
      >
        <Youtube className="text-destructive" />
        {t("party.party.video")}
      </Button>
      <VideoModal
        videoId={videoId}
        raidId={raidId}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

// Copies the party: a rich editor pastes it formatted, a plain field pastes its lines.
function CopyCommand({ party }: { party: CopiedParty }) {
  const { t } = useTranslations();
  const { studentsMap } = useStudentMaps();
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    const { html, text } = partyClipboard(party, studentsMap, t);
    if (typeof ClipboardItem === "undefined") {
      await navigator.clipboard.writeText(text);
    } else {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" }),
        }),
      ]);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <IconButton
      label={t(copied ? "common.copied" : "party.party.copy")}
      onClick={copy}
    >
      {copied ? <Check /> : <Copy />}
    </IconButton>
  );
}

// Puts the party in the plan as its raid's pick, or takes it out again.
function PlanCommand(party: PlannedParty) {
  const { t } = useTranslations();
  const { pick, drop } = usePlanStore();
  const picked = usePlanStore((state) =>
    state.parties.some(
      (planned) =>
        planned.raidId === party.raidId &&
        planned.score === party.score &&
        String(planned.partyData) === String(party.partyData),
    ),
  );
  return (
    <IconButton
      label={t(picked ? "plan.drop" : "plan.pick")}
      aria-pressed={picked}
      onClick={() => (picked ? drop(party.raidId) : pick(party))}
    >
      {picked ? <ListChecks className="text-primary" /> : <ListPlus />}
    </IconButton>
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
  copyable = !embedded,
  planRaid,
}) => {
  const { t } = useTranslations();
  const matchedSet = React.useMemo(
    () => new Set(matchedSubPartyIndexes ?? []),
    [matchedSubPartyIndexes],
  );

  return (
    <div className="ba-party" data-framed={!embedded || undefined}>
      <header>
        <StandingBadges
          rank={rank}
          rankLabel={rankLabel}
          missingCodes={missingCodes}
        />
        <p>
          <b>{value}</b>
          <span className="ba-dim ba-small">{valueSuffix}</span>
        </p>
        {video_id && raid_id && (
          <VideoCommand videoId={video_id} raidId={raid_id} score={value} />
        )}
        {copyable && (
          <CopyCommand
            party={{
              standing: standingText({ rank, rankLabel }, t),
              value,
              valueSuffix,
              parties,
              videoId: video_id,
            }}
          />
        )}
        {planRaid && (
          <PlanCommand
            raidId={planRaid}
            score={value}
            partyData={parties}
            videoId={video_id}
          />
        )}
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
