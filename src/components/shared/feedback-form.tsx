"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/design-system/components/ui/button";
import { Textarea } from "@/design-system/components/ui/textarea";
import { useTranslations } from "@/lib/i18n";

const MAX_LEN = 2000;

interface FeedbackPanelProps {
  placeholder: string;
  onSubmit: (input: { comment: string; trap: string }) => Promise<boolean>;
  onCancel: () => void;
}

// The open "something wrong?" form. No GitHub or login concept is exposed to the user, only a
// single textarea. `trap` is a honeypot: hidden from humans, so a filled value marks an
// automated submission that the server discards.
export function FeedbackPanel({
  placeholder,
  onSubmit,
  onCancel,
}: FeedbackPanelProps) {
  const { t } = useTranslations();
  const [comment, setComment] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );

  if (state === "done") {
    return <p className="ba-dim">{t("feedback.thanks")}</p>;
  }

  const submit = async () => {
    if (!comment.trim()) return;
    setState("sending");
    const ok = await onSubmit({ comment: comment.trim(), trap });
    setState(ok ? "done" : "error");
  };

  return (
    <div className="ba-group w-full">
      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value.slice(0, MAX_LEN))}
        placeholder={placeholder}
        rows={3}
        className="min-h-24 resize-y"
      />
      {/* honeypot: visually hidden, off-screen, not announced to assistive technology */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={trap}
        onChange={(e) => setTrap(e.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      <div className="ba-row">
        <Button
          size="sm"
          onClick={submit}
          disabled={state === "sending" || !comment.trim()}
        >
          {state === "sending" ? t("feedback.sending") : t("feedback.submit")}
        </Button>
        <button onClick={onCancel} className="ba-dim hover:underline">
          {t("common.cancel")}
        </button>
        {state === "error" && (
          <span className="text-destructive">{t("feedback.error")}</span>
        )}
      </div>
    </div>
  );
}

interface FeedbackFormProps {
  placeholder: string;
  onSubmit: (input: { comment: string; trap: string }) => Promise<boolean>;
}

// A key that opens the feedback panel in place.
export function FeedbackForm({ placeholder, onSubmit }: FeedbackFormProps) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="ba-key">
        <Flag />
        {t("feedback.open")}
      </button>
    );
  }

  return (
    <div className="max-w-2xl">
      <FeedbackPanel
        placeholder={placeholder}
        onSubmit={onSubmit}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}
