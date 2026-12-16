// Generated from design-systems/systems/batorment/platforms/web/components/common/Section.tsx.
import type { ReactNode } from "react";

/** One section of a page or a report: its name underlined in yellow, then what it holds. */
export function Section({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="ba-section">
      <header>
        <h2 className="ba-heading">{title}</h2>
        {description && <span className="ba-dim ba-small">{description}</span>}
      </header>
      {children}
    </section>
  );
}
