"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { Github } from "@/design-system/components/ui/brand-icons";
import { SupportButton } from "@/components/common/support-modal";
import { useTranslations } from "@/lib/i18n";

export function Footer() {
  const { t } = useTranslations();
  return (
    <footer className="ba-foot max-lg:flex-col">
      <div className="ba-row">
        <Link
          href="https://github.com/BeaverHouse/bluearchive-torment-front"
          target="_blank"
          className="ba-flat"
          aria-label="GitHub"
        >
          <Github className="h-5 w-5" />
        </Link>
        <Link
          href="mailto:haulrest@gmail.com"
          className="ba-flat"
          aria-label="Email"
        >
          <Mail className="h-5 w-5" />
        </Link>
        <SupportButton />
      </div>

      {/* The footer is on every page, so prefetching these three made them
              as busy as the home page: /legal alone drew 262 requests an hour,
              every one of them referred by another page rather than clicked.
              Nobody browses to the terms from the footer often enough to pay
              for that, and the pages are static and about 7 KB. */}
      <div className="ba-list flex flex-wrap items-center justify-center whitespace-nowrap">
        <Link
          href="/help"
          prefetch={false}
          className="hover:text-foreground transition-colors"
        >
          {t("common.siteGuide")}
        </Link>
        <Link
          href="/release"
          prefetch={false}
          className="hover:text-foreground transition-colors"
        >
          {t("common.releaseNotes")}
        </Link>
        <Link
          href="/legal/privacy"
          prefetch={false}
          className="hover:text-foreground transition-colors"
        >
          {t("common.privacyPolicy")}
        </Link>
        <Link
          href="/legal/terms"
          prefetch={false}
          className="hover:text-foreground transition-colors"
        >
          {t("common.terms")}
        </Link>
      </div>

      <div className="text-center lg:text-right">
        <p>Blue Archive copyrighted by NEXON GAMES & YOSTAR</p>
        <p>{t("footer.unofficial")}</p>
        <p>2023-2026, powered by Austin</p>
      </div>
    </footer>
  );
}
