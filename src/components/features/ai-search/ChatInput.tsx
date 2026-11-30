"use client";

import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowUp, Square } from "lucide-react";

interface ChatInputProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  /** Stops an answer being written; absent where nothing is ever answered. */
  onStop?: () => void;
  isLoading?: boolean;
  placeholder: string;
  submitLabel: string;
}

/** The message box: a rounded field that grows with the text, its send button inside. */
export function ChatInput({
  input,
  onInputChange,
  onSubmit,
  onStop,
  isLoading = false,
  placeholder,
  submitLabel,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // The box grows with its lines up to its max height, then scrolls. Safari
  // before 26.2 lacks field-sizing, so the height is set here.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // A phone keyboard has no Shift+Enter, so there Enter breaks the line and
    // the button sends. Enter that ends a Korean or Chinese IME composition
    // only commits the character.
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing &&
      !window.matchMedia("(pointer: coarse)").matches
    ) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex items-end gap-2 rounded-3xl border bg-background p-1.5 pl-4 shadow-sm transition-colors focus-within:border-primary/60"
    >
      {/* 16px text keeps iOS from zooming in when the box gets focus. The
          placeholder stays on one line, since the box grows to fit it too.
          In the chat, the box stops growing 8.5rem short of the chat's height,
          what its toolbar and paddings take, so a keyboard leaving little room
          still shows the send button. */}
      <Textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="enter"
        disabled={isLoading}
        rows={1}
        className="max-h-[min(12rem,calc(100cqh-8.5rem))] min-h-9 resize-none border-0 bg-transparent px-0 py-1.5 text-base shadow-none placeholder:truncate focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      {isLoading ? (
        <Button
          type="button"
          size="icon"
          onClick={onStop}
          className="size-9 shrink-0 rounded-full"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
        </Button>
      ) : (
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim()}
          aria-label={submitLabel}
          className="size-9 shrink-0 rounded-full bg-momo-sensei text-white hover:bg-momo-sensei/90"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}
    </form>
  );
}
