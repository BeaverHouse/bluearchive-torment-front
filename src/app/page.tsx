"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Users,
  Video,
  Calculator,
  ListChecks,
  Sprout,
} from "lucide-react";
import { SupportButton } from "@/components/common/support-modal";
import { AskArona } from "@/components/features/ai-search/AskArona";
import { Page } from "@/design-system/components/common/Page";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";
import { VIDEO_LIST_URL } from "@/constants/video-list";

type Feature = {
  titleKey: string;
  descKey: string;
  href: string;
  feature:
    | "party_search"
    | "total_analysis"
    | "video"
    | "arona"
    | "calculator"
    | "plan"
    | "guide";
} & ({ icon: typeof Search } | { image: string; badge: string });

const features: Feature[] = [
  {
    titleKey: "common.partyFinder",
    descKey: "home.party.desc",
    href: "/party",
    feature: "party_search",
    icon: Search,
  },
  {
    titleKey: "common.students",
    descKey: "home.students.desc",
    href: "/students",
    feature: "total_analysis",
    icon: Users,
  },
  {
    titleKey: "common.aronaArchive",
    descKey: "home.archive.desc",
    href: "/guide",
    feature: "guide",
    image: "/arona.webp",
    badge: "Beta",
  },
  {
    titleKey: "common.videos",
    descKey: "home.video.desc",
    href: VIDEO_LIST_URL,
    feature: "video",
    icon: Video,
  },
  {
    titleKey: "plan.title",
    descKey: "plan.description",
    href: "/plan",
    feature: "plan",
    icon: ListChecks,
  },
  {
    titleKey: "common.scoreCalculator",
    descKey: "home.calculator.desc",
    href: "/calculator/score",
    feature: "calculator",
    icon: Calculator,
  },
];

export default function Home() {
  const { t } = useTranslations();

  return (
    <Page>
      <div className="ba-item text-center">
        <h1 className="ba-heading justify-self-center">BA Torment</h1>
        <p className="ba-dim">{t("site.tagline")}</p>
      </div>

      <AskArona />

      <div className="ba-list">
        <div className="ba-ways">
          {features.map((feature) => {
            const title = t(feature.titleKey);
            return (
              <Link
                key={feature.href}
                href={feature.href}
                onClick={() =>
                  trackEvent("home_feature_click", { feature: feature.feature })
                }
                className="ba-way"
              >
                {"image" in feature ? (
                  <Image
                    src={feature.image}
                    alt=""
                    width={28}
                    height={28}
                    className="row-span-2 rounded-full object-cover"
                  />
                ) : (
                  <feature.icon />
                )}
                <b className="ba-row">
                  {title}
                  {"badge" in feature && (
                    <span className="ba-tag">{feature.badge}</span>
                  )}
                </b>
                <span className="ba-dim">{t(feature.descKey)}</span>
              </Link>
            );
          })}
        </div>

        <Link
          href="/guide/guides/beginner"
          onClick={() => trackEvent("home_feature_click", { feature: "guide" })}
          className="ba-notice text-foreground"
        >
          <Sprout />
          <p className="flex-1">{t("home.guide.question")}</p>
          <span className="ba-link ba-small">{t("home.guide.cta")}</span>
        </Link>
      </div>

      <div className="ba-section justify-items-center text-center">
        <SupportButton />
        <div className="ba-item ba-dim ba-small">
          <p>
            {t("home.data.raid.prefix")}
            <a
              href="https://www.plana-stats.com/"
              target="_blank"
              rel="noreferrer"
              className="!underline underline-offset-2 hover:text-foreground"
            >
              Plana Stats
            </a>
            {t("home.data.sourceSuffix")}
          </p>
          <p>
            {t("home.data.ingame.prefix")}
            <a
              href="https://schaledb.com/"
              target="_blank"
              rel="noreferrer"
              className="!underline underline-offset-2 hover:text-foreground"
            >
              Schale DB
            </a>
            {t("home.data.sourceSuffix")}
          </p>
        </div>
      </div>
    </Page>
  );
}
