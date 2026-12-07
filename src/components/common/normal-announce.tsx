"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import { useTranslations } from "@/lib/i18n";

const ANNOUNCE_DATE = "26.12.02";
const ANNOUNCE_ITEM_KEYS = ["announce.item.1", "announce.item.2"];
const STORAGE_KEY = "batorment_announce_dismissed";

// The latest update as one count in the header: a dot marks it until it is
// opened, and it opens the update's items in place.
function NormalAnnounce() {
  const [isRead, setIsRead] = useState(true);
  const { t } = useTranslations();

  useEffect(() => {
    setIsRead(localStorage.getItem(STORAGE_KEY) === ANNOUNCE_DATE);
  }, []);

  const handleOpen = (open: boolean) => {
    if (!open) return;
    localStorage.setItem(STORAGE_KEY, ANNOUNCE_DATE);
    setIsRead(true);
  };

  return (
    <Popover onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="ba-cell"
          data-unread={isRead ? undefined : ""}
        >
          {ANNOUNCE_DATE} {t("announce.update")}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="ba-section w-80">
        <ol className="ba-item list-inside list-decimal">
          {ANNOUNCE_ITEM_KEYS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ol>
        <Link
          href="/release"
          prefetch={false}
          className="ba-link ba-small justify-self-start"
        >
          {t("announce.release")}
        </Link>
      </PopoverContent>
    </Popover>
  );
}

export default NormalAnnounce;
