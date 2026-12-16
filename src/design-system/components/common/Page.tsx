// Generated from design-systems/systems/batorment/platforms/web/components/common/Page.tsx.
import type { ReactNode } from "react";

/**
 * The template of every screen: the frame the header and footer share, at the
 * width a column reads well or at the frame's full width, with the screen's
 * name and the one line about it over what it holds.
 */
export function Page({
  width = "read",
  title,
  description,
  children,
}: {
  width?: "read" | "wide";
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="ba-main" data-width={width}>
      {title && (
        <header className="ba-group">
          <h1 className="ba-heading">{title}</h1>
          {description && <p className="ba-dim">{description}</p>}
        </header>
      )}
      {children}
    </main>
  );
}
