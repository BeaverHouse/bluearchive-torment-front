"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePathAfter } from "@/hooks/use-path-after";
import { Loader2, ArrowLeft, List, MapPin } from "lucide-react";
import {
  MarkdownDoc,
  headingId,
} from "@/components/features/wiki/markdown-doc";
import { TrustFooter } from "@/components/features/wiki/trust-footer";
import { getWikiDoc, type WikiDoc } from "@/lib/wiki";
import { trackEvent } from "@/utils/analytics";
import { Languages } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { getRaidTerrain, useRaids } from "@/hooks/use-raids";

const TYPE_LABELS: Record<string, string> = {
  "raid-guide": "보스 공략",
  note: "리포트",
  guide: "가이드",
  hub: "가이드",
  history: "기록",
};

/** The document's sections, beside it on a wide window. */
function DocContents({ body }: { body: string }) {
  const { t } = useTranslations();
  const sections = [...body.matchAll(/^## (.+)$/gm)].map(([, title]) => title);
  if (sections.length === 0) return null;
  return (
    <nav className="ba-sheet sticky top-20 hidden overflow-hidden lg:block">
      <div className="ba-strip">
        <List />
        {t("wiki.doc.contents")}
      </div>
      <div className="ba-rows text-sm">
        {sections.map((title) => (
          <a key={title} href={`#${headingId(title)}`} className="block">
            {title}
          </a>
        ))}
      </div>
    </nav>
  );
}

/** A loaded document: what kind it is, its title, its text and where it comes from. */
function DocArticle({ doc }: { doc: WikiDoc }) {
  const { t, locale } = useTranslations();
  const { raids } = useRaids();
  const raid = doc.frontmatter.raidIds
    .map((raidId) => raids.find((item) => item.id === raidId))
    .find(Boolean);
  const terrain = raid ? getRaidTerrain(raid, locale) : null;
  const typeLabel = TYPE_LABELS[doc.frontmatter.type ?? ""];

  return (
    <article className="mx-auto max-w-3xl px-4 py-5 sm:px-8 sm:py-8">
      <header className="mb-6 border-b border-rule pb-5">
        <div className="mb-2 flex flex-wrap gap-2">
          {typeLabel && <span className="ba-tag">{typeLabel}</span>}
          {terrain && (
            <span className="ba-tag gap-1">
              <MapPin className="h-3 w-3" />
              {terrain}
            </span>
          )}
        </div>
        {doc.frontmatter.title && (
          <h1 className="text-2xl sm:text-3xl">{doc.frontmatter.title}</h1>
        )}
      </header>
      {locale !== "ko" && (
        <div className="ba-notice mb-5 w-full items-start text-muted-foreground">
          <Languages className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {t("wiki.doc.koOnly")} {t("wiki.doc.koOnlyAsk")}
          </span>
        </div>
      )}
      <MarkdownDoc body={doc.body} />
      <TrustFooter
        slug={doc.slug}
        frontmatter={doc.frontmatter}
        askAronaQuery={doc.frontmatter.title}
      />
    </article>
  );
}

export default function WikiDocPage() {
  const slugPath = usePathAfter("/guide").join("/");
  const router = useRouter();
  const { t } = useTranslations();
  const [doc, setDoc] = useState<WikiDoc | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">(
    "loading",
  );

  useEffect(() => {
    let alive = true;
    getWikiDoc(slugPath).then((d) => {
      if (!alive) return;
      if (d) {
        setDoc(d);
        setState("ready");
        trackEvent("wiki_doc_view", { slug: slugPath });
      } else {
        setState("missing");
      }
    });
    return () => {
      alive = false;
    };
  }, [slugPath]);

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-6 p-2 sm:p-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <DocContents body={doc?.body ?? ""} />
      <div className="ba-sheet min-w-0 overflow-hidden lg:col-start-2">
        <div className="ba-strip sm:px-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="ba-flat px-0 text-sm"
          >
            <ArrowLeft />
            {t("wiki.doc.back")}
          </button>
        </div>

        {state === "loading" && (
          <div className="flex min-h-[50vh] items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {state === "missing" && (
          <p className="py-24 text-center text-muted-foreground">
            {t("wiki.doc.missing")}
          </p>
        )}

        {state === "ready" && doc && <DocArticle doc={doc} />}
      </div>
    </div>
  );
}
