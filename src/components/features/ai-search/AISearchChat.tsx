"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Trash2, Key } from "lucide-react";
import { ApiKeyModal } from "./ApiKeyModal";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import { EmptyState } from "./EmptyState";
import { PyroxeneBadge } from "./PyroxeneBadge";
import { useApiKey } from "./hooks/useApiKey";
import { useChat } from "./hooks/useChat";
import { useTranslations, DEFAULT_LOCALE } from "@/lib/i18n";
import { stripHtmlComments } from "@/lib/wiki";

// Persona/instruction MDs are only authored in Korean for now. en/zh prompts
// will be added later — until then we fall back so non-ko sessions still work.
//
// HTML comments in those files are authoring notes (design rationale, source
// links, which phase the file is injected into). They are for maintainers, not
// the model, so they are stripped before the prompt is sent — otherwise they
// burn tokens and feed the model instructions meant for us.
async function fetchPrompt(
  kind: "persona" | "instruction",
  locale: string,
): Promise<string> {
  const tryFetch = async (lang: string) => {
    const res = await fetch(`/data/${kind}_${lang}.md`);
    if (!res.ok) return null;
    const text = await res.text();
    return stripHtmlComments(text).trim();
  };
  const localized = await tryFetch(locale);
  if (localized) return localized;
  if (locale !== DEFAULT_LOCALE) {
    const fallback = await tryFetch(DEFAULT_LOCALE);
    if (fallback) return fallback;
  }
  return "";
}

interface AISearchChatProps {
  /** A question asked elsewhere (the home page), sent once the prompts load. */
  initialQuestion?: string;
  /** Called after initialQuestion was sent, so the caller can drop it. */
  onInitialQuestionSent?: () => void;
}

export function AISearchChat({
  initialQuestion,
  onInitialQuestionSent,
}: AISearchChatProps) {
  const { t, locale } = useTranslations();
  const [personaPrompt, setPersonaPrompt] = useState<string>("");
  const [instructionPrompt, setInstructionPrompt] = useState<string>("");
  const [promptsLoaded, setPromptsLoaded] = useState(false);
  const initialQuestionSentRef = useRef(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const {
    apiKey,
    showApiKeyModal,
    saveApiKey,
    refreshApiKey,
    openApiKeyModal,
    setShowApiKeyModal,
  } = useApiKey();

  const {
    messages,
    input,
    setInput,
    isLoading,
    currentAnswer,
    currentItemResults,
    currentSourceResults,
    currentStatus,
    error,
    creditExhausted,
    sendMessage,
    stopGeneration,
    clearChat,
  } = useChat({
    apiKey,
    personaPrompt,
    instructionPrompt,
    language: locale,
    onApiKeyRequired: openApiKeyModal,
  });

  useEffect(() => {
    Promise.all([
      fetchPrompt("persona", locale),
      fetchPrompt("instruction", locale),
    ])
      .then(([persona, instruction]) => {
        setPersonaPrompt(persona);
        setInstructionPrompt(instruction);
      })
      .catch((err) => console.error("Failed to load prompts:", err))
      .finally(() => setPromptsLoaded(true));
  }, [locale]);

  // The question arrives through the URL, outside this component, and must
  // wait for the prompts so it is answered in Arona's voice.
  useEffect(() => {
    if (!initialQuestion || !promptsLoaded || initialQuestionSentRef.current)
      return;
    initialQuestionSentRef.current = true;
    sendMessage(undefined, initialQuestion);
    onInitialQuestionSent?.();
  }, [initialQuestion, promptsLoaded, sendMessage, onInitialQuestionSent]);

  const scrollToBottom = useCallback(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0 || currentAnswer) scrollToBottom();
  }, [messages, currentAnswer, scrollToBottom]);

  const handleSendMessage = useCallback(
    (e?: React.FormEvent) => {
      refreshApiKey();
      sendMessage(e);
    },
    [refreshApiKey, sendMessage],
  );

  const isEmpty = messages.length === 0 && !currentAnswer && !isLoading;
  const keyLabel = apiKey ? t("arona.keyChange") : t("arona.keySet");
  const toolbarButton = "h-8 px-2 text-xs text-muted-foreground";
  // A phone's toolbar has room for the icons alone; the label stays for screen readers.
  const toolbarLabel = "max-sm:sr-only";

  // One surface: a toolbar, the conversation, and the input row.
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card [container-type:size]">
      <div className="flex items-center gap-1 border-b px-3 py-1.5">
        <a
          href="https://tinyclover.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mr-auto inline-flex shrink-0 items-center gap-1 text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
        >
          Powered by
          <Image src="/tinyclover.svg" alt="" width={14} height={14} />
          Tiny Clover
        </a>
        <PyroxeneBadge />
        <Button
          variant="ghost"
          size="sm"
          className={toolbarButton}
          onClick={openApiKeyModal}
        >
          <Key className="h-4 w-4" />
          <span className={toolbarLabel}>{keyLabel}</span>
        </Button>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className={toolbarButton}
            onClick={clearChat}
          >
            <Trash2 className="h-4 w-4" />
            <span className={toolbarLabel}>{t("arona.reset")}</span>
          </Button>
        )}
      </div>

      <div
        className="flex-1 overflow-y-auto px-3 py-4 sm:px-5"
        ref={scrollAreaRef}
      >
        <p className="mx-auto mb-4 w-fit max-w-full rounded-2xl bg-muted px-3 py-1 text-center text-[11px] text-muted-foreground">
          {t("arona.notice")}{" "}
          <Link
            href="/legal/privacy"
            prefetch={false}
            className="underline underline-offset-2"
          >
            {t("arona.noticeLink")}
          </Link>
        </p>
        {isEmpty ? (
          <EmptyState />
        ) : (
          <ChatMessages
            messages={messages}
            currentAnswer={currentAnswer}
            currentItemResults={currentItemResults}
            currentSourceResults={currentSourceResults}
            currentStatus={currentStatus}
            error={error}
            creditExhausted={creditExhausted}
          />
        )}
      </div>

      <div className="border-t p-2 sm:p-3">
        <ChatInput
          input={input}
          onInputChange={setInput}
          onSubmit={handleSendMessage}
          onStop={stopGeneration}
          isLoading={isLoading}
          placeholder={t("arona.placeholder.ready")}
          submitLabel={t("home.ask.submit")}
        />
      </div>

      <ApiKeyModal
        open={showApiKeyModal}
        onOpenChange={setShowApiKeyModal}
        onSubmit={saveApiKey}
      />
    </div>
  );
}
