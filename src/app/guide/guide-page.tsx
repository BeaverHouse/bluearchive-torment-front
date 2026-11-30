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

  // The panels fill the screen below whatever stands above them, the update
  // banner included, and follow it as the banner closes or a keyboard opens.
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
    <div className="mx-auto max-w-7xl">
      <div className="mb-3 flex items-center gap-3">
        <Image
          src="/arona.webp"
          alt="ARONA"
          width={44}
          height={44}
          className="size-11 shrink-0 rounded-full bg-sky-100"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold sm:text-2xl">
            {t("common.aronaArchive")}
          </h1>
          <p className="hidden text-sm text-muted-foreground sm:block">
            {t("guide.hero.subtitle")}
          </p>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={t("common.aronaArchive")}
        className="mb-3 grid grid-cols-2 rounded-lg bg-muted p-1 lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "ask"}
          onClick={() => setView("ask")}
          className={cn(
            "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:text-sm",
            view === "ask"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground",
          )}
        >
          <MessageCircle className="h-4 w-4" />
          {t("guide.tab.ask")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "records"}
          onClick={() => setView("records")}
          className={cn(
            "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:text-sm",
            view === "records"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground",
          )}
        >
          <BookOpen className="h-4 w-4" />
          {t("guide.tab.records")}
        </button>
      </div>

      <div
        ref={panelsRef}
        className="lg:grid lg:min-h-[420px] lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6"
      >
        <aside
          role="tabpanel"
          className={cn(
            "h-full overflow-y-auto lg:block lg:border-r lg:pr-4",
            view === "records" ? "block" : "hidden",
          )}
        >
          <div className="mb-4 hidden items-center gap-2 lg:flex">
            <BookOpen className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">{t("guide.tab.records")}</h2>
          </div>
          <p className="mb-4 text-sm text-muted-foreground lg:hidden">
            {t("guide.records.subtitle")}
          </p>
          <WikiHub compact />
        </aside>

        <section
          role="tabpanel"
          className={cn("h-full lg:block", view === "ask" ? "block" : "hidden")}
        >
          <AISearchChat
            initialQuestion={question}
            onInitialQuestionSent={clearQuestion}
          />
        </section>
      </div>
    </div>
  );
}
