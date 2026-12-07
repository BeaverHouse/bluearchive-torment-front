// Generated from design-systems/systems/batorment/platforms/web/components/ui/button.tsx.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      // A command is the design system's key; KEY_TONE gives the main and the warning one their tone.
      variant: {
        default: "ba-key",
        destructive: "ba-key",
        secondary: "ba-key",
        outline: "ba-key",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "ba-key-square size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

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
