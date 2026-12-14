"use client";

import { useState } from "react";
import { Input } from "@/design-system/components/ui/input";
import { SingleSelect } from "@/design-system/components/ui/custom/single-select";
import { useRaids, getRaidName } from "@/hooks/use-raids";
import { rankOfScore } from "@/hooks/use-season-scores";
import { formatSecondsToTime } from "@/utils/time";
import { useTranslations } from "@/lib/i18n";

// The select's choice for no season; a select item cannot hold an empty value.
const NO_SEASON = "none";

/** The optional season whose ranking a score is placed in; "" is no season. */
export function SeasonField({
  value,
  onChange,
}: {
  value: string;
  onChange: (season: string) => void;
}) {
  const { t, locale } = useTranslations();
  const { raids } = useRaids();
  return (
    <div className="ba-group">
      <label className="ba-label">{t("calc.rank.season")}</label>
      <SingleSelect
        options={[
          { value: NO_SEASON, label: t("calc.rank.noSeason") },
          ...raids
            .filter((raid) => raid.party_updated)
            .map((raid) => ({
              value: raid.id,
              label: getRaidName(raid, locale),
            })),
        ]}
        value={value}
        onChange={(season) => onChange(season === NO_SEASON ? "" : season)}
        placeholder={t("common.raidSelectPlaceholder")}
      />
    </div>
  );
}

export interface Clear {
  difficulty: string;
  seconds: number;
}

interface SeasonRankProps {
  /** The season's recorded scores, highest first. */
  scores: number[];
  /** The clear a score needs at the calculation's time limit; none when no difficulty reaches it. */
  toClear: (score: number) => Clear | undefined;
  /** The words for a score or a rank beyond the recorded ranks. */
  outside: string;
}

function TargetFigures({
  scores,
  toClear,
  outside,
  rank,
}: SeasonRankProps & { rank: number }) {
  const { t } = useTranslations();
  if (rank > scores.length) {
    return (
      <div>
        <span>{t("calc.rank.neededScore")}</span>
        <span>{outside}</span>
      </div>
    );
  }
  const score = scores[rank - 1];
  const clear = toClear(score);
  return (
    <>
      <div>
        {t("calc.rank.neededScore")}
        <b>{score.toLocaleString()}</b>
      </div>
      {clear && (
        <div>
          {t("calc.rank.neededTime").replace("{difficulty}", clear.difficulty)}
          <b>{formatSecondsToTime(clear.seconds)}</b>
        </div>
      )}
    </>
  );
}

/** The rank a score takes in a season, and what a target rank needs. */
export function RaidScoreRank({
  scores,
  toClear,
  score,
}: Omit<SeasonRankProps, "outside"> & {
  /** The calculation's score; NaN while none is entered. */
  score: number;
}) {
  const { t } = useTranslations();
  const [target, setTarget] = useState("");
  const rank = Number.isNaN(score) ? null : rankOfScore(scores, score);
  const targetRank = parseInt(target);
  const hasTarget = targetRank >= 1;
  const outside = t("calc.rank.outside").replace(
    "{n}",
    scores.length.toLocaleString(),
  );

  return (
    <>
      <div className="ba-group">
        <label className="ba-label">{t("calc.rank.target")}</label>
        <Input
          type="number"
          min={1}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          inputMode="numeric"
        />
      </div>
      {(rank !== null || hasTarget) && (
        <div className="ba-figures">
          {rank !== null && (
            <div>
              <span>{t("calc.rank.expected")}</span>
              {rank > scores.length ? (
                <span>{outside}</span>
              ) : (
                <b>{t("common.rank").replace("{n}", rank.toLocaleString())}</b>
              )}
            </div>
          )}
          {hasTarget && (
            <TargetFigures
              scores={scores}
              toClear={toClear}
              outside={outside}
              rank={targetRank}
            />
          )}
        </div>
      )}
    </>
  );
}
