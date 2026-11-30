"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/utils/analytics";
import { useTranslations } from "@/lib/i18n";
import { AronaMessage } from "./ba-style";
import { ChatInput } from "./ChatInput";
import { PyroxeneBadge } from "./PyroxeneBadge";

/**
 * The home page's start of a chat with Arona, in the same bubbles and input
 * row as the chat itself, which continues in Arona's Archive.
 */
export function AskArona() {
  const { t } = useTranslations();
  const router = useRouter();
  const [question, setQuestion] = useState("");

  const ask = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = question.trim();
    if (!q) return;
    trackEvent("home_feature_click", { feature: "arona" });
    router.push(`/guide?q=${encodeURIComponent(q)}`);
  };

  return (
    <section className="relative mb-8 space-y-3">
      <PyroxeneBadge className="absolute top-0 right-0" />
      <AronaMessage>{t("arona.empty.greeting")}</AronaMessage>
      <ChatInput
        input={question}
        onInputChange={setQuestion}
        onSubmit={ask}
        placeholder={t("home.ask.placeholder")}
        submitLabel={t("home.ask.submit")}
      />
    </section>
  );
}
