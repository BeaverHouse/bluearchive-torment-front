"use client";

import {
  Suspense,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, MessageCircle } from "lucide-react";
import { WikiHub } from "@/components/features/wiki/wiki-hub";
import { AISearchChat } from "@/components/features/ai-search/AISearchChat";
import { Page } from "@/design-system/components/common/Page";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// The archive has two modes that each want the full page: talking to Arona and
// browsing the records. Stacking them squeezed both (the chat was too short to
// converse in, the records fell below the fold — invisible on mobile), so they
// are segmented tabs instead: the tab labels themselves make both discoverable.
export function GuidePage() {
  // useSearchParams needs a Suspense boundary so the rest of the page can
  // still be prerendered.
  return (
    <Suspense>
      <GuideContent />
    </Suspense>
  );
}

function GuideContent() {
  const { t } = useTranslations();
  const router = useRouter();
  // A question typed on the home page arrives as ?q= and is asked right away.
  const question = useSearchParams().get("q") ?? undefined;
  const [view, setView] = useState<"ask" | "records">("ask");
  // Dropping ?q= keeps a reload from asking the same question again.
  const clearQuestion = useCallback(
    () => router.replace("/guide", { scroll: false }),
    [router],
  );

  // The panels fill the screen below whatever stands above them, and follow
  // it as a keyboard opens.
  // Never below 10rem, where the chat's toolbar and message box still fit;
  // the panels size from this height, so a CSS min-height would not reach them.
  const panelsRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panels = panelsRef.current;
    if (!panels) return;
    const fit = () => {
      const top = panels.getBoundingClientRect().top + window.scrollY;
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      panels.style.height = `${Math.max(window.innerHeight - top - 16, 10 * rem)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(document.body);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <Page width="wide">
      <div className="ba-lead items-center">
        <Image src="/arona.webp" alt="ARONA" width={40} height={40} />
        <div className="ba-item">
          <h1 className="ba-heading">{t("common.aronaArchive")}</h1>
          <p className="ba-dim hidden sm:block">{t("guide.hero.subtitle")}</p>
        </div>
      </div>

      <div className="ba-section">
        <div
          role="tablist"
          aria-label={t("common.aronaArchive")}
          className="ba-tabs lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "ask"}
            onClick={() => setView("ask")}
            className="ba-tab"
          >
            <MessageCircle />
            {t("guide.tab.ask")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "records"}
            onClick={() => setView("records")}
            className="ba-tab"
          >
            <BookOpen />
            {t("guide.tab.records")}
          </button>
        </div>

        <div
          ref={panelsRef}
          className="ba-shell grid-rows-[minmax(0,1fr)] lg:min-h-[420px]"
        >
          <aside
            role="tabpanel"
            className={cn(
              "ba-section h-full overflow-y-auto",
              view !== "records" && "max-lg:hidden",
            )}
          >
            <div className="ba-row max-lg:hidden">
              <BookOpen className="h-4 w-4 text-primary" />
              <h2>{t("guide.tab.records")}</h2>
            </div>
            <p className="ba-dim lg:hidden">{t("guide.records.subtitle")}</p>
            <WikiHub />
          </aside>

          <section
            role="tabpanel"
            className={cn(
              "h-full lg:block",
              view === "ask" ? "block" : "hidden",
            )}
          >
            <AISearchChat
              initialQuestion={question}
              onInitialQuestionSent={clearQuestion}
            />
          </section>
        </div>
      </div>
    </Page>
  );
}
