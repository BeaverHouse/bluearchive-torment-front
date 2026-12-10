"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Sprout,
  Swords,
  LineChart,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { Input } from "@/design-system/components/ui/input";
import { cn } from "@/lib/utils";
import {
  getWikiIndexEntries,
  getWikiDoc,
  aronaSeasonLine,
  firstParagraph,
  raidGuideSummary,
  isRaidGuide,
  isSeasonReport,
  isBuildNote,
  type WikiIndexEntry,
} from "@/lib/wiki";
import { useTranslations } from "@/lib/i18n";

type Cat = "basics" | "raids" | "reports" | "builds";

interface HubEntry extends WikiIndexEntry {
  cat: Cat;
}

const isBasicGuide = (slug: string) =>
  slug.startsWith("guides/") && !isBuildNote(slug);

function categorize(slug: string): Cat | null {
  if (isRaidGuide(slug)) return "raids";
  if (isSeasonReport(slug)) return "reports";
  if (isBuildNote(slug)) return "builds";
  if (isBasicGuide(slug)) return "basics";
  return null;
}

const TAB_META: { key: Cat; icon: typeof Sprout }[] = [
  { key: "basics", icon: Sprout },
  { key: "raids", icon: Swords },
  { key: "reports", icon: LineChart },
  { key: "builds", icon: Wrench },
];

// Records are grouped by kind under headers that fold, like a document
// sidebar: every kind stays visible at a glance, and a search opens every
// group so no match is hidden.
export function WikiHub() {
  const { t } = useTranslations();
  const [entries, setEntries] = useState<HubEntry[]>([]);
  const [open, setOpen] = useState<Record<Cat, boolean>>({
    basics: true,
    raids: false,
    reports: false,
    builds: false,
  });
  const [query, setQuery] = useState("");

  useEffect(() => {
    let alive = true;
    getWikiIndexEntries((slug) => categorize(slug) !== null).then(
      async (list) => {
        const resolved = await Promise.all(
          list.map(async (e) => {
            const cat = categorize(e.slug)!;
            const doc = await getWikiDoc(e.slug);
            const title =
              doc?.frontmatter.title ?? e.title.replace(/\.md$/, "");
            const reportSummary =
              doc && isSeasonReport(e.slug)
                ? aronaSeasonLine(doc.body) || firstParagraph(doc.body)
                : "";
            const summary =
              reportSummary ||
              (doc && cat === "raids" ? raidGuideSummary(doc.body) : "") ||
              e.summary;
            return { ...e, cat, title, summary };
          }),
        );
        if (alive) setEntries(resolved);
      },
    );
    return () => {
      alive = false;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      TAB_META.map(({ key, icon }) => ({
        key,
        icon,
        items: entries.filter(
          (e) =>
            e.cat === key &&
            (!q ||
              e.title.toLowerCase().includes(q) ||
              e.summary.toLowerCase().includes(q)),
        ),
      })).filter((g) => g.items.length > 0),
    [entries, q],
  );

  return (
    <div className="ba-list">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("guide.search")}
      />

      <Link href="/total-analysis" className="ba-sheet ba-strip rounded-lg">
        <TrendingUp className="text-primary" />
        {t("guide.trends")}
        <ChevronRight className="ml-auto text-muted-foreground" />
      </Link>

      {entries.length > 0 && groups.length === 0 ? (
        <p className="ba-empty">{t("guide.empty")}</p>
      ) : (
        groups.map(({ key, icon: Icon, items }) => {
          const expanded = q !== "" || open[key];
          const listId = `wiki-group-${key}`;
          return (
            <section key={key} className="ba-sheet overflow-hidden">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() =>
                  setOpen((prev) => ({ ...prev, [key]: !prev[key] }))
                }
                className={cn("ba-strip w-full", !expanded && "rounded-lg")}
              >
                <Icon className="text-primary" />
                {t(`guide.section.${key}`)}
                <span className="ba-dim ba-small">{items.length}</span>
                <ChevronDown
                  className={cn(
                    "ml-auto text-muted-foreground transition-transform",
                    expanded && "rotate-180",
                  )}
                />
              </button>
              {expanded && (
                <ul id={listId} className="ba-rows">
                  {items.map((e) => (
                    <li key={e.slug}>
                      <Link
                        href={`/guide/${e.slug}`}
                        className="ba-item hover:text-primary"
                      >
                        <span className="truncate">{e.title}</span>
                        {e.summary && (
                          <span className="ba-dim ba-small line-clamp-1">
                            {e.summary}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
