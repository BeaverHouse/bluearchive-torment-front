// Generated from design-systems/systems/batorment/platforms/web/components/common/Pin.tsx.
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A line kept in view under the header while its list scrolls: always, or on a wide window
 * only. Its band is drawn only while the line is held, so at rest the page shows through.
 */
export function Pin({
  wide = false,
  className,
  children,
}: {
  wide?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const line = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const element = line.current!;
    // The line is held once its top edge reaches the place it sticks at.
    const reached = new IntersectionObserver(
      ([entry]) =>
        setHeld(
          entry.intersectionRatio < 1 &&
            getComputedStyle(element).position === "sticky",
        ),
      {
        rootMargin: `-${parseFloat(getComputedStyle(element).top) + 1}px 0px 0px`,
        threshold: 1,
      },
    );
    reached.observe(element);
    return () => reached.disconnect();
  }, []);
  return (
    <div
      ref={line}
      className={cn(wide ? "ba-pin-wide" : "ba-pin", className)}
      data-held={held || undefined}
    >
      {children}
    </div>
  );
}
