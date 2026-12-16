"use client";

import { CircleHelp } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";

interface ContextHelpProps {
  label: string;
  title: string;
  items: string[];
  align?: "start" | "center" | "end";
}

export function ContextHelp({
  label,
  title,
  items,
  align = "end",
}: ContextHelpProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="ba-flat" aria-label={label}>
          <CircleHelp />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        collisionPadding={16}
        className="ba-group w-[min(20rem,calc(100vw-2rem))]"
      >
        <p>{title}</p>
        <ul className="ba-item ba-dim ba-small">
          {items.map((item) => (
            <li key={item} className="ba-row items-start">
              <span aria-hidden="true">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
