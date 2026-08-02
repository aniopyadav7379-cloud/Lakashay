import type { ReactNode } from "react";

export function Panel({
  title, eyebrow, actions, children, className = "", bodyClassName = "",
}: {
  title?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`panel flex flex-col ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--color-hairline-soft)]">
          <div>
            {eyebrow && (
              <div className="text-[10px] tracking-[0.14em] uppercase text-[var(--color-ink-faint)] font-mono mb-0.5">
                {eyebrow}
              </div>
            )}
            {title && <h3 className="text-[13px] font-semibold text-[var(--color-ink)] tracking-wide">{title}</h3>}
          </div>
          {actions}
        </header>
      )}
      <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
