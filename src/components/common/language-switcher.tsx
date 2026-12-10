"use client";

import { useState } from "react";
import { Globe, Check } from "lucide-react";
import { Button } from "@/design-system/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import { LOCALE_LABELS, LOCALES, useTranslations } from "@/lib/i18n";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useTranslations();
  const [open, setOpen] = useState(false);

  if (compact) {
    // Popover (not Radix Select) so it never scroll-locks the body — a scroll
    // lock breaks the sticky header and makes the top bar vanish on open.
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button className="ba-flat ba-small">
            <Globe />
            {LOCALE_LABELS[locale]}
          </button>
        </PopoverTrigger>
        <PopoverContent list align="end" className="w-auto min-w-28">
          {LOCALES.map((l) => (
            <button
              key={l}
              onClick={() => {
                setLocale(l);
                setOpen(false);
              }}
              className="ba-option w-full justify-between"
            >
              {LOCALE_LABELS[l]}
              {l === locale && <Check className="h-3.5 w-3.5 text-primary" />}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <div className="ba-row">
      <Globe
        className="h-4 w-4 text-muted-foreground"
        aria-label={t("language")}
      />
      {LOCALES.map((l) => (
        <Button
          key={l}
          variant={locale === l ? "default" : "outline"}
          size="sm"
          onClick={() => setLocale(l)}
        >
          {LOCALE_LABELS[l]}
        </Button>
      ))}
    </div>
  );
}
