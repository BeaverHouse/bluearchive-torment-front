"use client";

import Link from "next/link";
import { Sparkles, MessageCircle } from "lucide-react";
import { FeedbackForm } from "@/components/shared/feedback-form";
import { submitWikiFeedback, type WikiFrontmatter } from "@/lib/wiki";
import { useTranslations } from "@/lib/i18n";

// Fixed panel under every wiki render: states the content is AI-authored, cites
// sources, offers one-click correction, and links onward to ARONA. This trust
// panel is the defense line that lets ai-draft documents surface at all.
export function TrustFooter({
  slug,
  frontmatter,
  askAronaQuery,
}: {
  slug: string;
  frontmatter: WikiFrontmatter;
  askAronaQuery?: string;
}) {
  const { t } = useTranslations();

  return (
    <div className="mt-10 space-y-4 border-t border-rule pt-5 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="ba-tag gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          {t("wiki.trust.aiBadge")}
        </span>
      </div>

      {frontmatter.sources.length > 0 && (
        <div className="text-muted-foreground">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide">
            {t("common.sources")}
          </div>
          <ul className="space-y-1 text-xs leading-relaxed">
            {frontmatter.sources.map((s, i) => (
              <li key={i} className="flex gap-1.5">
                <span className="text-muted-foreground/50">·</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-3 border-t border-rule pt-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <FeedbackForm
          placeholder={t("feedback.wikiPlaceholder")}
          onSubmit={(input) => submitWikiFeedback({ slug, ...input })}
        />
        {askAronaQuery && (
          <Link
            href={`/arona?q=${encodeURIComponent(askAronaQuery)}`}
            data-tone="primary"
            className="ba-key w-fit"
          >
            <MessageCircle className="h-4 w-4" />
            {t("common.askArona")}
          </Link>
        )}
      </div>
    </div>
  );
}
