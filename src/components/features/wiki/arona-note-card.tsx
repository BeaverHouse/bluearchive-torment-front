"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";

export interface AronaNoteLink {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  external?: boolean;
}

// "Arona's note" — a folded card placed where the user is already looking. It
// never pushes (no popup, no auto-open); the card is the whole gesture. Branded
// with Arona's avatar and a soft tint so it reads as her note, not a system box.
export function AronaNoteCard({
  context,
  slug,
  subtitle,
  children,
  links,
  defaultOpen,
}: {
  context: "party" | "student";
  slug: string;
  subtitle?: string;
  children: ReactNode;
  links: AronaNoteLink[];
  defaultOpen?: boolean;
}) {
  const { t } = useTranslations();
  const storageKey = `ba-torment.aronaNote.${context}`;
  const [open, setOpen] = useState(!!defaultOpen);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved !== null) setOpen(saved === "1");
    } catch {
      /* ignore */
    }
    trackEvent("wiki_note_view", { context, slug });
  }, [context, slug, storageKey]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    try {
      window.localStorage.setItem(storageKey, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (next) trackEvent("wiki_note_expand", { context, slug });
  };

  return (
    <div className="ba-sheet overflow-hidden">
      <button
        onClick={toggle}
        className="ba-strip w-full text-left"
        aria-expanded={open}
      >
        <Image
          src="/arona.webp"
          alt="ARONA"
          width={32}
          height={32}
          className="shrink-0 rounded-full"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm">{t("wiki.note.title")}</span>
          {subtitle && (
            <span className="block truncate font-sans text-xs text-muted-foreground">
              {subtitle}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="space-y-4 p-4">
          <div className="text-sm leading-relaxed">{children}</div>
          <div className="flex flex-wrap gap-2 px-1">
            {links.map((l) => {
              const Icon = l.icon;
              const cls = "ba-key text-sm";
              return l.external ? (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cls}
                >
                  <Icon className="h-4 w-4" />
                  {l.label}
                </a>
              ) : (
                <Link key={l.href} href={l.href} className={cls}>
                  <Icon className="h-4 w-4" />
                  {l.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
