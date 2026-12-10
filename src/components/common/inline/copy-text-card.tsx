"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface CopyTextCardProps {
  text: string;
}

export function CopyTextCard({ text }: CopyTextCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API may be unavailable (e.g., non-secure context). Silently ignore.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="ba-row ba-tag not-prose max-w-full font-mono align-middle hover:bg-muted/80 transition-colors"
    >
      <span className="truncate">{text}</span>
      {copied ? (
        <Check className="h-3.5 w-3.5 flex-shrink-0 text-primary" />
      ) : (
        <Copy className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
      )}
    </button>
  );
}
