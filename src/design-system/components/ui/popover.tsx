// Generated from design-systems/systems/batorment/platforms/web/components/ui/popover.tsx.
"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/lib/utils";
import { DialogSurface } from "@/design-system/components/ui/dialog";

// What the reader last reached for the page with: "touch", "pen", "mouse" or "keyboard".
let lastInput = "";
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (event) => (lastInput = event.pointerType),
    true,
  );
  window.addEventListener("keydown", () => (lastInput = "keyboard"), true);
}

function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  list = false,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & {
  /** A list of choices runs to the popup's edges; anything else keeps a sheet's room. */
  list?: boolean;
}) {
  const dialog = React.useContext(DialogSurface);
  return (
    <PopoverPrimitive.Portal container={dialog}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        // A phone's keyboard covers the lower half of the screen, so the popup is brought back above it,
        // and again once it has shrunk to the room left.
        ref={(content) => {
          if (!content) return;
          const reveal = () => content.scrollIntoView({ block: "nearest" });
          const shrunk = new ResizeObserver(reveal);
          shrunk.observe(content);
          window.visualViewport?.addEventListener("resize", reveal);
          return () => {
            shrunk.disconnect();
            window.visualViewport?.removeEventListener("resize", reveal);
          };
        }}
        // A phone raises its keyboard for a focused field, so a popup opened by touch leaves focus on its trigger.
        onOpenAutoFocus={(event) => {
          if (lastInput === "touch") event.preventDefault();
        }}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border shadow-(--popup-shadow) outline-hidden",
          list
            ? "flex max-h-(--radix-popover-content-available-height) flex-col overflow-hidden"
            : "ba-body",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
