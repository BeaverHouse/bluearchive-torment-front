"use client";

import { useLayoutEffect, useRef } from "react";
import { Button } from "@/design-system/components/ui/button";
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
    <form onSubmit={onSubmit} className="ba-compose items-end">
      {/* 16px text keeps iOS from zooming in when the box gets focus. The
          placeholder stays on one line, since the box grows to fit it too.
          In the chat, the box stops growing 8.5rem short of the chat's height,
          what its toolbar and paddings take, so a keyboard leaving little room
          still shows the send button. */}
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="enter"
        disabled={isLoading}
        rows={1}
        className="ba-large max-h-[min(12rem,calc(100cqh-8.5rem))] w-full resize-none self-center outline-none placeholder:truncate placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
      />
      {isLoading ? (
        <Button
          type="button"
          variant="ghost"
          onClick={onStop}
          className="ba-send rounded-full"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
        </Button>
      ) : (
        <Button
          type="submit"
          variant="ghost"
          disabled={!input.trim()}
          aria-label={submitLabel}
          className="ba-send rounded-full hover:bg-momo-sensei/90 hover:text-white"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}
    </form>
  );
}
