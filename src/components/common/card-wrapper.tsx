interface CardWrapperProps {
  className?: string;
  icon: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** One section of a report: its name underlined in yellow, then what it holds. */
const CardWrapper = ({
  className,
  icon,
  title,
  description,
  children,
}: CardWrapperProps) => {
  return (
    <section className={className || "grid gap-3"}>
      <div className="flex flex-wrap items-center gap-2">
        {icon}
        <h2 className="ba-heading">{title}</h2>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>
      {children}
    </section>
  );
};

export default CardWrapper;
