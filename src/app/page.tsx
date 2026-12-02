"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, Users, Video, Calculator, Sprout, Heart } from "lucide-react";
import { SupportModal } from "@/components/common/support-modal";
import { Button } from "@/components/ui/button";
import { AskArona } from "@/components/features/ai-search/AskArona";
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
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">BA Torment</h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          {t("site.tagline")}
        </p>
      </div>

      <AskArona />

      <div className="grid grid-cols-1 gap-4 px-2 sm:grid-cols-2 lg:grid-cols-3">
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
              <b className="flex items-center gap-2">
                {title}
                {"badge" in feature && (
                  <span className="ba-tag">{feature.badge}</span>
                )}
              </b>
              <span className="text-sm text-muted-foreground">
                {t(feature.descKey)}
              </span>
            </Link>
          );
        })}
      </div>

      <Link
        href="/guide/guides/beginner"
        onClick={() => trackEvent("home_feature_click", { feature: "guide" })}
        className="ba-notice mt-4 w-full px-4 py-3 text-sm text-foreground"
      >
        <Sprout />
        <p className="font-medium">{t("home.guide.question")}</p>
        <span className="ba-link text-xs">{t("home.guide.cta")}</span>
      </Link>

      <div className="mt-12 flex flex-col items-center gap-3 text-center">
        <SupportModal>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Heart className="w-4 h-4 text-red-500" />
            {t("home.support")}
          </Button>
        </SupportModal>
        <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
          <p>
            {t("home.data.raid.prefix")}
            <a
              href="https://plana-stats.vercel.app/"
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
    </div>
  );
}
