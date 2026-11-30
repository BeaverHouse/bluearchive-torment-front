"use client";

import { useTranslations } from "@/lib/i18n";
import { AronaMessage } from "./ba-style";

const TOPICS = ["student", "guide", "party", "calculate"] as const;

// Arona opens the chat, telling the teacher what she can look up.
export function EmptyState() {
  const { t } = useTranslations();
  return (
    <AronaMessage>
      <p className="font-semibold">{t("arona.empty.greeting")}</p>
      <ul className="mt-2 space-y-1.5">
        {TOPICS.map((topic) => (
          <li key={topic}>
            <strong>{t(`arona.empty.${topic}.label`)}</strong>
            <span className="block text-xs text-white/75">
              {t(`arona.empty.${topic}.desc`)}
            </span>
          </li>
        ))}
      </ul>
    </AronaMessage>
  );
}
