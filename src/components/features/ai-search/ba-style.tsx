"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useTranslations } from "@/lib/i18n";

/**
 * Arona's side of a MomoTalk chat: her portrait and name beside a slate
 * bubble whose corner points at her. What she attaches, such as sources, sits
 * under the bubble, as MomoTalk shows a picture.
 */
export function AronaMessage({
  children,
  below,
}: {
  children: ReactNode;
  below?: ReactNode;
}) {
  const { t } = useTranslations();
  return (
    <div className="flex gap-2.5">
      <Image
        src="/arona.webp"
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 rounded-full bg-sky-100 object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="text-xs font-semibold text-muted-foreground">
          {t("arona.name")}
        </span>
        <div className="max-w-full rounded-2xl rounded-tl-sm bg-momo-student px-3.5 py-2.5 text-sm leading-relaxed text-white">
          {children}
        </div>
        {below}
      </div>
    </div>
  );
}
