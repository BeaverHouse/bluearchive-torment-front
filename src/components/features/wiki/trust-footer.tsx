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
    <div className="ba-list">
      <hr className="border-rule" />
      <span className="ba-row ba-tag justify-self-start">
        <Sparkles className="h-3.5 w-3.5" />
        {t("wiki.trust.aiBadge")}
      </span>

      {frontmatter.sources.length > 0 && (
        <div className="ba-group">
          <div className="ba-label uppercase">{t("common.sources")}</div>
          <ul className="ba-item ba-small ba-dim list-inside list-disc">
            {frontmatter.sources.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <hr className="border-rule" />
      <div className="ba-list sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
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
