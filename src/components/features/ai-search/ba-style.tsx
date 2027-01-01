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
    <div className="ba-talk">
      <Image src="/arona.webp" alt="" width={40} height={40} />
      <b className="ba-dim">{t("arona.name")}</b>
      <div className="ba-bubble ba-group">{children}</div>
      {below && (
        <div className="ba-item w-full justify-items-start">{below}</div>
      )}
    </div>
  );
}
