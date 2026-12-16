// Generated from design-systems/systems/batorment/platforms/web/components/ui/button.tsx.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Every size and room comes from the part, so a command has one height wherever it stands.
const buttonVariants = cva("shrink-0 disabled:pointer-events-none", {
  variants: {
    // A command is the design system's key; KEY_TONE gives the main and the warning one their tone.
    variant: {
      default: "ba-key",
      destructive: "ba-key",
      secondary: "ba-key",
      outline: "ba-key",
      ghost: "ba-flat",
      link: "ba-link",
    },
    size: {
      default: "",
      icon: "ba-key-square",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

const KEY_TONE = { default: "primary", destructive: "danger" } as const;

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-tone={KEY_TONE[(variant ?? "default") as keyof typeof KEY_TONE]}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

/** A command shown by its mark alone. Every one looks the same, and its label names it. */
function IconButton({
  label,
  tone,
  ...props
}: Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant" | "aria-label" | "style" | "className"
> & {
  label: string;
  /** One that throws something away is red. */
  tone?: "danger";
}) {
  return (
    <Button
      {...props}
      variant={tone === "danger" ? "destructive" : "outline"}
      size="icon"
      aria-label={label}
      title={label}
    />
  );
}

export { Button, IconButton, buttonVariants };
