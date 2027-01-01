"use client";

import { useEffect, useState } from "react";
import { MarkdownDoc } from "@/components/features/wiki/markdown-doc";
import { Page } from "@/design-system/components/common/Page";
import { useTranslations } from "@/lib/i18n";

type MarkdownPageName = "guide" | "privacy" | "terms" | "release";

export function LocalizedMarkdownPage({ name }: { name: MarkdownPageName }) {
  const { locale, t } = useTranslations();
  const [body, setBody] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const language = locale === "ko" ? "ko" : "en";

    setBody(null);
    setFailed(false);

    fetch(`/data/pages/${name}_${language}.md`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Failed to load ${name}`);
        return response.text();
      })
      .then(setBody)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setFailed(true);
      });

    return () => controller.abort();
  }, [locale, name]);

  return (
    <Page>
      <article className="ba-sheet ba-body">
        {failed ? (
          <p className="ba-empty">{t("common.contentLoadError")}</p>
        ) : body === null ? (
          <p className="ba-empty">{t("common.loading")}</p>
        ) : (
          <MarkdownDoc body={body} />
        )}
      </article>
    </Page>
  );
}
