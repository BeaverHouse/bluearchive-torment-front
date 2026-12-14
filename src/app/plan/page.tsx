"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Link2 } from "lucide-react";
import { Page } from "@/design-system/components/common/Page";
import { Section } from "@/design-system/components/common/Section";
import { Badge } from "@/design-system/components/ui/badge";
import { Button } from "@/design-system/components/ui/button";
import PartyCard from "@/components/features/raid/party-card";
import { RAID_DURATION_MS, getRaidName, useRaids } from "@/hooks/use-raids";
import { useTranslations } from "@/lib/i18n";
import { missingFromPool } from "@/lib/pool-filters";
import useBAStore from "@/store/useBAStore";
import usePlanStore, {
  planLink,
  readPlanLink,
  type PlannedParty,
} from "@/store/usePlanStore";
import useStudentPoolStore from "@/store/useStudentPoolStore";
import type { RaidInfo } from "@/types/raid";

const PLAN_PARAM = "p";

const startOf = (raid: RaidInfo) => new Date(raid.ko_start_date ?? 0).getTime();

// The students the party asks for that the browser's pool lacks; none while no pool is kept.
function useMissing(party: PlannedParty | undefined) {
  const { pool, filter } = useStudentPoolStore();
  if (!party || Object.keys(pool.students).length === 0) return undefined;
  return missingFromPool(party.partyData.flat(), { pool, ...filter });
}

/** One raid of the plan: its name and its start, then the party picked for it. */
function PlanEntry({
  raidId,
  raid,
  party,
}: {
  raidId: string;
  raid?: RaidInfo;
  party?: PlannedParty;
}) {
  const { t, locale } = useTranslations();
  const missingCodes = useMissing(party);
  return (
    <article className="ba-group">
      <div className="ba-row ba-row-wrap">
        <span className="ba-large">
          {raid ? getRaidName(raid, locale) : raidId}
        </span>
        <Badge variant="outline">
          {raid?.ko_start_date
            ? new Date(raid.ko_start_date).toLocaleDateString("ko-KR")
            : t("plan.undecided")}
        </Badge>
      </div>
      {party ? (
        <PartyCard
          rank={-1}
          value={party.score}
          valueSuffix={t("party.filter.score").replace("{n}", "").trim()}
          parties={party.partyData}
          video_id={party.videoId}
          raid_id={raidId}
          missingCodes={missingCodes}
          planRaid={raidId}
        />
      ) : (
        <Link
          href="/party"
          className="ba-notice text-foreground"
          onClick={() =>
            useBAStore.setState({ V3Season: raidId, PartyTab: "search" })
          }
        >
          <p>{t("plan.noPick")}</p>
          <span className="ba-link ba-small">{t("plan.choose")}</span>
        </Link>
      )}
    </article>
  );
}

function ShareCommand({ parties }: { parties: PlannedParty[] }) {
  const { t } = useTranslations();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const query = new URLSearchParams(
      planLink(parties).map((value) => [PLAN_PARAM, value]),
    );
    await navigator.clipboard.writeText(
      `${window.location.origin}/plan?${query}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="outline" onClick={copy}>
      <Link2 />
      {t(copied ? "common.copied" : "plan.share")}
    </Button>
  );
}

/**
 * The parties picked raid by raid, in the order the Korean and global servers
 * hold the raids. A raid those servers have a date for shows even before a
 * party is picked; a pick for any other raid follows. A link carrying a plan
 * shows that plan, which the reader may keep as their own.
 */
function Plan({ raids }: { raids: RaidInfo[] }) {
  const { t } = useTranslations();
  const router = useRouter();
  const linked = useSearchParams().getAll(PLAN_PARAM);
  const { parties: own, setAll } = usePlanStore();
  const [now] = useState(() => Date.now());
  const shared = linked.length > 0;
  const parties = shared ? readPlanLink(linked) : own;

  const upcoming = raids
    .filter(
      (raid) => raid.ko_start_date && startOf(raid) + RAID_DURATION_MS > now,
    )
    .sort((a, b) => startOf(a) - startOf(b));
  const others = parties.filter(
    (party) => !upcoming.some((raid) => raid.id === party.raidId),
  );

  return (
    <Page title={t("plan.title")} description={t("plan.description")}>
      {shared && (
        <div className="ba-notice">
          <p>{t("plan.shared")}</p>
          <Button
            onClick={() => {
              setAll(parties);
              router.replace("/plan");
            }}
          >
            {t("plan.save")}
          </Button>
        </div>
      )}
      {!shared && own.length > 0 && (
        <div className="ba-row">
          <ShareCommand parties={own} />
        </div>
      )}
      {upcoming.length > 0 && (
        <Section
          title={t("plan.upcoming")}
          description={
            <span className="ba-row">
              <CalendarDays />
              {t("plan.schedule")}
            </span>
          }
        >
          <div className="ba-list">
            {upcoming.map((raid) => (
              <PlanEntry
                key={raid.id}
                raidId={raid.id}
                raid={raid}
                party={parties.find((party) => party.raidId === raid.id)}
              />
            ))}
          </div>
        </Section>
      )}
      {others.length > 0 && (
        <Section title={t("plan.others")}>
          <div className="ba-list">
            {others.map((party) => (
              <PlanEntry
                key={party.raidId}
                raidId={party.raidId}
                raid={raids.find((raid) => raid.id === party.raidId)}
                party={party}
              />
            ))}
          </div>
        </Section>
      )}
      {upcoming.length + others.length === 0 && (
        <p className="ba-empty">{t("plan.empty")}</p>
      )}
    </Page>
  );
}

export default function PlanPage() {
  const { t } = useTranslations();
  const { raids, isLoading } = useRaids();
  if (isLoading) {
    return (
      <Page>
        <p className="ba-empty">{t("common.loading")}</p>
      </Page>
    );
  }
  return (
    <Suspense>
      <Plan raids={raids} />
    </Suspense>
  );
}
