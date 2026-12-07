"use client";

import { ExternalLink } from "lucide-react";

interface LinkCardProps {
  url: string;
}

export function LinkCard({ url }: LinkCardProps) {
  let display = url;
  try {
    display = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    // Not a valid absolute URL — fall back to raw value.
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="ba-row ba-tag not-prose max-w-full bg-strip align-middle text-primary hover:bg-muted transition-colors no-underline"
    >
      <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
      <span className="truncate">{display}</span>
    </a>
  );
}
